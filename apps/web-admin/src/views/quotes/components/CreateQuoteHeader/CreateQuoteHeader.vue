<script setup lang="ts">
import { ArrowLeft } from "lucide-vue-next";
import { Button } from "@/components/ui/button";
defineProps<{
  title: string;
  titleTag: string;
  subtitle: string;
  submitLabel: string;
  itemCount: number;
}>();

defineEmits<{
  (e: "go-back"): void;
}>();
</script>

<template>
  <div class="create-quote__header-card create-quote__header">
    <div class="flex flex-col gap-2">
      <div class="create-quote__tags">
        <span class="create-quote__badge create-quote__badge--primary">
          {{ titleTag }}
        </span>
        <span class="create-quote__badge create-quote__badge--muted">
          {{ itemCount }} items
        </span>
      </div>
      <div>
        <h1 class="create-quote__title">{{ title }}</h1>
        <p class="create-quote__subtitle">{{ subtitle }}</p>
      </div>
    </div>

    <div class="create-quote__header-actions">
      <Button
        @click="$emit('go-back')"
        class="px-4 py-2 rounded-full text-sm font-medium bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-2 button-pill"
      >
        <ArrowLeft class="text-xs" />
        Back
      </Button>
    </div>
  </div>
</template>
