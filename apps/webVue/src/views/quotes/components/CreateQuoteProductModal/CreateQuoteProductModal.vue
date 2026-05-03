<script setup lang="ts">
import "./CreateQuoteProductModal.css";
import { computed } from "vue";
import type { CreateProductInput, Product } from "@repo/contract";

const props = defineProps<{
  show: boolean;
  productSearchInput: string;
  productSearchResults: Product[];
  productSearchLoading: boolean;
  productSearchPage: number;
  productSearchTotal: number;
  createProductForm: CreateProductInput;
  createProductLoading: boolean;
  createProductError: string | null;
  formatCurrency: (val: number) => string;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "update:productSearchInput", value: string): void;
  (e: "search"): void;
  (e: "select-product", product: Product): void;
  (e: "page-change", event: { page: number }): void;
  (e: "create-product"): void;
}>();

const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.productSearchTotal / 10)),
);
</script>

<template>
  <div v-if="show" class="create-quote-product-modal">
    <div
      class="create-quote-product-modal__backdrop"
      @click.self="$emit('close')"
    />

    <div class="create-quote-product-modal__card">
      <div class="create-quote-product-modal__header">
        <h3 class="create-quote-product-modal__title">Search product</h3>
        <button
          @click="$emit('close')"
          class="create-quote-product-modal__close"
        >
          <i class="pi pi-times" />
        </button>
      </div>

      <div class="create-quote-product-modal__content">
        <div
          class="p-3 rounded-lg bg-primary/10 text-primary text-xs text-center"
        >
          Search existing products or create a new one here. The selected
          product will fill the quote item.
        </div>

        <div class="create-quote-product-modal__search-section">
          <div class="create-quote-product-modal__search-row">
            <input
              :value="productSearchInput"
              @input="
                $emit(
                  'update:productSearchInput',
                  ($event.target as HTMLInputElement).value,
                )
              "
              type="text"
              class="create-quote-product-modal__search-input"
              placeholder="Search product description..."
              @keyup.enter="$emit('search')"
            />
            <button
              @click="$emit('search')"
              :disabled="productSearchLoading"
              class="create-quote-product-modal__search-btn"
            >
              <i class="pi pi-search text-xs" />
              Search
            </button>
          </div>

          <div class="create-quote-product-modal__results">
            <div
              v-if="productSearchLoading"
              class="create-quote-product-modal__empty"
            >
              <i class="pi pi-spin pi-spinner mr-2" />
              Loading products...
            </div>
            <template v-else>
              <button
                v-for="product in productSearchResults"
                :key="product.id"
                @click="$emit('select-product', product)"
                class="create-quote-product-modal__result"
              >
                <div class="create-quote-product-modal__result-info">
                  <span class="create-quote-product-modal__result-desc">
                    {{ product.description }}
                  </span>
                  <div class="create-quote-product-modal__result-meta">
                    <span class="create-quote-product-modal__result-unit">
                      {{ product.unit }}
                    </span>
                    <span
                      v-if="product.price != null"
                      class="create-quote-product-modal__result-price"
                    >
                      {{ formatCurrency(product.price) }}
                    </span>
                  </div>
                </div>
              </button>
              <div
                v-if="productSearchResults.length === 0"
                class="create-quote-product-modal__empty"
              >
                No products found for this search.
              </div>
            </template>
          </div>

          <div class="create-quote-product-modal__pagination">
            <button
              @click="$emit('page-change', { page: productSearchPage - 1 })"
              :disabled="productSearchPage <= 1"
              class="create-quote-product-modal__pagination-btn"
            >
              <i class="pi pi-chevron-left" />
            </button>
            <span class="create-quote-product-modal__pagination-info">
              Page {{ productSearchPage }} of {{ totalPages }}
            </span>
            <button
              @click="$emit('page-change', { page: productSearchPage + 1 })"
              :disabled="productSearchPage >= totalPages"
              class="create-quote-product-modal__pagination-btn"
            >
              <i class="pi pi-chevron-right" />
            </button>
          </div>
        </div>

        <div class="create-quote-product-modal__create-section">
          <div class="create-quote-product-modal__create-header">
            <label class="create-quote-product-modal__create-title">
              Create product if it does not exist
            </label>
            <p class="create-quote-product-modal__create-desc">
              The new product will be created and selected for this quote item
              immediately.
            </p>
          </div>

          <div class="create-quote-product-modal__create-fields">
            <div class="create-quote-product-modal__field">
              <label class="create-quote-product-modal__field-label">
                Description
              </label>
              <input
                v-model="createProductForm.description"
                type="text"
                class="create-quote-product-modal__field-input"
                placeholder="New product description"
              />
            </div>
            <div class="create-quote-product-modal__field">
              <label class="create-quote-product-modal__field-label"
                >Unit</label
              >
              <input
                v-model="createProductForm.unit"
                type="text"
                class="create-quote-product-modal__field-input"
                placeholder="Unit"
              />
            </div>
          </div>

          <p
            v-if="createProductError"
            class="create-quote-product-modal__error"
          >
            {{ createProductError }}
          </p>

          <button
            @click="$emit('create-product')"
            :disabled="createProductLoading"
            class="create-quote-product-modal__create-btn"
          >
            <i class="pi pi-plus text-xs" />
            Create and select product
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
