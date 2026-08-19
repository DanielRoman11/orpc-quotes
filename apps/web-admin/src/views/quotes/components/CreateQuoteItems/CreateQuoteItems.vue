<script setup lang="ts">
import './CreateQuoteItems.css'
import { ref, computed, watch } from 'vue'
import type { CreateQuoteInput } from '@repo/contract'
import { Button } from '@/components/ui/button'
import { Search, Plus, Trash2, CirclePlus } from 'lucide-vue-next'
import ItemSearchDialog from './components/ItemSearchDialog/ItemSearchDialog.vue'

interface ItemError {
  quantity?: string
  unit?: string
  description?: string
}

interface QuoteErrors {
  itemsFields?: Record<number, ItemError>
}

const props = defineProps<{
  form: CreateQuoteInput
  categories: string[]
  itemCount: number
  errors: QuoteErrors
  formatCurrency: (val: number) => string
  getCategorySubtotal: (cat: string) => number
  categoryInputs: string[]
}>()

const emit = defineEmits<{
  (e: 'add-item', category: string): void
  (e: 'remove-item', index: number): void
  (e: 'open-product-modal', index: number): void
  (e: 'category-input', value: string, index: number): void
  (e: 'category-blur', index: number): void
  (e: 'update-category', oldCat: string, newCat: string): void
  (e: 'start-edit-category', cat: string): void
}>()

const filterSearch = ref('')

const filteredItems = computed(() => {
  if (!filterSearch.value) return props.form.items
  const search = filterSearch.value.toLowerCase()
  return props.form.items.filter(
    (item) =>
      item.product.description.toLowerCase().includes(search) ||
      item.category?.toLowerCase().includes(search),
  )
})

const activeTab = ref(props.categories[0])

const searchDialogOpen = ref(false)
const searchType = ref<'category' | 'items'>('category')

function getItemsCountByCategory() {
  const counts: Record<string, number> = {}
  props.form.items.forEach((item) => {
    const cat = item.category?.trim()
    if (cat) counts[cat] = (counts[cat] || 0) + 1
  })
  return counts
}

function handleSearch(query: string, type: 'category' | 'items') {
  searchType.value = type
  if (type === 'category') {
    activeTab.value = query
    filterSearch.value = ''
  } else {
    filterSearch.value = query
  }
}

function handleCreateCategory(category: string) {
  emit('add-item', category)
}

watch(
  () => props.categories,
  (newCategories) => {
    if (newCategories.length > 0 && !newCategories.includes(activeTab.value)) {
      activeTab.value = newCategories[0]
    }
  },
)
</script>

<template>
  <div class="create-quote-items">
    <div class="create-quote-items__header">
      <div>
        <h2 class="create-quote-items__title">Items</h2>
        <p class="create-quote-items__subtitle">
          Organize quote items by category and keep pricing tidy
        </p>
      </div>
      <div class="create-quote-items__count">
        {{ itemCount }}
      </div>
    </div>

    <div class="create-quote-items__toolbar">
      <template v-if="categories.length">
        <Button variant="secondary" @click="searchDialogOpen = true"> <Search /> Search </Button>
      </template>
      <template v-else>
        <Button variant="secondary" @click="searchDialogOpen = true">
          <CirclePlus /> Add Category
        </Button></template
      >
    </div>

    <ItemSearchDialog
      :open="searchDialogOpen"
      :categories="categories"
      :items-count-by-category="getItemsCountByCategory()"
      :search-type="searchType"
      @update:open="searchDialogOpen = $event"
      @search="handleSearch"
      @create-category="handleCreateCategory"
      @update:search-type="searchType = $event"
    />

    <div class="create-quote-items__tabs">
      <div class="create-quote-items__tabs-list" role="tablist">
        <div
          v-for="cat in categories"
          :key="cat"
          :class="[
            'create-quote-items__tabs-trigger',
            activeTab === cat && 'create-quote-items__tabs-trigger--active',
          ]"
          :aria-selected="activeTab === cat"
          role="tab"
        />
      </div>

      <div
        v-for="cat in categories"
        :key="cat"
        :class="['create-quote-items__tabs-content', activeTab !== cat && 'hidden']"
        role="tabpanel"
      >
        <div class="create-quote-items__grid">
          <template v-for="(item, idx) in filteredItems" :key="item.product.description + idx">
            <div
              v-if="(item.category?.trim() || 'No category') === cat"
              class="create-quote-items__item"
            >
              <div class="create-quote-items__item-header">
                <div class="create-quote-items__item-badges">
                  <span class="create-quote-items__item-badge">
                    Item {{ form.items.indexOf(item) + 1 }}
                  </span>
                  <span v-if="item.product?.id" class="create-quote-items__item-badge--product">
                    Linked product
                  </span>
                </div>
                <button
                  @click="$emit('remove-item', idx)"
                  :disabled="form.items.length === 1"
                  class="create-quote-items__remove-btn"
                >
                  <Trash2 class="w-4 h-4" />
                  Remove
                </button>
              </div>

              <div class="create-quote-items__item-fields">
                <div class="create-quote-items__field">
                  <label class="create-quote-items__field-label">Category</label>
                  <input
                    :value="categoryInputs[idx]"
                    @input="
                      (e) => $emit('category-input', (e.target as HTMLInputElement).value, idx)
                    "
                    @blur="() => $emit('category-blur', idx)"
                    class="create-quote-items__field-input"
                    placeholder="Enter category..."
                  />
                </div>
                <div class="create-quote-items__field">
                  <label class="create-quote-items__field-label">Quantity</label>
                  <input
                    v-model.number="item.quantity"
                    type="number"
                    min="1"
                    class="create-quote-items__field-input"
                  />
                  <p
                    v-if="errors.itemsFields && errors.itemsFields[idx]?.quantity"
                    class="create-quote-items__field-error"
                  >
                    Quantity is required (&gt;0).
                  </p>
                </div>
                <div class="create-quote-items__field">
                  <label class="create-quote-items__field-label">Price</label>
                  <input
                    v-model.number="item.price"
                    type="number"
                    step="0.01"
                    class="create-quote-items__field-input"
                  />
                </div>
                <div class="create-quote-items__field">
                  <label class="create-quote-items__field-label">Unit</label>
                  <input
                    v-model="item.product.unit"
                    type="text"
                    class="create-quote-items__field-input create-quote-items__field-input--disabled"
                    placeholder="Select a product first"
                    disabled
                  />
                  <p
                    v-if="errors.itemsFields && errors.itemsFields[idx]?.unit"
                    class="create-quote-items__field-error"
                  >
                    Unit is required.
                  </p>
                </div>
              </div>

              <div class="create-quote-items__item-description">
                <div class="create-quote-items__field">
                  <div class="create-quote-items__field-header">
                    <label class="create-quote-items__field-label">Description</label>
                    <button
                      @click="$emit('open-product-modal', idx)"
                      class="create-quote-items__product-btn"
                    >
                      <i class="pi pi-search" />
                      {{ item.product?.id ? 'Change product' : 'Select product' }}
                    </button>
                  </div>
                  <textarea
                    v-model="item.product.description"
                    rows="3"
                    class="create-quote-items__field-textarea create-quote-items__field-textarea--disabled"
                    placeholder="Select a product from the dialog"
                    disabled
                  ></textarea>
                  <p
                    v-if="errors.itemsFields && errors.itemsFields[idx]?.description"
                    class="create-quote-items__field-error"
                  >
                    Description is required.
                  </p>
                </div>
                <div class="create-quote-items__field">
                  <label class="create-quote-items__field-label">Item Annotations</label>
                  <textarea
                    v-model="item.annotations"
                    rows="2"
                    class="create-quote-items__field-textarea"
                    placeholder="Add specific notes for this item..."
                  ></textarea>
                </div>
              </div>
            </div>
          </template>
        </div>
        <div v-if="categories?.length" class="create-quote-items__add-section">
          <button @click="$emit('add-item', cat)" class="create-quote-items__add-item-btn">
            <Plus class="w-4 h-4" />
            Add item to {{ cat }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
