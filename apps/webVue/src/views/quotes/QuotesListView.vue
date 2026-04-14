<script setup lang="ts">
import './QuotesListView.css'

import { api } from '@/lib/http'
import {
  getQuoteAuthorName,
  useQuoteAttachments,
} from '@/views/quotes/composables/useQuoteAttachments'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-vue-next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import QuotesHeader from '@/views/quotes/components/QuotesHeader/QuotesHeader.vue'
import QuotesStats from '@/views/quotes/components/QuotesStats/QuotesStats.vue'
import QuotesTable from '@/views/quotes/components/QuotesTable/QuotesTable.vue'
import QuotesPagination from '@/views/quotes/components/QuotesPagination/QuotesPagination.vue'
import QuoteDetailDialog from '@/views/quotes/components/QuoteDetailDialog/QuoteDetailDialog.vue'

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
const search = ref('')
const statusFilter = ref('all')
const priorityFilter = ref('all')

const isDetailsOpen = ref(false)
const isDeleteDialogOpen = ref(false)
const quoteToDelete = ref<string | null>(null)
const brokenAuthorImages = ref(new Set<string>())

const attachmentWorkflow = useQuoteAttachments()

const statusOptions = [
  { label: 'Todos', value: 'all' },
  { label: 'En Progreso', value: 'En Progreso' },
  { label: 'Aprobada', value: 'Aprobada' },
]

const priorityOptions = [
  { label: 'Todos', value: 'all' },
  { label: 'Alta', value: 'Alta' },
  { label: 'Normal', value: 'Normal' },
  { label: 'Baja', value: 'Baja' },
]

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
  await attachmentWorkflow.loadQuote(quote.id)
  isDetailsOpen.value = true
}

function closeDetails() {
  attachmentWorkflow.clearQuote()
  isDetailsOpen.value = false
}

function openDeleteDialog(id: string) {
  quoteToDelete.value = id
  isDeleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!quoteToDelete.value) return
  try {
    await api.delete(`/quote/${quoteToDelete.value}`)
    await fetchQuotes(page.value)
  } catch (error) {
    console.error('Error deleting quote:', error)
  } finally {
    isDeleteDialogOpen.value = false
    quoteToDelete.value = null
  }
}

function goToCreate() {
  void router.push('/quotes/create')
}

const filteredQuotes = computed(() => {
  return quotes.value.filter((q) => {
    const statusMatch =
      statusFilter.value === 'all' || !statusFilter.value || q.status === statusFilter.value
    const priorityMatch =
      priorityFilter.value === 'all' || !priorityFilter.value || q.priority === priorityFilter.value
    return statusMatch && priorityMatch
  })
})

const totalRevenue = computed(() => {
  return filteredQuotes.value.reduce((sum, quote) => sum + Number(quote.totalPrice || 0), 0)
})

const approvedQuotes = computed(() => {
  return filteredQuotes.value.filter((quote) => quote.status === 'Aprobada').length
})

const visibleItems = computed(() => {
  return filteredQuotes.value.reduce((sum, quote) => sum + quote.items.length, 0)
})

const dialogTitle = computed(() => {
  if (attachmentWorkflow.quote.value) {
    return `Quote ${attachmentWorkflow.quote.value.id}`
  }
  return 'Quote detail'
})

watch(search, () => {
  if (searchTimeout) clearTimeout(searchTimeout)

  searchTimeout = setTimeout(() => {
    void fetchQuotes(1)
  }, 350)
})

onMounted(() => {
  void fetchQuotes()
})
</script>

<template>
  <section class="quotes-view">
    <QuotesHeader
      v-model:search="search"
      v-model:statusFilter="statusFilter"
      v-model:priorityFilter="priorityFilter"
      :status-options="statusOptions"
      :priority-options="priorityOptions"
    />

    <QuotesStats
      :quotes-count="quotes.length"
      :total-records="total"
      :approved-count="approvedQuotes"
      :visible-items-count="visibleItems"
      :total-revenue="totalRevenue.toLocaleString('es-CO')"
    />

    <div class="flex flex-col gap-6">
      <div class="quotes-view__toolbar">
        <div class="quotes-view__toolbar-info">
          <h2 class="quotes-view__toolbar-title">Recent quotes</h2>
          <p class="quotes-view__toolbar-copy">
            A compact operational view for sales and approvals.
          </p>
        </div>
        <Button @click="goToCreate" class="quotes-view__btn-primary">
          <Plus class="w-4 h-4 mr-2" />
          New quote
        </Button>
      </div>

      <QuotesTable
        :quotes="filteredQuotes"
        :loading="loading"
        @edit="(id) => router.push(`/quotes/edit/${id}`)"
        @view="showDetails"
        @delete="openDeleteDialog"
      />

      <QuotesPagination
        :page="page"
        :total-pages="Math.ceil(total / limit)"
        @page-change="onPageChange"
      />
    </div>

    <QuoteDetailDialog
      :is-open="isDetailsOpen"
      :title="dialogTitle"
      :workflow="attachmentWorkflow"
      @close="closeDetails"
    />

    <Dialog :open="isDeleteDialogOpen" @update:open="isDeleteDialogOpen = $event">
      <DialogContent class="bg-surface border-white/10 text-white max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Quote</DialogTitle>
          <DialogDescription class="text-muted">
            Are you sure you want to delete quote {{ quoteToDelete }}? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter class="flex gap-2 justify-end">
          <Button variant="ghost" @click="isDeleteDialogOpen = false"> Cancel </Button>
          <Button variant="destructive" @click="confirmDelete"> Delete </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>
