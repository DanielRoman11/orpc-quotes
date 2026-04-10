<script setup>
import "./AppTopbar.css";

import { useAuth } from "@/stores/auth";
import { useLayout } from "@/stores/layout";
import Configurator from "./Configurator.vue";

const { isDarkMode, toggleDarkMode } = useLayout();
const { user } = useAuth();
</script>

<template>
  <div class="app-topbar">
    <div class="app-topbar__content">
      <span class="app-topbar__eyebrow">Resumen</span>
      <h1 class="app-topbar__title">
        Bienvenido
        <span class="app-topbar__title-highlight">{{ user?.name }}</span>
      </h1>
    </div>

    <div class="app-topbar__actions">
      <div class="app-topbar__profile" v-if="user">
        <img
          v-if="user.picture"
          :src="user.picture"
          :alt="user.name"
          class="app-topbar__avatar"
        />
        <div v-else class="app-topbar__avatar app-topbar__avatar--fallback">
          <i class="pi pi-user" />
        </div>
        <div class="app-topbar__profile-copy">
          <span class="app-topbar__profile-name">{{ user.name }}</span>
          <span class="app-topbar__profile-email">{{ user.email }}</span>
        </div>
      </div>

      <button
        type="button"
        class="app-topbar__theme-toggle"
        @click="toggleDarkMode"
      >
        <i
          :class="[
            'pi',
            'app-topbar__theme-icon',
            { 'pi-moon': isDarkMode, 'pi-sun': !isDarkMode },
          ]"
        />
      </button>

      <div class="app-topbar__configurator">
        <Button
          v-styleclass="{
            selector: '@next',
            enterFromClass: 'hidden',
            enterActiveClass: 'animate-scalein',
            leaveToClass: 'hidden',
            leaveActiveClass: 'animate-fadeout',
            hideOnOutsideClick: true,
          }"
          icon="pi pi-cog"
          text
          rounded
          class="app-topbar__settings-button"
          aria-label="Configuración"
        />
        <Configurator />
      </div>
    </div>
  </div>
</template>
