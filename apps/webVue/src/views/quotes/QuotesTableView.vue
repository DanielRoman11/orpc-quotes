<script setup lang="ts">
import './QuotesTableView.css'

import { api } from '@/lib/http'
import QuoteAttachmentStepper from '@/views/quotes/components/QuoteAttachmentStepper.vue'
import QuoteAttachmentsPanel from '@/views/quotes/components/QuoteAttachmentsPanel.vue'
import {
  getQuoteAuthorName,
  useQuoteAttachments,
} from '@/views/quotes/composables/useQuoteAttachments'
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

function onPageChange(delta: number) {
  const newPage = page.value + delta
  if (newPage >= 1 && newPage <= Math.ceil(total.value / limit.value)) {
    void fetchQuotes(newPage)
  }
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

function getStatusIcon(status: string) {
  switch (status) {
    case 'Aprobada':
      return 'pi pi-check-circle text-green-400'
    case 'En Progreso':
      return 'pi pi-spin pi-spinner text-blue-400'
    default:
      return 'pi pi-circle text-muted'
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
    <div class="quotes-table__header">
      <div class="quotes-table__header-content">
        <p class="quotes-table__eyebrow">Quotes Workspace</p>
        <h1 class="quotes-table__title">Track quotes with a cleaner dashboard rhythm</h1>
        <p class="quotes-table__subtitle">
          Browse quotes, review approvals, and inspect line items from one streamlined surface.
        </p>
      </div>

      <div class="quotes-table__search-container">
        <input
          v-model="search"
          type="text"
          placeholder="Search quote, client, or product"
          class="quotes-table__search-input"
        />
        <i class="pi pi-search quotes-table__search-icon" />
      </div>
    </div>

    <div class="quotes-table__stats-grid">
      <div class="quotes-table__stat-card">
        <div class="quotes-table__stat-label">Visible quotes</div>
        <div class="quotes-table__stat-value">{{ quotes.length }}</div>
        <div class="quotes-table__stat-meta">{{ total }} total records</div>
      </div>
      <div class="quotes-table__stat-card">
        <div class="quotes-table__stat-label">Approved now</div>
        <div class="quotes-table__stat-value">{{ approvedQuotes }}</div>
        <div class="quotes-table__stat-meta">Current page snapshot</div>
      </div>
      <div class="quotes-table__stat-card">
        <div class="quotes-table__stat-label">Items in view</div>
        <div class="quotes-table__stat-value">{{ visibleItems }}</div>
        <div class="quotes-table__stat-meta">Across loaded quotes</div>
      </div>
      <div class="quotes-table__stat-card">
        <div class="quotes-table__stat-label">Revenue in view</div>
        <div class="quotes-table__stat-value">
          {{ totalRevenue.toLocaleString('es-CO') }}
        </div>
        <div class="quotes-table__stat-meta">Raw total for loaded page</div>
      </div>
    </div>

    <div class="quotes-table__main-container">
      <div class="quotes-table__toolbar">
        <div class="quotes-table__toolbar-info">
          <h2 class="quotes-table__toolbar-title">Recent quotes</h2>
          <p class="quotes-table__toolbar-copy">
            A compact operational view for sales and approvals.
          </p>
        </div>
        <button @click="goToCreate" class="quotes-table__btn-primary">
          <i class="pi pi-plus text-xs" />
          New quote
        </button>
      </div>

      <div class="quotes-table__table-wrapper">
        <table class="quotes-table__table">
          <thead class="quotes-table__thead">
            <tr>
              <th class="quotes-table__th">Quote</th>
              <th class="quotes-table__th">Client</th>
              <th class="quotes-table__th">Author</th>
              <th class="quotes-table__th">Priority</th>
              <th class="quotes-table__th">Status</th>
              <th class="quotes-table__th">Total</th>
              <th class="quotes-table__th">Items</th>
              <th class="quotes-table__th text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="quotes-table__tbody">
            <template v-if="loading">
              <tr v-for="i in 5" :key="i" class="animate-pulse">
                <td colspan="8" class="px-6 py-5"><div class="h-4 bg-white/5 rounded w-full" /></td>
              </tr>
            </template>
            <template v-else>
              <tr v-for="quote in quotes" :key="quote.id" class="quotes-table__tr">
                <td class="quotes-table__td">
                  <div class="quotes-table__id-cell">
                    <span class="quotes-table__id-text">{{ quote.id }}</span>
                    <span class="quotes-table__date-text">{{
                      new Date(quote.createdAt).toLocaleDateString()
                    }}</span>
                  </div>
                </td>
                <td class="quotes-table__td">
                  <span class="quotes-table__client-text">{{
                    quote.client?.companyName ?? 'No client'
                  }}</span>
                </td>
                <td class="quotes-table__td">
                  <div class="quotes-table__author-wrap">
                    <img
                      v-if="hasAuthorImage(quote)"
                      :src="quote.authorImage"
                      :alt="quote.author"
                      class="quotes-table__author-image"
                      referrerpolicy="no-referrer"
                      @error="handleAuthorImageError(quote.id)"
                    />
                    <div v-else class="quotes-table__author-fallback">
                      {{ quote.author.charAt(0).toUpperCase() }}
                    </div>
                    <span class="quotes-table__author-name">{{ quote.author }}</span>
                  </div>
                </td>
                <td class="quotes-table__td">
                  <span
                    :class="[
                      'quotes-table__priority-badge',
                      {
                        'quotes-table__priority--alta': quote.priority === 'Alta',
                        'quotes-table__priority--normal': quote.priority === 'Normal',
                        'quotes-table__priority--baja': quote.priority === 'Baja',
                        'quotes-table__priority--default': !['Alta', 'Normal', 'Baja'].includes(
                          quote.priority,
                        ),
                      },
                    ]"
                  >
                    {{ quote.priority }}
                  </span>
                </td>
                <td class="quotes-table__td">
                  <div class="quotes-table__status-wrap">
                    <i :class="getStatusIcon(quote.status)" class="text-xs" />
                    <span class="quotes-table__status-text">{{ quote.status }}</span>
                  </div>
                </td>
                <td class="quotes-table__td">
                  <div class="quotes-table__total-cell">
                    <span class="quotes-table__total-value">{{
                      formatMoney(quote.totalPrice, quote.currency)
                    }}</span>
                    <span class="quotes-table__currency-text">{{ quote.currency }}</span>
                  </div>
                </td>
                <td class="quotes-table__td">
                  <span class="quotes-table__items-badge">
                    {{ quote.items.length }}
                  </span>
                </td>
                <td class="quotes-table__td">
                  <div class="quotes-table__actions-wrap">
                    <button
                      @click="router.push(`/quotes/edit/${quote.id}`)"
                      class="quotes-table__btn-icon"
                      title="Edit"
                    >
                      <i class="pi pi-pencil text-xs" />
                    </button>
                    <button
                      @click="showDetails(quote)"
                      class="quotes-table__btn-icon"
                      title="Details"
                    >
                      <i class="pi pi-eye text-xs" />
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!loading && quotes.length === 0">
                <td colspan="8" class="px-6 py-12 text-center text-muted">
                  No quotes found matching your search.
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <div class="quotes-table__footer">
        <div class="quotes-table__pagination-info">
          Page {{ page }} of {{ Math.ceil(total / limit) }}
        </div>
        <div class="quotes-table__pagination-controls">
          <button @click="onPageChange(-1)" :disabled="page === 1" class="quotes-table__btn-page">
            Previous
          </button>
          <button
            @click="onPageChange(1)"
            :disabled="page >= Math.ceil(total / limit)"
            class="quotes-table__btn-page"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- Custom Modal Backdrop -->
    <div v-if="showDialog" class="quotes-table__modal-backdrop" @click.self="closeDialog">
      <div class="quotes-table__modal-container">
        <div class="quotes-table__modal-header">
          <h3 class="quotes-table__modal-title">{{ dialogTitle }}</h3>
          <button @click="closeDialog" class="quotes-table__modal-close">
            <i class="pi pi-times" />
          </button>
        </div>

        <div class="quotes-table__modal-body">
          <div v-if="attachmentWorkflow.isLoadingQuote.value" class="quotes-table__modal-loading">
            Loading quote detail and attachments...
          </div>

          <div v-else-if="attachmentWorkflow.quoteError.value" class="quotes-table__modal-error">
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

            <div class="quotes-table__summary-card">
              <div class="quotes-table__summary-grid">
                <div class="quotes-table__summary-item">
                  <div class="quotes-table__summary-label">Client</div>
                  <div class="quotes-table__summary-value">
                    {{ getClientName(attachmentWorkflow.quote.value.client) }}
                  </div>
                </div>
                <div class="quotes-table__summary-item">
                  <div class="quotes-table__summary-label">Author</div>
                  <div class="quotes-table__summary-value">
                    {{ getQuoteAuthorName(attachmentWorkflow.quote.value) }}
                  </div>
                </div>
                <div class="quotes-table__summary-item">
                  <div class="quotes-table__summary-label">Status</div>
                  <div class="quotes-table__summary-value">
                    {{ attachmentWorkflow.quote.value.status }}
                  </div>
                </div>
                <div class="quotes-table__summary-item">
                  <div class="quotes-table__summary-label">Total</div>
                  <div class="quotes-table__summary-value">
                    {{
                      formatMoney(
                        attachmentWorkflow.quote.value.totalPrice,
                        attachmentWorkflow.quote.value.currency,
                      )
                    }}
                  </div>
                </div>
              </div>
            </div>

            <div class="quotes-table__detail-table-wrapper">
              <table class="quotes-table__detail-table">
                <thead class="quotes-table__detail-thead">
                  <tr>
                    <th class="quotes-table__detail-th">Category</th>
                    <th class="quotes-table__detail-th">Description</th>
                    <th class="quotes-table__detail-th">Qty</th>
                    <th class="quotes-table__detail-th">Price</th>
                  </tr>
                </thead>
                <tbody class="quotes-table__detail-tbody">
                  <tr
                    v-for="item in attachmentWorkflow.quote.value.items"
                    :key="item.id"
                    class="quotes-table__detail-tr"
                  >
                    <td class="quotes-table__detail-td quotes-table__detail-category">
                      {{ item.category }}
                    </td>
                    <td class="quotes-table__detail-td">
                      <div class="quotes-table__detail-desc-wrap">
                        <span class="quotes-table__detail-desc">{{
                          item.product.description
                        }}</span>
                        <span class="quotes-table__detail-unit">{{ item.product.unit }}</span>
                      </div>
                    </td>
                    <td class="quotes-table__detail-td quotes-table__detail-qty">
                      {{ item.quantity }}
                    </td>
                    <td class="quotes-table__detail-td quotes-table__detail-price">
                      {{ formatMoney(item.price, attachmentWorkflow.quote.value.currency) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>
