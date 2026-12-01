<script setup>
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import SideBar from '@/components/SideBar.vue'

const auth = useAuthStore()
const sidebarOpen = ref(false)
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <template v-if="auth.isAuthenticated">
      <SideBar :open="sidebarOpen" @close="sidebarOpen = false" />

      <!-- Mobile top bar -->
      <header class="sticky top-0 z-20 flex items-center gap-3 bg-slate-900 px-4 py-3 text-white lg:hidden">
        <button @click="sidebarOpen = true" aria-label="Menu" class="rounded p-1 hover:bg-slate-800">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span class="font-bold">Ticket Manager</span>
      </header>

      <main class="lg:pl-64">
        <RouterView />
      </main>
    </template>

    <RouterView v-else />
  </div>
</template>