<script setup lang="ts">
import "./App.css";

import AppFooter from "@/layouts/AppFooter.vue";
import PrincipalAside from "@/layouts/PrincipalAside.vue";
import { ScrollPanel, Toast } from "primevue";
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const showShell = computed(() => route.meta.shell !== false);
</script>

<template>
  <section v-if="showShell" class="primary-section">
    <PrincipalAside />
    <ScrollPanel class="scroll-panel">
      <div class="container-div">
        <router-view />
      </div>
      <AppFooter />
    </ScrollPanel>
  </section>
  <router-view v-else />
  <Toast position="top-right" />
</template>
