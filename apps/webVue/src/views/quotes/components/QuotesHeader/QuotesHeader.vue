<script setup lang="ts">
import { Input } from "@/components/ui/input";
import { Search } from "lucide-vue-next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props {
  search: string;
  statusFilter: string;
  priorityFilter: string;
  statusOptions: { label: string; value: string }[];
  priorityOptions: { label: string; value: string }[];
}

const props = defineProps<Props>();
const emit = defineEmits([
  "update:search",
  "update:statusFilter",
  "update:priorityFilter",
]);
</script>

<template>
  <header class="quotes-view__header">
    <div class="quotes-view__header-content">
      <p class="quotes-view__eyebrow">Quotes Workspace</p>
      <h1 class="quotes-view__title">
        Track quotes with a cleaner dashboard rhythm
      </h1>
      <p class="quotes-view__subtitle">
        Browse quotes, review approvals, and inspect line items from one
        streamlined surface.
      </p>
    </div>

    <div class="quotes-view__search-wrap">
      <Select
        :model-value="statusFilter"
        @update:model-value="(v) => emit('update:statusFilter', v)"
      >
        <SelectTrigger class="w-[140px] bg-surface border-white/10 text-white">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent class="bg-surface border-white/10 text-white">
          <SelectItem
            v-for="opt in statusOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <Select
        :model-value="priorityFilter"
        @update:model-value="(v) => emit('update:priorityFilter', v)"
      >
        <SelectTrigger class="w-[140px] bg-surface border-white/10 text-white">
          <SelectValue placeholder="Prioridad" />
        </SelectTrigger>
        <SelectContent class="bg-surface border-white/10 text-white">
          <SelectItem
            v-for="opt in priorityOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <div class="relative flex-1">
        <Input
          :model-value="search"
          @update:model-value="(v) => emit('update:search', v)"
          type="text"
          placeholder="Search quote, client, or product"
          class="quotes-view__search-input"
        />
        <Search class="quotes-view__search-icon" />
      </div>
    </div>
  </header>
</template>
