<script setup lang="ts">
import { useAuth } from "@/stores/auth";
import { computed, ref } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const { isInitializing, startGoogleLogin } = useAuth();
const errorMessage = ref("");

const redirectPath = computed(() => {
  const redirect = route.query.redirect;
  return typeof redirect === "string" && redirect.startsWith("/")
    ? redirect
    : "/";
});

async function login() {
  errorMessage.value = "";

  try {
    await startGoogleLogin(redirectPath.value);
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "No fue posible iniciar sesión.";
  }
}
</script>

<template>
  <div class="min-h-screen bg-background flex items-center justify-center p-6">
    <div
      class="w-full max-w-md p-8 rounded-2xl bg-surface border border-white/10 blue-ring shadow-2xl"
    >
      <div class="flex flex-col items-center text-center mb-10">
        <div
          class="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6"
        >
          <i class="pi pi-briefcase text-3xl" />
        </div>
        <h1 class="text-white text-3xl font-medium mb-2">
          Hidroconsulting Quotes
        </h1>
        <p class="text-muted text-sm">
          Acceso restringido a cuentas corporativas de Google.
        </p>
      </div>

      <div
        class="p-4 rounded-xl bg-white/5 border border-white/10 text-muted text-sm text-center mb-8 leading-relaxed"
      >
        Inicia sesión con tu cuenta
        <code class="text-white font-mono">@hidroconsulting.com</code> para
        entrar al sistema de cotizaciones.
      </div>

      <div
        v-if="errorMessage"
        class="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center mb-6"
      >
        {{ errorMessage }}
      </div>

      <button
        @click="login"
        :disabled="isInitializing"
        class="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-full bg-white text-black font-medium transition-transform active:scale-95 hover:bg-white/90 disabled:opacity-50"
      >
        <i v-if="!isInitializing" class="pi pi-google" />
        <span
          v-else
          class="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent"
        />
        {{ isInitializing ? "Autenticando..." : "Continuar con Google" }}
      </button>
    </div>
  </div>
</template>
