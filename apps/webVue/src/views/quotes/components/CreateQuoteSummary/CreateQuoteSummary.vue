<script setup lang="ts">
defineProps<{
  totalGeneral: number;
  categoryCount: number;
  itemCount: number;
  categories: string[];
  formatCurrency: (val: number) => string;
  getCategorySubtotal: (cat: string) => number;
  submitLabel: string;
  isFormValid: boolean;
  isLoadingQuote: boolean;
}>();

defineEmits<{
  (e: "submit"): void;
}>();
</script>

<template>
  <div class="create-quote__sidebar">
    <div class="create-quote__summary-card">
      <div>
        <h2 class="text-white text-lg font-medium mb-1">Summary</h2>
        <p class="text-muted text-xs mb-6">Quick review before saving</p>
      </div>

      <div class="create-quote__summary-total text-center py-6">
        <div class="text-muted text-xs uppercase tracking-widest mb-1">
          Total quote
        </div>
        <div class="create-quote__summary-amount">
          {{ formatCurrency(totalGeneral) }}
        </div>
      </div>

      <div class="create-quote__summary-stats">
        <div class="create-quote__summary-stat">
          <div class="text-muted text-[10px] uppercase tracking-wider mb-1">
            Categories
          </div>
          <div class="create-quote__summary-stat-value">
            {{ categoryCount }}
          </div>
        </div>
        <div class="create-quote__summary-stat">
          <div class="text-muted text-[10px] uppercase tracking-wider mb-1">
            Items
          </div>
          <div class="create-quote__summary-stat-value">{{ itemCount }}</div>
        </div>
      </div>

      <div class="create-quote__summary-breakdown">
        <div
          v-for="cat in categories"
          :key="`sum-${cat}`"
          class="create-quote__summary-row"
        >
          <span class="create-quote__summary-row-label">{{ cat }}</span>
          <span class="create-quote__summary-row-value">{{
            formatCurrency(getCategorySubtotal(cat))
          }}</span>
        </div>
      </div>

      <button
        :disabled="!isFormValid || isLoadingQuote"
        @click="$emit('submit')"
        class="w-full py-3 rounded-full text-sm font-medium text-black bg-white hover:bg-white/90 transition-transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 button-pill"
      >
        <i class="pi pi-save text-xs" />
        {{ submitLabel }}
      </button>
    </div>
  </div>
</template>
