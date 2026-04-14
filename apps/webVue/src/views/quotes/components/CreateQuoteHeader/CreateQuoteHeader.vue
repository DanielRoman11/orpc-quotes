<script setup lang="ts">
defineProps<{
  title: string
  titleTag: string
  subtitle: string
  submitLabel: string
  itemCount: number
  isFormValid: boolean
  isLoadingQuote: boolean
}>()

defineEmits<{
  (e: 'go-back'): void
  (e: 'submit'): void
}>()
</script>

<template>
  <div class="create-quote__header-card create-quote__header">
    <div class="flex flex-col gap-2">
      <div class="create-quote__tags">
        <span class="create-quote__badge create-quote__badge--primary">
          {{ titleTag }}
        </span>
        <span class="create-quote__badge create-quote__badge--muted"> {{ itemCount }} items </span>
      </div>
      <div>
        <h1 class="create-quote__title">{{ title }}</h1>
        <p class="create-quote__subtitle">{{ subtitle }}</p>
      </div>
    </div>

    <div class="create-quote__header-actions">
      <button
        @click="$emit('go-back')"
        class="px-4 py-2 rounded-full text-sm font-medium text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-2 button-pill"
      >
        <i class="pi pi-arrow-left text-xs" />
        Back
      </button>
      <button
        :disabled="!isFormValid || isLoadingQuote"
        @click="$emit('submit')"
        class="px-6 py-2 rounded-full text-sm font-medium text-black bg-white hover:bg-white/90 transition-transform active:scale-95 disabled:opacity-50 flex items-center gap-2 button-pill"
      >
        <i class="pi pi-save text-xs" />
        {{ submitLabel }}
      </button>
    </div>
  </div>
</template>
