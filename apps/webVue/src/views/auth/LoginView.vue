<script setup lang="ts">
import './LoginView.css'

import { useAuth } from '@/stores/auth'
import Button from 'primevue/button'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()
const { isInitializing, startGoogleLogin, grantAppAccess } = useAuth()
const errorMessage = ref('')

const redirectPath = computed(() => {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/'
})

async function login() {
  errorMessage.value = ''

  try {
    await startGoogleLogin(redirectPath.value)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'No fue posible iniciar sesión.'
  }
}

async function accessApp() {
  errorMessage.value = ''
  grantAppAccess()
  await router.push(redirectPath.value)
}
</script>

<template>
  <section class="login-view">
    <div class="login-view__card">
      <div class="login-view__brand">
        <div class="login-view__logo">
          <i class="pi pi-briefcase" />
        </div>
        <div>
          <p class="login-view__title">Hidroconsulting Quotes</p>
          <p class="login-view__subtitle">Acceso restringido a cuentas corporativas de Google.</p>
        </div>
      </div>

      <div class="login-view__panel">
        Inicia sesión con tu cuenta <code>@hidroconsulting.com</code> para entrar al sistema de
        cotizaciones.
      </div>

      <div v-if="errorMessage" class="login-view__error">
        {{ errorMessage }}
      </div>

      <Button
        label="Continuar con Google"
        icon="pi pi-google"
        class="login-view__button"
        :loading="isInitializing"
        @click="login"
      />
    </div>
  </section>
</template>
