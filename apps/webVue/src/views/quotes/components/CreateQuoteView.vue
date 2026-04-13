<script setup lang="ts">
import './CreateQuoteView.css'

import { useCreateQuote } from '../composables/useQuotes'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const quoteId = typeof route.params.id === 'string' ? route.params.id : undefined

const {
  form,
  currencies,
  approvedByOptions,
  isEditMode,
  isLoadingQuote,
  clientInput,
  clientSuggestions,
  showClientDropdown,
  clientLoading,
  clientLocked,
  onClientInput,
  onClientFocus,
  onClientBlur,
  selectClientSuggestion,
  cancelClientSelection,
  getCategories,
  addItemToCategory,
  showProductModal,
  productSearchInput,
  productSearchResults,
  productSearchLoading,
  productSearchPage,
  productSearchTotal,
  searchProduct,
  openProductModal,
  selectProductSuggestionInModal,
  createProductForm,
  createProductLoading,
  createProductError,
  createProductFromModal,
  onProductModalPageChange,
  errors,
  isFormValid,
  submitForm,
  removeItem,
  formatCurrency,
  getCategorySubtotal,
  totalGeneral,
} = useCreateQuote(quoteId)

const router = useRouter()
const submitLabel = computed(() => (isEditMode.value ? 'Update quote' : 'Save quote'))
const title = computed(() => (isEditMode.value ? 'Update quote' : 'Create quote'))
const titleTag = computed(() => (isEditMode.value ? 'Edit Quote' : 'New Quote'))
const subtitle = computed(() =>
  isEditMode.value
    ? 'Adjust the quote details, grouped items, and totals before saving changes.'
    : 'A cleaner workspace for building the quote, grouping items, and reviewing totals.',
)

function goBack() {
  router.push('/quotes')
}
</script>

<template>
  <div v-if="isLoadingQuote" class="p-8 text-center text-muted">Loading quote...</div>

  <div v-else class="create-quote space-y-6 void-canvas">
    <!-- Header -->
    <div class="create-quote__header-card create-quote__header">
      <div class="flex flex-col gap-2">
        <div class="create-quote__tags">
          <span class="create-quote__badge create-quote__badge--primary">
            {{ titleTag }}
          </span>
          <span class="create-quote__badge create-quote__badge--muted">
            {{ form.items.length }} items
          </span>
        </div>
        <div>
          <h1 class="create-quote__title">{{ title }}</h1>
          <p class="create-quote__subtitle">{{ subtitle }}</p>
        </div>
      </div>

      <div class="create-quote__header-actions">
        <button
          @click="goBack"
          class="px-4 py-2 rounded-full text-sm font-medium text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-2 button-pill"
        >
          <i class="pi pi-arrow-left text-xs" />
          Back
        </button>
        <button
          :disabled="!isFormValid || isLoadingQuote"
          @click="submitForm"
          class="px-6 py-2 rounded-full text-sm font-medium text-black bg-white hover:bg-white/90 transition-transform active:scale-95 disabled:opacity-50 flex items-center gap-2 button-pill"
        >
          <i class="pi pi-save text-xs" />
          {{ submitLabel }}
        </button>
      </div>
    </div>

    <div class="create-quote__layout">
      <!-- Main Content -->
      <div class="create-quote__main">
        <!-- Quote Details -->
        <div class="create-quote__section-card p-6 space-y-6">
          <div>
            <h2 class="text-white text-lg font-medium mb-1">Quote details</h2>
            <p class="text-muted text-xs mb-6">Core information used to create the quote</p>
          </div>

          <div class="create-quote__fields-grid">
            <div class="create-quote__field">
              <label class="create-quote__label">Author</label>
              <input
                v-model="form.author"
                type="text"
                class="create-quote__input"
                placeholder="Who is creating this quote?"
                disabled
              />
              <p v-if="errors.author" class="text-red-400 text-[10px]">Author is required.</p>
            </div>

            <div class="create-quote__field">
              <label class="create-quote__label">Creation date</label>
              <input v-model="form.createdAt" type="date" class="create-quote__input" />
              <p v-if="errors.createdAt" class="text-red-400 text-[10px]">
                Creation date is required.
              </p>
            </div>

            <div class="create-quote__field">
              <label class="create-quote__label">Currency</label>
              <select v-model="form.currency" class="create-quote__input">
                <option v-for="cur in currencies" :key="cur.value" :value="cur.value">
                  {{ cur.label }}
                </option>
              </select>
              <p v-if="errors.currency" class="text-red-400 text-[10px]">Currency is required.</p>
            </div>

            <div class="create-quote__field">
              <label class="create-quote__label">Approved by</label>
              <select v-model="form.approvedBy" class="create-quote__input">
                <option v-for="opt in approvedByOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
              <p v-if="errors.approvedBy" class="text-red-400 text-[10px]">Approver is required.</p>
            </div>

            <div class="create-quote__field create-quote__field--full">
              <div class="create-quote__field-header">
                <label class="create-quote__label">Client company</label>
                <button
                  v-if="clientLocked"
                  @click="cancelClientSelection"
                  class="text-primary text-[10px] hover:underline"
                >
                  Clear selection
                </button>
              </div>
              <div class="create-quote__client-picker">
                <input
                  v-model="clientInput"
                  type="text"
                  class="create-quote__input"
                  placeholder="Start typing a company name"
                  :disabled="clientLocked"
                  @input="onClientInput"
                  @focus="onClientFocus"
                  @blur="onClientBlur"
                />
                <div
                  v-if="showClientDropdown && !clientLocked"
                  class="create-quote__client-dropdown"
                >
                  <div v-if="clientLoading" class="create-quote__client-state">
                    <i class="pi pi-spin pi-spinner mr-2" />
                    Searching suggestions...
                  </div>
                  <template v-else>
                    <button
                      v-for="suggestion in clientSuggestions"
                      :key="suggestion.id"
                      @mousedown.prevent="() => selectClientSuggestion(suggestion)"
                      class="create-quote__client-option"
                    >
                      {{ suggestion.companyName }}
                    </button>
                    <div v-if="clientSuggestions.length === 0" class="create-quote__client-state">
                      No suggestions found.
                    </div>
                  </template>
                </div>
              </div>
              <p v-if="errors.companyName" class="text-red-400 text-[10px]">
                The client is required.
              </p>
            </div>
          </div>
        </div>

        <!-- Items Section -->
        <div class="create-quote__section-card p-6 space-y-6">
          <div class="create-quote__section-title-row">
            <div>
              <h2 class="text-white text-lg font-medium">Items</h2>
              <p class="text-muted text-xs">
                Organize quote items by category and keep pricing tidy
              </p>
            </div>
            <div
              class="px-3 py-1 rounded-full bg-white/10 text-muted text-xs font-medium border border-white/10"
            >
              {{ form.items.length }}
            </div>
          </div>

          <div class="create-quote__items-group">
            <div v-for="cat in getCategories" :key="cat" class="space-y-4">
              <div class="create-quote__section-title-row px-2">
                <div class="flex items-center gap-2">
                  <span class="text-white font-medium text-sm">{{ cat }}</span>
                  <span class="text-muted text-[10px]">{{
                    formatCurrency(getCategorySubtotal(cat))
                  }}</span>
                </div>
                <button
                  @click="() => addItemToCategory(cat)"
                  class="text-primary text-xs hover:underline flex items-center gap-1 button-pill"
                >
                  <i class="pi pi-plus text-[10px]" />
                  Add item
                </button>
              </div>

              <div class="create-quote__item-grid gap-4">
                <template v-for="(item, idx) in form.items" :key="idx">
                  <div
                    v-if="(item.category?.trim() || 'No category') === cat"
                    class="create-quote__item-card p-4 space-y-4"
                  >
                    <div class="create-quote__item-header">
                      <div class="flex gap-2">
                        <span class="create-quote__badge create-quote__badge--muted">
                          Item {{ form.items.indexOf(item) + 1 }}
                        </span>
                        <span
                          v-if="item.product.id"
                          class="create-quote__badge create-quote__badge--product"
                        >
                          Linked product
                        </span>
                      </div>
                      <button
                        @click="() => removeItem(idx)"
                        :disabled="form.items.length === 1"
                        class="create-quote__btn-danger"
                      >
                        <i class="pi pi-trash text-[10px]" />
                        Remove
                      </button>
                    </div>

                    <div class="create-quote__item-grid--split">
                      <div class="create-quote__field">
                        <label class="create-quote__label">Quantity</label>
                        <input
                          v-model.number="item.quantity"
                          type="number"
                          min="1"
                          class="create-quote__input"
                        />
                        <p
                          v-if="errors.itemsFields && errors.itemsFields[idx]?.quantity"
                          class="text-red-400 text-[10px]"
                        >
                          Quantity is required (&gt;0).
                        </p>
                      </div>
                      <div class="create-quote__field">
                        <label class="create-quote__label">Price</label>
                        <input
                          v-model="item.price"
                          type="number"
                          step="0.01"
                          class="create-quote__input"
                        />
                      </div>
                      <div class="create-quote__field">
                        <label class="create-quote__label">Unit</label>
                        <input
                          v-model="item.product.unit"
                          type="text"
                          class="create-quote__input"
                          placeholder="Select a product first"
                          disabled
                        />
                        <p
                          v-if="errors.itemsFields && errors.itemsFields[idx]?.unit"
                          class="text-red-400 text-[10px]"
                        >
                          Unit is required.
                        </p>
                      </div>
                    </div>

                    <div class="space-y-2">
                      <div class="create-quote__field-header">
                        <label class="create-quote__label">Description</label>
                        <button
                          @click="openProductModal(idx)"
                          class="text-primary text-[10px] hover:underline flex items-center gap-1"
                        >
                          <i class="pi pi-search text-[10px]" />
                          {{ item.product.id ? 'Change product' : 'Select product' }}
                        </button>
                      </div>
                      <textarea
                        v-model="item.product.description"
                        rows="3"
                        class="create-quote__input"
                        placeholder="Select a product from the dialog"
                        disabled
                      ></textarea>
                      <p class="text-muted text-[10px]">
                        Products can only be selected or created from the dialog.
                      </p>
                      <p
                        v-if="errors.itemsFields && errors.itemsFields[idx]?.description"
                        class="text-red-400 text-[10px]"
                      >
                        Description is required.
                      </p>
                    </div>

                    <div class="create-quote__item-grid--triple">
                      <div class="create-quote__field">
                        <label class="create-quote__label">Quantity</label>
                        <input
                          v-model.number="item.quantity"
                          type="number"
                          min="1"
                          class="create-quote__input"
                        />
                        <p
                          v-if="errors.itemsFields && errors.itemsFields[idx]?.quantity"
                          class="text-red-400 text-[10px]"
                        >
                          Quantity is required (&gt;0).
                        </p>
                      </div>
                      <div class="create-quote__field">
                        <label class="create-quote__label">Price</label>
                        <input
                          v-model="item.price"
                          type="number"
                          step="0.01"
                          class="create-quote__input"
                        />
                      </div>
                      <div class="create-quote__field">
                        <label class="create-quote__label">Unit</label>
                        <input
                          v-model="item.product.unit"
                          type="text"
                          class="create-quote__input"
                          placeholder="Select a product first"
                          disabled
                        />
                        <p
                          v-if="errors.itemsFields && errors.itemsFields[idx]?.unit"
                          class="text-red-400 text-[10px]"
                        >
                          Unit is required.
                        </p>
                      </div>
                    </div>
                  </div>
                </template>
              </div>
              <div class="py-4 flex justify-center">
                <button
                  @click="() => addItemToCategory(cat)"
                  class="px-4 py-2 rounded-full border border-white/10 text-muted text-xs hover:text-white hover:border-white/20 transition-colors flex items-center gap-2 button-pill"
                >
                  <i class="pi pi-plus text-[10px]" />
                  Add item to {{ cat }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar Summary -->
      <div class="create-quote__sidebar">
        <div class="create-quote__summary-card">
          <div>
            <h2 class="text-white text-lg font-medium mb-1">Summary</h2>
            <p class="text-muted text-xs mb-6">Quick review before saving</p>
          </div>

          <div class="create-quote__summary-total text-center py-6">
            <div class="text-muted text-xs uppercase tracking-widest mb-1">Total quote</div>
            <div class="create-quote__summary-amount">
              {{ formatCurrency(totalGeneral) }}
            </div>
          </div>

          <div class="create-quote__summary-stats">
            <div class="create-quote__summary-stat">
              <div class="text-muted text-[10px] uppercase tracking-wider mb-1">Categories</div>
              <div class="create-quote__summary-stat-value">{{ getCategories.length }}</div>
            </div>
            <div class="create-quote__summary-stat">
              <div class="text-muted text-[10px] uppercase tracking-wider mb-1">Items</div>
              <div class="create-quote__summary-stat-value">{{ form.items.length }}</div>
            </div>
          </div>

          <div class="create-quote__summary-breakdown">
            <div v-for="cat in getCategories" :key="`sum-${cat}`" class="create-quote__summary-row">
              <span class="create-quote__summary-row-label">{{ cat }}</span>
              <span class="create-quote__summary-row-value">{{
                formatCurrency(getCategorySubtotal(cat))
              }}</span>
            </div>
          </div>

          <button
            :disabled="!isFormValid || isLoadingQuote"
            @click="submitForm"
            class="w-full py-3 rounded-full text-sm font-medium text-black bg-white hover:bg-white/90 transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 button-pill"
          >
            <i class="pi pi-save text-xs" />
            {{ submitLabel }}
          </button>
        </div>
      </div>
    </div>

    <!-- Product Modal -->
    <div
      v-if="showProductModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
      @click.self="showProductModal = false"
    >
      <div
        class="create-quote__dialog-card w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative"
      >
        <div
          class="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-surface/80 backdrop-blur-md"
        >
          <h3 class="text-white text-xl font-medium">Search product</h3>
          <button
            @click="showProductModal = false"
            class="p-2 text-muted hover:text-white transition-colors"
          >
            <i class="pi pi-times" />
          </button>
        </div>

        <div class="create-quote__dialog-content p-6 space-y-8">
          <div
            class="p-3 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs text-center"
          >
            Search existing products or create a new one here. The selected product will fill the
            quote item.
          </div>

          <div class="create-quote__dialog-card p-6 space-y-6">
            <div class="flex gap-3">
              <input
                v-model="productSearchInput"
                type="text"
                class="create-quote__input flex-1"
                placeholder="Search product description"
                @keyup.enter="searchProduct()"
              />
              <button
                @click="searchProduct()"
                :disabled="productSearchLoading"
                class="px-4 py-2 rounded-lg bg-white text-black text-sm font-medium disabled:opacity-50 flex items-center gap-2 button-pill"
              >
                <i class="pi pi-search text-xs" />
                Search
              </button>
            </div>

            <div class="create-quote__dialog-results">
              <div v-if="productSearchLoading" class="p-8 text-center text-muted text-sm">
                <i class="pi pi-spin pi-spinner mr-2" />
                Loading products...
              </div>
              <template v-else>
                <button
                  v-for="product in productSearchResults"
                  :key="product.id"
                  @click="selectProductSuggestionInModal(product)"
                  class="create-quote__product-option"
                >
                  <span class="text-sm text-white group-hover:text-primary transition-colors">{{
                    product.description
                  }}</span>
                  <span class="create-quote__product-option-unit">{{ product.unit }}</span>
                </button>
                <div
                  v-if="productSearchResults.length === 0"
                  class="p-8 text-center text-muted text-sm"
                >
                  No products found for this search.
                </div>
              </template>
            </div>

            <div
              class="create-quote__dialog-pagination flex items-center justify-center gap-2 py-4"
            >
              <button
                @click="onProductModalPageChange({ page: productSearchPage - 2 })"
                :disabled="productSearchPage <= 1"
                class="p-1 text-muted hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i class="pi pi-chevron-left" />
              </button>
              <span class="text-muted text-[10px]">
                Page {{ productSearchPage }} of
                {{ Math.max(1, Math.ceil(productSearchTotal / 10)) }}
              </span>
              <button
                @click="onProductModalPageChange({ page: productSearchPage })"
                :disabled="productSearchPage >= Math.max(1, Math.ceil(productSearchTotal / 10))"
                class="p-1 text-muted hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i class="pi pi-chevron-right" />
              </button>
            </div>
          </div>

          <div class="pt-6 border-t border-white/10">
            <div class="mb-6">
              <label class="text-white text-sm font-medium block mb-1"
                >Create product if it does not exist</label
              >
              <p class="text-muted text-xs">
                The new product will be created and selected for this quote item immediately.
              </p>
            </div>

            <div class="create-quote__fields-grid gap-4 mb-6">
              <div class="create-quote__field">
                <label class="create-quote__label">Description</label>
                <input
                  v-model="createProductForm.description"
                  type="text"
                  class="create-quote__input"
                  placeholder="New product description"
                />
              </div>
              <div class="create-quote__field">
                <label class="create-quote__label">Unit</label>
                <input
                  v-model="createProductForm.unit"
                  type="text"
                  class="create-quote__input"
                  placeholder="Unit"
                />
              </div>
            </div>

            <p v-if="createProductError" class="text-red-400 text-xs text-center mb-6">
              {{ createProductError }}
            </p>

            <button
              @click="createProductFromModal"
              :disabled="createProductLoading"
              class="w-full py-3 rounded-full bg-white text-black font-medium hover:bg-white/90 transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 button-pill"
            >
              <i class="pi pi-plus text-xs" />
              Create and select product
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
