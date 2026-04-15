<script setup lang="ts">
import type { CreateProductInput } from '@repo/contract'

defineProps<{
  show: boolean
  productSearchInput: string
  productSearchResults: any[]
  productSearchLoading: boolean
  productSearchPage: number
  productSearchTotal: number
  createProductForm: CreateProductInput
  createProductLoading: boolean
  createProductError: string | null
}>()

defineEmits<{
  (e: 'close'): void
  (e: 'update:productSearchInput', value: string): void
  (e: 'search'): void
  (e: 'select-product', product: any): void
  (e: 'page-change', event: { page: number }): void
  (e: 'create-product'): void
}>()
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
    @click.self="$emit('close')"
  >
    <div
      class="create-quote__dialog-card w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative"
    >
      <div
        class="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-surface/80 backdrop-blur-md"
      >
        <h3 class="text-white text-xl font-medium">Search product</h3>
        <button @click="$emit('close')" class="p-2 text-muted hover:text-white transition-colors">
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
              :value="productSearchInput"
              @input="$emit('update:productSearchInput', ($event.target as HTMLInputElement).value)"
              type="text"
              class="create-quote__input flex-1"
              placeholder="Search product description"
              @keyup.enter="$emit('search')"
            />
            <button
              @click="$emit('search')"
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
                @click="$emit('select-product', product)"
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

          <div class="create-quote__dialog-pagination flex items-center justify-center gap-2 py-4">
            <button
              @click="$emit('page-change', { page: productSearchPage - 1 })"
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
              @click="$emit('page-change', { page: productSearchPage + 1 })"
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
                @update:v-model="createProductForm.description"
                type="text"
                class="create-quote__input"
                placeholder="New product description"
              />
            </div>
            <div class="create-quote__field">
              <label class="create-quote__label">Unit</label>
              <input
                @update:v-model="createProductForm.unit"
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
            @click="$emit('create-product')"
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
</template>
