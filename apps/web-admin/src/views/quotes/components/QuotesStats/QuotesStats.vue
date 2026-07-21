<script setup lang="ts">
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  quotesCount: number;
  totalRecords: number;
  approvedCount: number;
  visibleItemsCount: number;
  totalRevenue: string;
}

defineProps<Props>();
</script>

<template>
  <div class="quotes-view__stats-grid">
    <Card class="quotes-view__stat-card">
      <CardContent class="p-0 flex flex-col gap-1">
        <div class="quotes-view__stat-label">Visible quotes</div>
        <div class="quotes-view__stat-value">{{ quotesCount }}</div>
        <div class="quotes-view__stat-meta">
          {{ totalRecords }} total records
        </div>
      </CardContent>
    </Card>
    <Card class="quotes-view__stat-card">
      <CardContent class="p-0 flex flex-col gap-1">
        <div class="quotes-view__stat-label">Approved now</div>
        <div class="quotes-view__stat-value">{{ approvedCount }}</div>
        <div class="quotes-view__stat-meta">Current page snapshot</div>
      </CardContent>
    </Card>
    <Card class="quotes-view__stat-card">
      <CardContent class="p-0 flex flex-col gap-1">
        <div class="quotes-view__stat-label">Items in view</div>
        <div class="quotes-view__stat-value">{{ visibleItemsCount }}</div>
        <div class="quotes-view__stat-meta">Across loaded quotes</div>
      </CardContent>
    </Card>
    <Card class="quotes-view__stat-card">
      <CardContent class="p-0 flex flex-col gap-1">
        <div class="quotes-view__stat-label">Revenue in view</div>
        <div class="quotes-view__stat-value">
          {{ totalRevenue }}
        </div>
        <div class="quotes-view__stat-meta">Raw total for loaded page</div>
      </CardContent>
    </Card>
  </div>
</template>
