<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const open = ref(false)

const initials = computed(() => {
  const u = auth.user
  if (!u) return '?'
  return ((u.first_name?.[0] || '') + (u.last_name?.[0] || '')).toUpperCase()
})

async function logout() {
  await auth.logout()
  open.value = false
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="sticky top-0 z-30 bg-blue-700 text-white shadow">
    <nav class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
      <div class="flex items-center gap-6">
        <RouterLink to="/projects" class="text-lg font-bold">Ticket Manager</RouterLink>
        <div class="hidden items-center gap-1 sm:flex">
          <RouterLink
            to="/projects"
            class="rounded px-3 py-1 hover:bg-white/10"
            active-class="bg-white/20"
          >
            Projects
          </RouterLink>
          <RouterLink
            to="/profile"
            class="rounded px-3 py-1 hover:bg-white/10"
            active-class="bg-white/20"
          >
            Profile
          </RouterLink>
        </div>
      </div>

      <!-- Desktop -->
      <div class="hidden items-center gap-3 sm:flex">
        <span
          class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-bold text-blue-700"
        >
          {{ initials }}
        </span>
        <span class="text-sm">{{ auth.fullName }}</span>
        <button @click="logout" class="rounded bg-white/20 px-3 py-1 text-sm hover:bg-white/30">
          Logout
        </button>
      </div>

      <!-- Mobile burger -->
      <button class="rounded p-2 hover:bg-white/10 sm:hidden" @click="open = !open" aria-label="Menu">
        <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </nav>

    <!-- Mobile menu -->
    <div v-if="open" class="space-y-1 border-t border-white/20 px-4 py-3 sm:hidden">
      <p class="pb-2 text-sm opacity-80">{{ auth.fullName }}</p>
      <RouterLink to="/projects" class="block rounded px-3 py-2 hover:bg-white/10" @click="open = false">
        Projects
      </RouterLink>
      <RouterLink to="/profile" class="block rounded px-3 py-2 hover:bg-white/10" @click="open = false">
        Profile
      </RouterLink>
      <button @click="logout" class="block w-full rounded px-3 py-2 text-left hover:bg-white/10">
        Logout
      </button>
    </div>
  </header>
</template>