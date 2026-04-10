<script setup lang="ts">
import "./Card.css";

defineProps<{
  title: string;
  description: string;
}>();
</script>

<template>
  <div class="common-card-shell">
    <div class="common-card">
      <div class="common-card__header">
        <div class="common-card__copy">
          <div class="common-card__title">
            {{ title }}
          </div>
          <div class="common-card__description">
            {{ description }}
          </div>
        </div>
      </div>
      <div class="common-card__content">
        <slot />
      </div>
    </div>
  </div>
</template>
