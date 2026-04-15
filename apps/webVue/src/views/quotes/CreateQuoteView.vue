<script setup lang="ts">
import './CreateQuoteView.css'

import { useCreateQuote } from './composables/useCreateQuotes'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CreateQuoteHeader from './components/CreateQuoteHeader/CreateQuoteHeader.vue'
import CreateQuoteDetails from './components/CreateQuoteDetails/CreateQuoteDetails.vue'
import CreateQuoteItems from './components/CreateQuoteItems/CreateQuoteItems.vue'
import CreateQuoteSummary from './components/CreateQuoteSummary/CreateQuoteSummary.vue'
import CreateQuoteProductModal from './components/CreateQuoteProductModal/CreateQuoteProductModal.vue'

const route = useRoute()
const quoteId = typeof route.params.id === 'string' ? route.params.id : undefined

const {
  form,
  currencies,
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
  calendarInput,
  onCalendarInput,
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
  updateForm,
  categoryInputs,
  onCategoryInput,
  onCategoryBlur,
  updateCategory,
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
    <CreateQuoteHeader
      :title="title"
      :title-tag="titleTag"
      :subtitle="subtitle"
      :submit-label="submitLabel"
      :item-count="form.items.length"
      :is-form-valid="isFormValid"
      :is-loading-quote="isLoadingQuote"
      @go-back="goBack"
      @submit="submitForm"
    />

    <div class="create-quote__layout">
      <!-- Main Content -->
      <div class="create-quote__main">
        <CreateQuoteDetails
          :form="form"
          :currencies="currencies"
          :client-input="clientInput"
          :client-suggestions="clientSuggestions"
          :show-client-dropdown="showClientDropdown"
          :client-loading="clientLoading"
          :client-locked="clientLocked"
          :calendar-input="calendarInput"
          :errors="errors"
          @client-input="onClientInput"
          @client-focus="onClientFocus"
          @client-blur="onClientBlur"
          @select-client="selectClientSuggestion"
          @cancel-client="cancelClientSelection"
          @calendar-input="onCalendarInput"
          @update-form="updateForm"
        />

        <CreateQuoteItems
          :form="form"
          :categories="getCategories"
          :item-count="form.items.length"
          :errors="errors"
          :format-currency="formatCurrency"
          :get-category-subtotal="getCategorySubtotal"
          :category-inputs="categoryInputs"
          @add-item="addItemToCategory"
          @remove-item="removeItem"
          @open-product-modal="openProductModal"
          @category-input="onCategoryInput"
          @category-blur="onCategoryBlur"
          @update-category="updateCategory"
        />
      </div>

      <!-- Sidebar Summary -->
      <CreateQuoteSummary
        :total-general="totalGeneral"
        :category-count="getCategories.length"
        :item-count="form.items.length"
        :categories="getCategories"
        :format-currency="formatCurrency"
        :get-category-subtotal="getCategorySubtotal"
        :submit-label="submitLabel"
        :is-form-valid="isFormValid"
        :is-loading-quote="isLoadingQuote"
        @submit="submitForm"
      />
    </div>

    <!-- Product Modal -->
    <CreateQuoteProductModal
      :show="showProductModal"
      :product-search-input="productSearchInput"
      :product-search-results="productSearchResults"
      :product-search-loading="productSearchLoading"
      :product-search-page="productSearchPage"
      :product-search-total="productSearchTotal"
      :create-product-form="createProductForm"
      :create-product-loading="createProductLoading"
      :create-product-error="createProductError"
      @close="showProductModal = false"
      @search="searchProduct"
      @select-product="selectProductSuggestionInModal"
      @page-change="onProductModalPageChange"
      @create-product="createProductFromModal"
    />
  </div>
</template>
