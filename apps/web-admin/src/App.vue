<script setup lang="ts">
import "vue-sonner/style.css";
import { Toaster } from "@/components/ui/sonner";
import { computed } from "vue";
import { useRoute } from "vue-router";
import "./App.css";

const route = useRoute();
const showShell = computed(() => route.meta.shell !== false);
</script>

<template>
  <div
    v-if="showShell"
    class="flex h-screen w-full bg-background text-foreground overflow-hidden"
  >
    <main class="flex-1 overflow-y-auto relative">
      <div class="container mx-auto px-4 py-8">
        <router-view />
      </div>
    </main>
    <Toaster />
  </div>
  <div v-else class="min-h-screen bg-background text-foreground">
    <router-view />
  </div>
</template>
