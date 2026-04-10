<script setup lang="ts">
import './QuotesView.css'

import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Dropdown from 'primevue/dropdown'
import Tag from 'primevue/tag'
import { api } from '@/lib/http'
import { formatCurrency } from '@/utils/common'
import { useToast } from 'primevue/usetoast'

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

interface Quote {
  id: string
  createdAt: string
  author: string
  client: { companyName: string }
  priority: string
  currency: string
  totalPrice: string | number
  status: string
  approvedBy: string
  items: QuoteItem[]
}

const router = useRouter()
const quotes = ref<Quote[]>([])
const total = ref(0)
const totalPages = ref(0)
const page = ref(1)
const limit = ref(5)
const first = ref(0)
const last = ref(0)
const loading = ref(false)
const hasNext = ref(false)
const hasPrev = ref(false)
const selectedQuote = ref<Quote | null>(null)
const showDialog = ref(false)
const searchTerm = ref('')
const statusFilter = ref('')
const priorityFilter = ref('')
const showStatusCard = ref(false)
const showPriorityCard = ref(false)
const toast = useToast()
const confirmDeleteDialog = ref(false)
const quoteIdToDelete = ref<string | null>(null)

let searchTimeout: ReturnType<typeof setTimeout> | null = null

const statusOptions = [
  { label: 'Todos', value: '' },
  { label: 'En Progreso', value: 'En Progreso' },
  { label: 'Aprobada', value: 'Aprobada' },
]

const priorityOptions = [
  { label: 'Todos', value: '' },
  { label: 'Alta', value: 'Alta' },
  { label: 'Normal', value: 'Normal' },
  { label: 'Baja', value: 'Baja' },
]

async function fetchQuotes() {
  loading.value = true
  try {
    const response = (
      await api.get('/quote', {
        params: {
          page: page.value,
          limit: limit.value,
          search: searchTerm.value,
        },
      })
    ).data

    // Forzar reactividad asignando un nuevo array
    quotes.value = [...response.data]
    total.value = response.total
    totalPages.value = response.totalPages
    page.value = response.page
    limit.value = response.limit
    first.value = (response.page - 1) * response.limit
    last.value = Math.min(first.value + response.limit, response.total)
    hasNext.value = response.hasNext
    hasPrev.value = response.hasPrev
  } catch (error) {
    loading.value = false
    toast.add({
      severity: 'error',
      summary: 'Error al cargar las cotizaciones',
      detail: (error as { message: string }).message,
      life: 4000,
    })
  } finally {
    loading.value = false
  }
}

const filteredQuotes = computed(() => {
  return quotes.value.filter((q) => {
    const statusMatch = !statusFilter.value || q.status === statusFilter.value
    const priorityMatch = !priorityFilter.value || q.priority === priorityFilter.value
    return statusMatch && priorityMatch
  })
})

// Agrupar items por categoría
const groupedItems = computed(() => {
  if (!selectedQuote.value) return {}

  const groups: Record<string, QuoteItem[]> = {}

  selectedQuote.value.items.forEach((item: QuoteItem) => {
    const category = item.category || 'Sin categoría'
    if (!groups[category]) {
      groups[category] = []
    }
    groups[category].push(item)
  })

  return groups
})

function goToFirstPage() {
  if (page.value > 1) {
    page.value = 1
    first.value = 0
    last.value = Math.min(limit.value, total.value)
    fetchQuotes()
  }
}

function goToPrevPage() {
  if (page.value > 1) {
    page.value--
    first.value -= limit.value
    last.value = Math.min(first.value + limit.value, total.value)
    fetchQuotes()
  }
}

function goToNextPage() {
  if (page.value < totalPages.value) {
    page.value++
    first.value += limit.value
    last.value = Math.min(first.value + limit.value, total.value)
    fetchQuotes()
  }
}

function goToLastPage() {
  if (page.value < totalPages.value) {
    page.value = totalPages.value
    first.value = (totalPages.value - 1) * limit.value
    last.value = total.value
    fetchQuotes()
  }
}

function onLimitChange() {
  page.value = 1
  first.value = 0
  last.value = Math.min(limit.value, total.value)
  fetchQuotes()
}

function showDetails(quote: Quote) {
  selectedQuote.value = quote
  showDialog.value = true
}

function applyFilters() {
  // Solo aplica búsqueda al backend, los filtros de estado y prioridad son frontend
  page.value = 1
  first.value = 0
  last.value = Math.min(limit.value, total.value)
  fetchQuotes()
}

watch(searchTerm, () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    page.value = 1
    first.value = 0
    fetchQuotes()
  }, 1000)
})

// Watchers para filtros frontend (no afectan la paginación)
watch(statusFilter, () => {
  // Solo filtrado local, no fetch
})

watch(priorityFilter, () => {
  // Solo filtrado local, no fetch
})

function goToCreate() {
  router.push('/quotes/create')
}

async function deleteQuote(quoteId: string) {
  const prevQuotes = [...quotes.value]
  quotes.value = quotes.value.filter((q) => q.id !== quoteId)
  try {
    const response = await api.delete(`/quote/${quoteId}`)
    const data = response.data
    if (Array.isArray(data.raw) && data.raw.length === 0) {
      toast.add({
        severity: 'warn',
        summary: 'Cotización eliminada',
        detail: `Se eliminó la cotización ID: ${quoteId} (afectadas: ${data.affected})`,
        life: 4000,
      })
    } else {
      toast.add({
        severity: 'warn',
        summary: 'Cotización eliminada',
        detail: `ID: ${quoteId} | Respuesta: ${JSON.stringify(data)}`,
        life: 4000,
      })
    }
  } catch (error) {
    quotes.value = prevQuotes
    toast.add({
      severity: 'error',
      summary: 'Error al eliminar',
      detail: `No se pudo eliminar la cotización. Intenta de nuevo. ${(error as { message: string }).message}`,
      life: 4000,
    })
  }
}

function askDeleteQuote(id: string) {
  quoteIdToDelete.value = id
  confirmDeleteDialog.value = true
}

function confirmDelete() {
  if (quoteIdToDelete.value) {
    deleteQuote(quoteIdToDelete.value)
  }
  confirmDeleteDialog.value = false
  quoteIdToDelete.value = null
}

function cancelDelete() {
  confirmDeleteDialog.value = false
  quoteIdToDelete.value = null
}

onMounted(() => {
  fetchQuotes()
})
</script>

<template>
  <div class="quotes-view">
    <Card class="quotes-view__hero-card">
      <template #title>
        <div class="quotes-view__hero-header">
          <div class="quotes-view__hero-meta">
            <span class="quotes-view__hero-title">Gestión de Cotizaciones</span>
            <div class="quotes-view__hero-stats">
              <span class="quotes-view__hero-badge">{{ total }}</span>
              <span class="quotes-view__hero-page"> (Página {{ page }}/{{ totalPages }}) </span>
            </div>
          </div>
          <Button
            label="Añadir cotización"
            icon="pi pi-plus"
            class="quotes-view__add-button"
            @click="goToCreate"
          />
        </div>
      </template>

      <template #content>
        <!-- Filtros -->
        <div class="quotes-view__filters-card">
          <h3 class="quotes-view__filters-title">
            <i class="pi pi-filter quotes-view__filters-icon"></i>Filtros
          </h3>
          <div class="quotes-view__filters-row">
            <div class="quotes-view__filters-groups">
              <div class="quotes-view__filter-dropdown-wrap">
                <button
                  @click="showStatusCard = !showStatusCard"
                  class="quotes-view__filter-trigger"
                >
                  <span class="quotes-view__filter-label">Estado</span>
                  <i class="pi pi-filter quotes-view__filter-icon"></i>
                </button>

                <div v-if="showStatusCard" class="quotes-view__filter-popover">
                  <Dropdown
                    v-model="statusFilter"
                    :options="statusOptions"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Seleccionar estado"
                    class="quotes-view__filter-select"
                    :showClear="true"
                  />
                </div>
              </div>

              <div class="quotes-view__filter-dropdown-wrap">
                <button
                  @click="showPriorityCard = !showPriorityCard"
                  class="quotes-view__filter-trigger"
                >
                  <span class="quotes-view__filter-label">Prioridad</span>
                  <i class="pi pi-filter quotes-view__filter-icon"></i>
                </button>

                <div v-if="showPriorityCard" class="quotes-view__filter-popover">
                  <Dropdown
                    v-model="priorityFilter"
                    :options="priorityOptions"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Seleccionar prioridad"
                    class="quotes-view__filter-select"
                    :showClear="true"
                  />
                </div>
              </div>
            </div>

            <div class="quotes-view__search-wrap">
              <InputText
                v-model="searchTerm"
                placeholder="Buscar palabra clave..."
                class="quotes-view__search-input"
                @keyup.enter="applyFilters"
              />
            </div>
          </div>
        </div>

        <div class="quotes-view__table-card">
          <DataTable
            scrollable
            stripedRows
            scrollDirection="horizontal"
            :value="filteredQuotes"
            :loading="loading"
            class="quotes-view__table"
          >
            <template #paginatorstart>
              <div class="quotes-view__paginator-group">
                <Button
                  type="button"
                  icon="pi pi-angle-double-left"
                  text
                  :disabled="page === 1"
                  @click="goToFirstPage"
                />
                <Button
                  type="button"
                  icon="pi pi-angle-left"
                  text
                  :disabled="page === 1"
                  @click="goToPrevPage"
                />
                <span class="quotes-view__paginator-label">
                  Página {{ page }} de {{ totalPages }}
                </span>
                <Button
                  type="button"
                  icon="pi pi-angle-right"
                  text
                  :disabled="page === totalPages"
                  @click="goToNextPage"
                />
                <Button
                  type="button"
                  icon="pi pi-angle-double-right"
                  text
                  :disabled="page === totalPages"
                  @click="goToLastPage"
                />
              </div>
            </template>
            <template #paginatorend>
              <div class="quotes-view__paginator-group">
                <span class="quotes-view__paginator-label"> Filas por página: </span>
                <Dropdown
                  v-model="limit"
                  :options="[5, 10, 20, 50]"
                  class="quotes-view__rows-select"
                  @change="onLimitChange"
                />
                <span class="quotes-view__paginator-label">
                  {{ first + 1 }} a {{ last }} de {{ total }}
                </span>
              </div>
            </template>
            <Column header="Acciones" style="width: 100px">
              <template #body="{ data }">
                <div class="quotes-view__actions-cell">
                  <Button
                    icon="pi pi-eye"
                    size="small"
                    text
                    rounded
                    class="quotes-view__action-button quotes-view__action-button--view"
                    @click="showDetails(data)"
                    v-tooltip.top="'Ver detalles'"
                  />
                  <Button
                    icon="pi pi-pencil"
                    size="small"
                    text
                    rounded
                    class="quotes-view__action-button quotes-view__action-button--edit"
                    v-tooltip.top="'Editar'"
                  />
                  <Button
                    icon="pi pi-trash"
                    size="small"
                    text
                    rounded
                    class="quotes-view__action-button quotes-view__action-button--delete"
                    v-tooltip.top="'Eliminar'"
                    @click="askDeleteQuote(data.id)"
                  />
                </div>
              </template>
            </Column>
            <Column field="id" header="ID" sortable style="width: 80px">
              <template #body="{ data }">
                <span class="quotes-view__id-badge">{{ data.id }}</span>
              </template>
            </Column>

            <Column field="createdAt" header="Fecha de Creación" sortable style="width: 180px">
              <template #body="{ data }">
                <div class="quotes-view__date-cell">
                  <span class="quotes-view__date-main">{{
                    new Date(data.createdAt).toLocaleDateString()
                  }}</span>
                  <span class="quotes-view__date-sub">{{
                    new Date(data.createdAt).toLocaleTimeString()
                  }}</span>
                </div>
              </template>
            </Column>

            <Column field="author" header="Autor" sortable style="width: 150px">
              <template #body="{ data }">
                <div class="quotes-view__inline-meta">
                  <i class="pi pi-user quotes-view__inline-icon"></i>
                  <span>{{ data.author }}</span>
                </div>
              </template>
            </Column>

            <Column field="client.companyName" header="Cliente" sortable style="width: 200px">
              <template #body="{ data }">
                <div class="quotes-view__inline-meta">
                  <i class="pi pi-building quotes-view__inline-icon"></i>
                  <span class="quotes-view__client-name">{{ data.client.companyName }}</span>
                </div>
              </template>
            </Column>

            <Column field="priority" header="Prioridad" sortable style="width: 120px">
              <template #body="{ data }">
                <Tag v-if="data.priority === 'Alta'" value="Alta" severity="danger" />
                <Tag v-else-if="data.priority === 'Normal'" value="Normal" severity="warning" />
                <Tag v-else-if="data.priority === 'Baja'" value="Baja" severity="success" />
              </template>
            </Column>

            <Column field="totalPrice" header="Precio Total" sortable style="width: 150px">
              <template #body="{ data }">
                <span class="quotes-view__price-value">
                  {{ formatCurrency(data.totalPrice, data.currency) }}
                </span>
              </template>
            </Column>

            <Column field="status" header="Estado" sortable style="width: 120px">
              <template #body="{ data }">
                <Tag v-if="data.status === 'En Progreso'" value="En Progreso" severity="info" />
                <Tag v-else-if="data.status === 'Aprobada'" value="Aprobada" severity="success" />
              </template>
            </Column>

            <Column field="approvedBy" header="Aprobado Por" sortable style="width: 150px">
              <template #body="{ data }">
                <div v-if="data.approvedBy" class="quotes-view__inline-meta">
                  <i class="pi pi-check-circle quotes-view__approved-icon"></i>
                  <span>{{ data.approvedBy }}</span>
                </div>
                <span v-else class="quotes-view__empty">-</span>
              </template>
            </Column>
          </DataTable>

          <div class="quotes-view__manual-pagination">
            <div class="quotes-view__paginator-group">
              <Button
                type="button"
                icon="pi pi-angle-double-left"
                text
                :disabled="page === 1"
                @click="goToFirstPage"
              />
              <Button
                type="button"
                icon="pi pi-angle-left"
                text
                :disabled="page === 1"
                @click="goToPrevPage"
              />
              <span class="quotes-view__paginator-label">
                Página {{ page }} de {{ totalPages }}
              </span>
              <Button
                type="button"
                icon="pi pi-angle-right"
                text
                :disabled="page === totalPages"
                @click="goToNextPage"
              />
              <Button
                type="button"
                icon="pi pi-angle-double-right"
                text
                :disabled="page === totalPages"
                @click="goToLastPage"
              />
            </div>

            <div class="quotes-view__paginator-group">
              <span class="quotes-view__paginator-label"> Filas por página: </span>
              <Dropdown
                v-model="limit"
                :options="[5, 10, 20, 50]"
                class="quotes-view__rows-select"
                @change="onLimitChange"
              />
              <span class="quotes-view__paginator-label">
                {{ first + 1 }} a {{ last }} de {{ total }}
              </span>
            </div>
          </div>
        </div>
      </template>
    </Card>

    <Dialog
      v-model:visible="showDialog"
      modal
      header="Detalles de la Cotización"
      :style="{ width: '70vw', borderRadius: '2rem' }"
      :closable="true"
      :draggable="false"
      class="quotes-view__dialog"
    >
      <div v-if="selectedQuote" class="quotes-view__dialog-stack">
        <Card class="quotes-view__dialog-card">
          <template #title>
            <div class="quotes-view__dialog-title-row">
              <i class="pi pi-info-circle quotes-view__inline-icon"></i>
              <span>Información General</span>
            </div>
          </template>
          <template #content>
            <div class="quotes-view__details-grid">
              <div>
                <label class="quotes-view__detail-label">ID:</label>
                <p class="quotes-view__detail-strong">{{ selectedQuote.id }}</p>
              </div>
              <div>
                <label class="quotes-view__detail-label">Autor:</label>
                <p>{{ selectedQuote.author }}</p>
              </div>
              <div>
                <label class="quotes-view__detail-label">Cliente:</label>
                <p>{{ selectedQuote.client.companyName }}</p>
              </div>
              <div class="quotes-view__status-detail">
                <label class="quotes-view__detail-label">Estado:</label>
                <Tag
                  v-if="selectedQuote.status === 'En Progreso'"
                  value="En Progreso"
                  severity="info"
                />
                <Tag
                  v-else-if="selectedQuote.status === 'Aprobada'"
                  value="Aprobada"
                  severity="success"
                />
              </div>
            </div>
          </template>
        </Card>

        <Card class="quotes-view__dialog-card">
          <template #title>
            <div class="quotes-view__dialog-title-row">
              <i class="pi pi-list quotes-view__inline-icon"></i>
              <span>Items de la Cotización ({{ selectedQuote.items.length }})</span>
            </div>
          </template>
          <template #content>
            <div class="quotes-view__dialog-stack">
              <div
                v-for="(items, category) in groupedItems"
                :key="category"
                class="quotes-view__category-block"
              >
                <div class="quotes-view__category-header">
                  <div class="quotes-view__category-meta">
                    <Tag :value="category" severity="primary" />
                    <span class="quotes-view__category-count">
                      {{ items.length }} item{{ items.length > 1 ? 's' : '' }}
                    </span>
                  </div>
                  <div class="quotes-view__category-subtotal">
                    Subtotal:
                    {{
                      formatCurrency(
                        items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
                        selectedQuote.currency,
                      )
                    }}
                  </div>
                </div>

                <div class="quotes-view__table-overflow">
                  <DataTable
                    :value="items"
                    responsiveLayout="scroll"
                    stripedRows
                    scrollable
                    scrollDirection="horizontal"
                    class="quotes-view__nested-table"
                    :showGridlines="false"
                  >
                    <Column field="id" header="ID" style="width: 80px">
                      <template #body="{ data }">
                        <Tag :value="data.id.toString()" severity="secondary" />
                      </template>
                    </Column>
                    <Column
                      field="product.description"
                      header="Descripción"
                      style="min-width: 200px"
                    >
                      <template #body="{ data }">
                        <div class="quotes-view__date-cell">
                          <span class="quotes-view__client-name">{{
                            data.product.description
                          }}</span>
                          <span class="quotes-view__date-sub">Unidad: {{ data.product.unit }}</span>
                        </div>
                      </template>
                    </Column>
                    <Column field="quantity" header="Cantidad" sortable style="width: 100px">
                      <template #body="{ data }">
                        <Tag :value="data.quantity.toString()" severity="info" />
                      </template>
                    </Column>
                    <Column field="price" header="Precio" sortable style="width: 120px">
                      <template #body="{ data }">
                        <span class="quotes-view__price-value">
                          {{ formatCurrency(data.price, selectedQuote.currency) }}
                        </span>
                      </template>
                    </Column>
                    <Column header="Subtotal" style="width: 120px">
                      <template #body="{ data }">
                        <span class="quotes-view__subtotal-value">
                          {{
                            formatCurrency(
                              Number(data.price) * data.quantity,
                              selectedQuote.currency,
                            )
                          }}
                        </span>
                      </template>
                    </Column>
                  </DataTable>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>
    </Dialog>

    <Dialog
      v-model:visible="confirmDeleteDialog"
      modal
      header="Confirmar eliminación"
      :closable="false"
      :draggable="false"
      class="quotes-view__dialog"
    >
      <div class="quotes-view__confirm-body">
        <span
          >¿Está seguro que desea eliminar la cotización <b>{{ quoteIdToDelete }}</b
          >?</span
        >
      </div>
      <template #footer>
        <Button label="Cancelar" severity="secondary" @click="cancelDelete" />
        <Button label="Eliminar" severity="danger" @click="confirmDelete" />
      </template>
    </Dialog>
  </div>
</template>
