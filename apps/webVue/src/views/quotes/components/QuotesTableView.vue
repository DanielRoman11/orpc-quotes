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

function getPrioritySeverity(priority: string) {
  switch (priority) {
    case 'Alta':
      return 'bg-red-500/20 text-red-400 border-red-500/30'
    case 'Normal':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    case 'Baja':
      return 'bg-green-500/20 text-green-400 border-green-500/30'
    default:
      return 'bg-white/10 text-muted border-white/10'
  }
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
  <section class="quotes-table space-y-8">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div>
        <p class="text-muted text-sm uppercase tracking-widest mb-2">Quotes Workspace</p>
        <h1 class="text-white text-4xl font-medium compressed-title">
          Track quotes with a cleaner dashboard rhythm
        </h1>
        <p class="text-muted mt-2 max-w-xl">
          Browse quotes, review approvals, and inspect line items from one streamlined surface.
        </p>
      </div>

      <div class="relative w-full md:w-80">
        <input
          v-model="search"
          type="text"
          placeholder="Search quote, client, or product"
          class="w-full bg-surface border border-white/10 rounded-full py-2 px-4 pl-10 text-sm text-white focus:outline-none focus:border-primary transition-colors"
        />
        <i class="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-6 rounded-2xl bg-surface border border-white/10 blue-ring">
        <div class="text-muted text-xs uppercase tracking-wider mb-1">Visible quotes</div>
        <div class="text-3xl font-medium text-white">{{ quotes.length }}</div>
        <div class="text-muted text-xs mt-1">{{ total }} total records</div>
      </div>
      <div class="p-6 rounded-2xl bg-surface border border-white/10 blue-ring">
        <div class="text-muted text-xs uppercase tracking-wider mb-1">Approved now</div>
        <div class="text-3xl font-medium text-white">{{ approvedQuotes }}</div>
        <div class="text-muted text-xs mt-1">Current page snapshot</div>
      </div>
      <div class="p-6 rounded-2xl bg-surface border border-white/10 blue-ring">
        <div class="text-muted text-xs uppercase tracking-wider mb-1">Items in view</div>
        <div class="text-3xl font-medium text-white">{{ visibleItems }}</div>
        <div class="text-muted text-xs mt-1">Across loaded quotes</div>
      </div>
      <div class="p-6 rounded-2xl bg-surface border border-white/10 blue-ring">
        <div class="text-muted text-xs uppercase tracking-wider mb-1">Revenue in view</div>
        <div class="text-3xl font-medium text-white">
          {{ totalRevenue.toLocaleString('es-CO') }}
        </div>
        <div class="text-muted text-xs mt-1">Raw total for loaded page</div>
      </div>
    </div>

    <div class="rounded-2xl bg-surface border border-white/10 overflow-hidden shadow-xl">
      <div
        class="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 class="text-white text-xl font-medium">Recent quotes</h2>
          <p class="text-muted text-xs">A compact operational view for sales and approvals.</p>
        </div>
        <button
          @click="goToCreate"
          class="bg-white text-black px-4 py-2 rounded-full text-sm font-medium flex items-center justify-center gap-2 transition-transform active:scale-95"
        >
          <i class="pi pi-plus text-xs" />
          New quote
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead
            class="bg-white/5 text-muted uppercase text-[10px] tracking-widest border-b border-white/10"
          >
            <tr>
              <th class="px-6 py-4 font-medium">Quote</th>
              <th class="px-6 py-4 font-medium">Client</th>
              <th class="px-6 py-4 font-medium">Author</th>
              <th class="px-6 py-4 font-medium">Priority</th>
              <th class="px-6 py-4 font-medium">Status</th>
              <th class="px-6 py-4 font-medium">Total</th>
              <th class="px-6 py-4 font-medium">Items</th>
              <th class="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <template v-if="loading">
              <tr v-for="i in 5" :key="i" class="animate-pulse">
                <td colspan="8" class="px-6 py-4"><div class="h-4 bg-white/5 rounded w-full" /></td>
              </tr>
            </template>
            <template v-else>
              <tr
                v-for="quote in quotes"
                :key="quote.id"
                class="hover:bg-white/[0.02] transition-colors group"
              >
                <td class="px-6 py-4">
                  <div class="flex flex-col">
                    <span class="text-white font-medium">{{ quote.id }}</span>
                    <span class="text-muted text-[10px]">{{
                      new Date(quote.createdAt).toLocaleDateString()
                    }}</span>
                  </div>
                </td>
                <td class="px-6 py-4 text-white/80">
                  {{ quote.client?.companyName ?? 'No client' }}
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <img
                      v-if="hasAuthorImage(quote)"
                      :src="quote.authorImage"
                      :alt="quote.author"
                      class="w-6 h-6 rounded-full border border-white/10"
                      referrerpolicy="no-referrer"
                      @error="handleAuthorImageError(quote.id)"
                    />
                    <div
                      v-else
                      class="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] text-muted"
                    >
                      {{ quote.author.charAt(0).toUpperCase() }}
                    </div>
                    <span class="text-white/80">{{ quote.author }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span
                    :class="[
                      'px-2 py-0.5 rounded-full text-[10px] font-medium border',
                      getPrioritySeverity(quote.priority),
                    ]"
                  >
                    {{ quote.priority }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <i :class="getStatusIcon(quote.status)" class="text-xs" />
                    <span class="text-white/80">{{ quote.status }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex flex-col">
                    <span class="text-white font-medium">{{
                      formatMoney(quote.totalPrice, quote.currency)
                    }}</span>
                    <span class="text-muted text-[10px]">{{ quote.currency }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span
                    class="px-2 py-0.5 rounded-full bg-white/10 text-muted text-[10px] font-medium border border-white/10"
                  >
                    {{ quote.items.length }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      @click="router.push(`/quotes/edit/${quote.id}`)"
                      class="p-2 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <i class="pi pi-pencil text-xs" />
                    </button>
                    <button
                      @click="showDetails(quote)"
                      class="p-2 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-colors"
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

      <div
        class="p-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div class="text-muted text-xs">Page {{ page }} of {{ Math.ceil(total / limit) }}</div>
        <div class="flex items-center gap-2">
          <button
            @click="onPageChange(-1)"
            :disabled="page === 1"
            class="px-3 py-1 rounded-lg bg-white/5 text-white text-xs disabled:opacity-30 hover:bg-white/10 transition-colors"
          >
            Previous
          </button>
          <button
            @click="onPageChange(1)"
            :disabled="page >= Math.ceil(total / limit)"
            class="px-3 py-1 rounded-lg bg-white/5 text-white text-xs disabled:opacity-30 hover:bg-white/10 transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- Custom Modal Backdrop -->
    <div
      v-if="showDialog"
      class="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
      @click.self="closeDialog"
    >
      <div
        class="bg-surface border border-white/10 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl relative"
      >
        <div
          class="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-surface/80 backdrop-blur-md"
        >
          <h3 class="text-white text-xl font-medium">{{ dialogTitle }}</h3>
          <button @click="closeDialog" class="p-2 text-muted hover:text-white transition-colors">
            <i class="pi pi-times" />
          </button>
        </div>

        <div class="p-6 space-y-8">
          <div v-if="attachmentWorkflow.isLoadingQuote.value" class="py-20 text-center text-muted">
            Loading quote detail and attachments...
          </div>

          <div
            v-else-if="attachmentWorkflow.quoteError.value"
            class="py-20 text-center text-red-400"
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

            <div class="p-6 rounded-2xl bg-white/5 border border-white/10 blue-ring">
              <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div>
                  <div class="text-muted text-xs uppercase tracking-wider mb-1">Client</div>
                  <div class="text-white font-medium">
                    {{ getClientName(attachmentWorkflow.quote.value.client) }}
                  </div>
                </div>
                <div>
                  <div class="text-muted text-xs uppercase tracking-wider mb-1">Author</div>
                  <div class="text-white font-medium">
                    {{ getQuoteAuthorName(attachmentWorkflow.quote.value) }}
                  </div>
                </div>
                <div>
                  <div class="text-muted text-xs uppercase tracking-wider mb-1">Status</div>
                  <div class="text-white font-medium">
                    {{ attachmentWorkflow.quote.value.status }}
                  </div>
                </div>
                <div>
                  <div class="text-muted text-xs uppercase tracking-wider mb-1">Total</div>
                  <div class="text-white font-medium">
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

            <div class="overflow-x-auto rounded-xl border border-white/10">
              <table class="w-full text-left text-sm">
                <thead
                  class="bg-white/5 text-muted uppercase text-[10px] tracking-widest border-b border-white/10"
                >
                  <tr>
                    <th class="px-6 py-4 font-medium">Category</th>
                    <th class="px-6 py-4 font-medium">Description</th>
                    <th class="px-6 py-4 font-medium">Qty</th>
                    <th class="px-6 py-4 font-medium">Price</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-white/5">
                  <tr
                    v-for="item in attachmentWorkflow.quote.value.items"
                    :key="item.id"
                    class="hover:bg-white/[0.02]"
                  >
                    <td class="px-6 py-4 text-muted">{{ item.category }}</td>
                    <td class="px-6 py-4">
                      <div class="flex flex-col">
                        <span class="text-white font-medium">{{ item.product.description }}</span>
                        <span class="text-muted text-[10px]">{{ item.product.unit }}</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 text-white">{{ item.quantity }}</td>
                    <td class="px-6 py-4 text-white">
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
