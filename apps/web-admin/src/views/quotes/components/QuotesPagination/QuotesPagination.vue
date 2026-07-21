<script setup lang="ts">
import { Button } from "@/components/ui/button";

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (delta: number) => void;
}

defineProps<Props>();
</script>

<template>
  <footer class="quotes-view__footer">
    <div class="quotes-view__pagination-info">
      Page {{ page }} of {{ totalPages }}
    </div>
    <div class="quotes-view__pagination-controls">
      <Button
        variant="outline"
        @click="onPageChange(-1)"
        :disabled="page === 1"
        class="quotes-view__btn-page"
      >
        Previous
      </Button>
      <Button
        variant="outline"
        @click="onPageChange(1)"
        :disabled="page >= totalPages"
        class="quotes-view__btn-page"
      >
        Next
      </Button>
    </div>
  </footer>
</template>
