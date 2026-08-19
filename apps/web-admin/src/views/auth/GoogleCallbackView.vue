<script setup lang="ts">
import "./GoogleCallbackView.css";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/stores/auth";
import { X } from "lucide-vue-next";
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const { completeGoogleLogin } = useAuth();
const message = ref("Validando tu cuenta de Google...");
const isError = ref(false);

function goToLogin() {
  void router.replace("/login");
}

onMounted(async () => {
  const error = typeof route.query.error === "string" ? route.query.error : "";
  const code = typeof route.query.code === "string" ? route.query.code : "";
  const state =
    typeof route.query.state === "string" && route.query.state.startsWith("/")
      ? route.query.state
      : "/";

  if (error) {
    isError.value = true;
    message.value = "Google canceló o rechazó el acceso.";
    return;
  }

  if (!code) {
    isError.value = true;
    message.value = "No se recibió el código de autorización de Google.";
    return;
  }

  try {
    await completeGoogleLogin(code);
    await router.replace(state);
  } catch (authError) {
    isError.value = true;
    message.value =
      authError instanceof Error
        ? authError.message
        : "No fue posible completar el inicio de sesión.";
  }
});
</script>

<template>
  <section class="google-callback-view">
    <div class="google-callback-view__card">
      <div
        :class="[
          'google-callback-view__icon',
          isError
            ? 'google-callback-view__icon--error'
            : 'google-callback-view__icon--loading',
        ]"
      >
        <X v-if="isError" class="google-callback-view__icon-symbol" />
        <Skeleton v-else class="google-callback-view__icon-skeleton" />
      </div>
      <h1 class="google-callback-view__title">
        {{ isError ? "No fue posible iniciar sesión" : "Iniciando sesión" }}
      </h1>
      <p class="google-callback-view__message">
        {{ message }}
      </p>
      <Button v-if="isError" @click="goToLogin">Volver al login</Button>
    </div>
  </section>
</template>
