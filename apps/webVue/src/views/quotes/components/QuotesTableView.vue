<script setup lang="ts">
import './QuotesTableView.css'

import { api } from '@/lib/http'
import QuoteAttachmentStepper from '@/views/quotes/components/QuoteAttachmentStepper.vue'
import QuoteAttachmentsPanel from '@/views/quotes/components/QuoteAttachmentsPanel.vue'
import {
  getQuoteAuthorName,
  useQuoteAttachments,
} from '@/views/quotes/composables/useQuoteAttachments'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Paginator from 'primevue/paginator'
import Tag from 'primevue/tag'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

interface QuoteItem {
  id: number | string
  category: string
  quantity: number
  price: string | number
  product: {
    id: number | string
    description: string
    unit: string
  }
}

interface QuoteTableItem {
  id: string
  createdAt: string
  author: string
  authorImage: string | null
  client: { companyName: string } | null
  priority: string
  currency: string
  totalPrice: string | number
  status: string
  approvedBy: string | null
  items: QuoteItem[]
}

type QuoteResponse = Omit<QuoteTableItem, 'author' | 'authorImage' | 'client' | 'items'> & {
  author?: string | { id?: number; name?: string | null; picture?: string | null } | null
  client?: { companyName?: string | null } | null
  items?: QuoteItem[]
}

interface QuotesResponse {
  data: QuoteResponse[]
  total: number
  page: number
}

const router = useRouter()
const quotes = ref<QuoteTableItem[]>([])
const total = ref(0)
const page = ref(1)
const limit = ref(10)
const loading = ref(false)
const showDialog = ref(false)
const selectedQuoteId = ref<string | null>(null)
const search = ref('')
const brokenAuthorImages = ref(new Set<string>())
const attachmentWorkflow = useQuoteAttachments()
let searchTimeout: ReturnType<typeof setTimeout> | null = null

function normalizeQuote(quote: QuoteResponse): QuoteTableItem {
  const authorName =
    typeof quote.author === 'string'
      ? quote.author
      : typeof quote.author?.name === 'string'
        ? quote.author.name
        : 'Unknown'
  const authorImage = typeof quote.author === 'object' ? (quote.author?.picture ?? null) : null

  return {
    ...quote,
    author: authorName,
    authorImage,
    client: quote.client?.companyName ? { companyName: quote.client.companyName } : null,
    items: Array.isArray(quote.items) ? quote.items : [],
    approvedBy: quote.approvedBy ?? null,
  }
}

function hasAuthorImage(quote: QuoteTableItem) {
  return Boolean(quote.authorImage) && !brokenAuthorImages.value.has(quote.id)
}

function handleAuthorImageError(quoteId: string) {
  brokenAuthorImages.value.add(quoteId)
}

async function fetchQuotes(pageNum = 1) {
  loading.value = true

  try {
    const response = (
      await api.get<QuotesResponse>('/quote', {
        params: {
          page: pageNum,
          limit: limit.value,
          search: search.value,
          distribute: false,
        },
      })
    ).data

    quotes.value = response.data.map(normalizeQuote)
    total.value = response.total
    page.value = response.page || 1
  } catch (error) {
    console.error('Error fetching quotes:', error)
  } finally {
    loading.value = false
  }
}

function onPageChange(event: { page: number }) {
  void fetchQuotes(event.page + 1)
}

async function showDetails(quote: QuoteTableItem) {
  selectedQuoteId.value = quote.id
  showDialog.value = true
  await attachmentWorkflow.loadQuote(quote.id)
}

function closeDialog() {
  showDialog.value = false
  selectedQuoteId.value = null
  attachmentWorkflow.clearQuote()
}

function goToCreate() {
  void router.push('/quotes/create')
}

function getPrioritySeverity(priority: string) {
  switch (priority) {
    case 'Alta':
      return 'danger'
    case 'Normal':
      return 'warn'
    case 'Baja':
      return 'success'
    default:
      return 'secondary'
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'Aprobada':
      return 'pi pi-check-circle text-success'
    case 'En Progreso':
      return 'pi pi-spin pi-spinner text-info'
    default:
      return 'pi pi-circle text-surface-400'
  }
}

function formatMoney(value: number | string | null | undefined, currency: string) {
  return Number(value || 0).toLocaleString('es-CO', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  })
}

function getClientName(client: unknown) {
  if (
    client &&
    typeof client === 'object' &&
    'companyName' in client &&
    typeof client.companyName === 'string'
  ) {
    return client.companyName
  }

  return 'No client'
}

const totalRevenue = computed(() => {
  return quotes.value.reduce((sum, quote) => sum + Number(quote.totalPrice || 0), 0)
})

const approvedQuotes = computed(() => {
  return quotes.value.filter((quote) => quote.status === 'Aprobada').length
})

const visibleItems = computed(() => {
  return quotes.value.reduce((sum, quote) => sum + quote.items.length, 0)
})

const dialogTitle = computed(() => {
  if (attachmentWorkflow.quote.value) {
    return `Quote ${attachmentWorkflow.quote.value.id}`
  }

  if (selectedQuoteId.value) {
    return `Quote ${selectedQuoteId.value}`
  }

  return 'Quote detail'
})

watch(showDialog, (visible) => {
  if (!visible) {
    closeDialog()
  }
})

watch(search, () => {
  if (searchTimeout) clearTimeout(searchTimeout)

  searchTimeout = setTimeout(() => {
    void fetchQuotes(1)
  }, 350)
})

watch(limit, () => {
  void fetchQuotes(1)
})

onMounted(() => {
  void fetchQuotes()
})
</script>

<template>
  <section class="quotes-table">
    <div class="quotes-table__hero">
      <div class="quotes-table__hero-copy">
        <p class="quotes-table__eyebrow">Quotes Workspace</p>
        <h1 class="quotes-table__title">Track quotes with a cleaner dashboard rhythm</h1>
        <p class="quotes-table__subtitle">
          Browse quotes, review approvals, and inspect line items from one streamlined surface.
        </p>
      </div>

      <div class="quotes-table__hero-actions">
        <div class="quotes-table__search">
          <InputText
            v-model="search"
            placeholder="Search quote, client, or product"
            size="small"
            fluid
          />
          <i class="pi pi-search quotes-table__search-icon" />
        </div>
      </div>
    </div>

    <div class="quotes-table__stats">
      <Card class="quotes-table__stat-card">
        <template #content>
          <div class="quotes-table__stat-label">Visible quotes</div>
          <div class="quotes-table__stat-value">{{ quotes.length }}</div>
          <div class="quotes-table__stat-meta">{{ total }} total records</div>
        </template>
      </Card>

      <Card class="quotes-table__stat-card">
        <template #content>
          <div class="quotes-table__stat-label">Approved now</div>
          <div class="quotes-table__stat-value">{{ approvedQuotes }}</div>
          <div class="quotes-table__stat-meta">Current page snapshot</div>
        </template>
      </Card>

      <Card class="quotes-table__stat-card">
        <template #content>
          <div class="quotes-table__stat-label">Items in view</div>
          <div class="quotes-table__stat-value">{{ visibleItems }}</div>
          <div class="quotes-table__stat-meta">Across loaded quotes</div>
        </template>
      </Card>

      <Card class="quotes-table__stat-card">
        <template #content>
          <div class="quotes-table__stat-label">Revenue in view</div>
          <div class="quotes-table__stat-value">
            {{ totalRevenue.toLocaleString('es-CO') }}
          </div>
          <div class="quotes-table__stat-meta">Raw total for loaded page</div>
        </template>
      </Card>
    </div>

    <Card class="quotes-table__table-card">
      <template #content>
        <div class="quotes-table__table-header">
          <div>
            <h2 class="quotes-table__section-title">Recent quotes</h2>
            <p class="quotes-table__section-copy">
              A compact operational view for sales and approvals.
            </p>
          </div>

          <div class="quotes-table__table-controls">
            <Button label="New quote" icon="pi pi-plus" size="small" @click="goToCreate" />
          </div>
        </div>

        <DataTable
          :value="quotes"
          :loading="loading"
          responsiveLayout="scroll"
          scrollable
          class="quotes-table__data-table"
        >
          <Column field="id" header="Quote">
            <template #body="{ data }">
              <div class="quotes-table__quote-id-wrap">
                <span class="quotes-table__quote-id">{{ data.id }}</span>
                <span class="quotes-table__quote-date">{{
                  new Date(data.createdAt).toLocaleDateString()
                }}</span>
              </div>
            </template>
          </Column>

          <Column field="client.companyName" header="Client">
            <template #body="{ data }">
              <span class="quotes-table__entity-primary">{{
                data.client?.companyName ?? 'No client'
              }}</span>
            </template>
          </Column>

          <Column field="author" header="Author">
            <template #body="{ data }">
              <div class="quotes-table__client-info">
                <img
                  v-if="hasAuthorImage(data)"
                  :src="data.authorImage"
                  :alt="data.author"
                  class="quotes-table__avatar-image"
                  referrerpolicy="no-referrer"
                  @error="handleAuthorImageError(data.id)"
                />
                <div v-else class="quotes-table__avatar-fallback">
                  {{ data.author.charAt(0).toUpperCase() }}
                </div>
                <span class="quotes-table__entity-primary">{{ data.author }}</span>
              </div>
            </template>
          </Column>

          <Column field="priority" header="Priority">
            <template #body="{ data }">
              <Tag :value="data.priority" :severity="getPrioritySeverity(data.priority)" rounded />
            </template>
          </Column>

          <Column field="status" header="Status">
            <template #body="{ data }">
              <div class="quotes-table__status-indicator">
                <i :class="getStatusIcon(data.status)" />
                <span class="quotes-table__status-text">{{ data.status }}</span>
              </div>
            </template>
          </Column>

          <Column field="totalPrice" header="Total">
            <template #body="{ data }">
              <div class="quotes-table__entity-cell">
                <span class="quotes-table__entity-primary">{{
                  formatMoney(data.totalPrice, data.currency)
                }}</span>
                <span class="quotes-table__entity-secondary">{{ data.currency }}</span>
              </div>
            </template>
          </Column>

          <Column field="items" header="Items">
            <template #body="{ data }">
              <span class="quotes-table__count-pill">{{ data.items.length }}</span>
            </template>
          </Column>

          <Column header="Actions">
            <template #body="{ data }">
              <div class="quotes-table__actions">
                <Button
                  icon="pi pi-pencil"
                  text
                  rounded
                  severity="secondary"
                  @click="router.push(`/quotes/edit/${data.id}`)"
                />
                <Button
                  icon="pi pi-eye"
                  text
                  rounded
                  severity="secondary"
                  @click="showDetails(data)"
                />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <div class="quotes-table__pagination">
      <div class="quotes-table__pagination-info">
        <span class="quotes-table__page-note"
          >Page {{ page }} of {{ Math.ceil(total / limit) }}</span
        >
      </div>
      <Paginator
        :rows="limit"
        :totalRecords="total"
        :first="(page - 1) * limit"
        template="PrevPageLink CurrentPageReport NextPageLink"
        currentPageReportTemplate="{first} - {last} of {totalRecords}"
        @page="onPageChange"
      />
    </div>

    <Dialog
      v-model:visible="showDialog"
      modal
      :draggable="false"
      :style="{ width: '64rem', maxWidth: '95vw' }"
      :header="dialogTitle"
      @hide="closeDialog"
    >
      <div class="quotes-table__dialog-layout">
        <div v-if="attachmentWorkflow.isLoadingQuote.value" class="quotes-table__dialog-state">
          Loading quote detail and attachments...
        </div>

        <div
          v-else-if="attachmentWorkflow.quoteError.value"
          class="quotes-table__dialog-state quotes-table__dialog-state--error"
        >
          {{ attachmentWorkflow.quoteError.value }}
        </div>

        <template v-else-if="attachmentWorkflow.quote.value">
          <QuoteAttachmentsPanel
            :attachments="attachmentWorkflow.attachments.value"
            :is-loading="attachmentWorkflow.isLoadingQuote.value"
            :error-message="attachmentWorkflow.quoteError.value"
          />

          <QuoteAttachmentStepper
            :visible="attachmentWorkflow.isAddFlowOpen.value"
            :draft="attachmentWorkflow.draft"
            :stage="attachmentWorkflow.workflowStage.value"
            :submission="attachmentWorkflow.submission.value"
            :quote-id="attachmentWorkflow.quoteId.value"
            :is-submitting="attachmentWorkflow.isSubmitting.value"
            :can-submit="attachmentWorkflow.canSubmit.value"
            @open="attachmentWorkflow.openAddFlow"
            @close="attachmentWorkflow.closeAddFlow"
            @restart="attachmentWorkflow.openAddFlow"
            @submit="attachmentWorkflow.submitAttachment"
            @patch-draft="attachmentWorkflow.patchDraft"
          />

          <Card class="quotes-table__dialog-summary">
            <template #content>
              <div class="quotes-table__dialog-grid">
                <div>
                  <div class="quotes-table__dialog-label">Client</div>
                  <div class="quotes-table__dialog-value">
                    {{ getClientName(attachmentWorkflow.quote.value.client) }}
                  </div>
                </div>
                <div>
                  <div class="quotes-table__dialog-label">Author</div>
                  <div class="quotes-table__dialog-value">
                    {{ getQuoteAuthorName(attachmentWorkflow.quote.value) }}
                  </div>
                </div>
                <div>
                  <div class="quotes-table__dialog-label">Status</div>
                  <div class="quotes-table__dialog-value">
                    {{ attachmentWorkflow.quote.value.status }}
                  </div>
                </div>
                <div>
                  <div class="quotes-table__dialog-label">Total</div>
                  <div class="quotes-table__dialog-value">
                    {{
                      formatMoney(
                        attachmentWorkflow.quote.value.totalPrice,
                        attachmentWorkflow.quote.value.currency,
                      )
                    }}
                  </div>
                </div>
              </div>
            </template>
          </Card>

          <DataTable
            :value="attachmentWorkflow.quote.value.items"
            responsiveLayout="scroll"
            class="quotes-table__items-table"
          >
            <Column field="category" header="Category" />
            <Column field="product.description" header="Description">
              <template #body="{ data }">
                <div class="quotes-table__entity-cell">
                  <span class="quotes-table__entity-primary">{{ data.product.description }}</span>
                  <span class="quotes-table__entity-secondary">{{ data.product.unit }}</span>
                </div>
              </template>
            </Column>
            <Column field="quantity" header="Qty" />
            <Column field="price" header="Price">
              <template #body="{ data }">
                {{ formatMoney(data.price, attachmentWorkflow.quote.value.currency) }}
              </template>
            </Column>
          </DataTable>
        </template>
      </div>
    </Dialog>
  </section>
</template>
