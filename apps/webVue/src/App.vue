<script setup lang="ts">
import './App.css'

import AppFooter from '@/layouts/AppFooter.vue'
import PrincipalAside from '@/layouts/PrincipalAside.vue'
import { Toaster } from '@/components/ui/sonner'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const showShell = computed(() => route.meta.shell !== false)
</script>

<template>
  <div v-if="showShell" class="flex h-screen w-full bg-background text-foreground overflow-hidden">
    <PrincipalAside />
    <main class="flex-1 overflow-y-auto relative">
      <div class="container mx-auto px-4 py-8">
        <router-view />
      </div>
      <AppFooter />
    </main>
    <Toaster />
  </div>
  <div v-else class="min-h-screen bg-background text-foreground">
    <router-view />
  </div>
</template>
