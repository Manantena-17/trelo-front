<script setup>
import { RouterView, RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

async function handleLogout() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <header v-if="auth.isAuthenticated" class="bg-blue-700 text-white">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <RouterLink to="/projects" class="text-lg font-bold">Ticket Manager</RouterLink>
        <div class="flex items-center gap-4">
          <span>{{ auth.fullName }}</span>
          <RouterLink to="/profile" class="hover:underline">Profile</RouterLink>
          <button @click="handleLogout" class="rounded bg-white/20 px-3 py-1 hover:bg-white/30">
            Logout
          </button>
        </div>
      </div>
    </header>
    <RouterView />
  </div>
</template>