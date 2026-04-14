<script setup lang="ts">
defineProps<{
  form: any
  categories: string[]
  itemCount: number
  errors: any
  formatCurrency: (val: number) => string
  getCategorySubtotal: (cat: string) => number
}>()

defineEmits<{
  (e: 'add-item', category: string): void
  (e: 'remove-item', index: number): void
  (e: 'open-product-modal', index: number): void
}>()
</script>

<template>
  <div class="create-quote__section-card p-6 space-y-6">
    <div class="create-quote__section-title-row">
      <div>
        <h2 class="text-white text-lg font-medium">Items</h2>
        <p class="text-muted text-xs">Organize quote items by category and keep pricing tidy</p>
      </div>
      <div
        class="px-3 py-1 rounded-full bg-white/10 text-muted text-xs font-medium border border-white/10"
      >
        {{ itemCount }}
      </div>
    </div>

    <div class="create-quote__items-group">
      <div v-for="cat in categories" :key="cat" class="space-y-4">
        <div class="create-quote__section-title-row px-2">
          <div class="flex items-center gap-2">
            <span class="text-white font-medium text-sm">{{ cat }}</span>
            <span class="text-muted text-[10px]">{{
              formatCurrency(getCategorySubtotal(cat))
            }}</span>
          </div>
          <button
            @click="$emit('add-item', cat)"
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
                  @click="$emit('remove-item', idx)"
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
                    @click="$emit('open-product-modal', idx)"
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
            </div>
          </template>
        </div>
        <div class="py-4 flex justify-center">
          <button
            @click="$emit('add-item', cat)"
            class="px-4 py-2 rounded-full border border-white/10 text-muted text-xs hover:text-white hover:border-white/20 transition-colors flex items-center gap-2 button-pill"
          >
            <i class="pi pi-plus text-[10px]" />
            Add item to {{ cat }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
