<script setup lang="ts">
import Button from "primevue/button";
import Menu from "primevue/menu";
import Configurator from "./Configurator.vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/stores/auth";
import { useLayout } from "@/stores/layout";
import { ref } from "vue";
import "./PrincipalAside.css";

const menuItems = [
  { icon: "pi pi-home", title: "Home", path: "/" },
  { icon: "pi pi-book", title: "Quotes", path: "/quotes" },
];

const quickActions = [
  { icon: "pi pi-plus-circle", title: "Quick Quote", path: "/quotes/create" },
];

const router = useRouter();
const { logout, user } = useAuth();
const { isDarkMode, toggleDarkMode } = useLayout();

const showSettings = ref(false);
const userMenu = ref();

const userMenuItems = ref([
  {
    items: [
      {
        label: "Theme",
        icon: isDarkMode ? "pi pi-sun" : "pi pi-moon",
        command: () => toggleDarkMode(),
      },
      { separator: true },
      {
        label: "Logout",
        icon: "pi pi-sign-out",
        command: () => onLogout(),
      },
    ],
  },
]);

function toggleUserMenu(event: Event) {
  userMenu.value.toggle(event);
}

async function onLogout() {
  logout();
  await router.push("/login");
}
</script>

<template>
  <aside class="principal-aside-container">
    <div class="principal-aside__panel">
      <div class="principal-aside__brand-block">
        <img
          src="https://hidroconsulting.com.co/svg/HidroLogoNoTxt.svg"
          alt="Hidroconsulting"
          class="principal-aside__logo"
        />
        <span class="principal-aside__brand-name">Hidroconsulting</span>
      </div>

      <nav>
        <router-link
          v-for="item in quickActions"
          :key="item.icon"
          :to="item.path"
          class="router-link-icons"
        >
          <div class="quick-actions__button-container">
            <i :class="['custom-icon', item.icon]" />
            <span class="principal-aside__nav-label">{{ item.title }}</span>
          </div>
        </router-link>
      </nav>

      <div class="principal-aside__section-title">Navegación</div>

      <nav class="principal-aside-content">
        <router-link
          v-for="item in menuItems"
          :key="item.icon"
          :to="item.path"
          class="router-link-icons"
        >
          <div class="button-container">
            <i :class="['custom-icon', item.icon]" />
            <span class="principal-aside__nav-label">{{ item.title }}</span>
          </div>
        </router-link>
      </nav>

      <div style="margin-top: auto"></div>

      <div class="principal-aside__user-section">
        <div v-if="showSettings" class="principal-aside__settings-panel">
          <div class="principal-aside__theme-toggle-row">
            <span class="principal-aside__theme-label">Theme</span>
            <Button
              :icon="isDarkMode ? 'pi pi-moon' : 'pi pi-sun'"
              text
              rounded
              class="principal-aside__theme-toggle"
              @click="toggleDarkMode"
            />
          </div>
          <Configurator />
        </div>

        <Button
          type="button"
          class="principal-aside__user-button"
          @click="toggleUserMenu"
        >
          <img
            v-if="user?.picture"
            :src="user.picture"
            :alt="user.name"
            class="principal-aside__avatar"
          />
          <div
            v-else
            class="principal-aside__avatar principal-aside__avatar--fallback"
          >
            <i class="pi pi-user" />
          </div>

          <div class="principal-aside__user-info">
            <span class="principal-aside__user-name">{{ user?.name }}</span>
            <span class="principal-aside__user-email">{{ user?.email }}</span>
          </div>

          <div class="principal-aside__user-actions">
            <Button
              icon="pi pi-palette"
              text
              rounded
              class="p-button-sm p-0"
              @click.stop="showSettings = !showSettings"
            />
            <i class="pi pi-ellipsis-v" />
          </div>
        </Button>
      </div>

      <Menu ref="userMenu" :model="userMenuItems" :popup="true" />
    </div>
  </aside>
</template>
