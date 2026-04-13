<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuth } from '@/stores/auth'

const menuItems = [
  { icon: 'pi pi-home', title: 'Home', path: '/' },
  { icon: 'pi pi-book', title: 'Quotes', path: '/quotes' },
]

const quickActions = [{ icon: 'pi pi-plus-circle', title: 'Quick Quote', path: '/quotes/create' }]

const router = useRouter()
const { logout, user } = useAuth()

async function onLogout() {
  logout()
  await router.push('/login')
}
</script>

<template>
  <aside class="w-64 h-full flex flex-col bg-background border-r border-white/10 py-6 px-4">
    <div class="flex items-center gap-3 mb-10 px-2">
      <img
        src="https://hidroconsulting.com.co/svg/HidroLogoNoTxt.svg"
        alt="Hidroconsulting"
        class="w-8 h-8"
      />
      <span class="text-white font-medium text-lg tracking-tight">Hidroconsulting</span>
    </div>

    <div class="mb-8">
      <router-link
        v-for="item in quickActions"
        :key="item.path"
        :to="item.path"
        class="flex items-center gap-3 px-3 py-2 rounded-full bg-white text-black font-medium transition-transform active:scale-95 hover:bg-white/90 mb-2"
      >
        <i :class="['text-lg', item.icon]" />
        <span>{{ item.title }}</span>
      </router-link>
    </div>

    <div class="text-xs font-semibold text-muted uppercase tracking-widest mb-4 px-3">
      Navegación
    </div>

    <nav class="flex-1">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="flex items-center gap-3 px-3 py-2 rounded-lg text-muted hover:text-white hover:bg-white/5 transition-colors mb-1"
      >
        <i :class="['text-lg', item.icon]" />
        <span class="text-sm">{{ item.title }}</span>
      </router-link>
    </nav>

    <div class="mt-auto pt-6 border-t border-white/10">
      <div class="flex items-center gap-3 p-2 rounded-xl bg-surface blue-ring">
        <img
          v-if="user?.picture"
          :src="user.picture"
          :alt="user.name"
          class="w-10 h-10 rounded-full border border-white/10"
        />
        <div v-else class="w-10 h-10 rounded-full bg-muted/20 flex items-center justify-center">
          <i class="pi pi-user text-muted" />
        </div>

        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-white truncate">{{ user?.name }}</p>
          <p class="text-xs text-muted truncate">{{ user?.email }}</p>
        </div>

        <button
          @click="onLogout"
          class="p-2 text-muted hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          title="Logout"
        >
          <i class="pi pi-sign-out" />
        </button>
      </div>
    </div>
  </aside>
</template>
