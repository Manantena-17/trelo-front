<script setup>
import { computed, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useProjectsStore } from '@/stores/projects'
import { ref } from 'vue' 
 const q = ref('')
defineProps({ open: Boolean })
const emit = defineEmits(['close'])

const auth = useAuthStore()
const projects = useProjectsStore()
const router = useRouter()

onMounted(() => projects.fetchAll())

const idOf = (p) => p._id || p.id

const initials = computed(() => {
  const u = auth.user
  if (!u) return '?'
  return ((u.first_name?.[0] || '') + (u.last_name?.[0] || '')).toUpperCase()
})

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: 'M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10' },
  { to: '/projects', label: 'Projects', icon: 'M4 5h6v14H4zM14 5h6v8h-6z' },
  { to: '/profile', label: 'Profile', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0' },
  { to: '/my-tickets', label: 'My tickets', icon: 'M9 5h10M9 12h10M9 19h10M4 5h.01M4 12h.01M4 19h.01' },
]

const dot = { active: 'bg-green-400', inactive: 'bg-yellow-400', archived: 'bg-gray-400' }

async function logout() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-30 bg-black/40 lg:hidden" @click="emit('close')"></div>

  <aside
    class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-200 transition-transform lg:translate-x-0"
    :class="open ? 'translate-x-0' : '-translate-x-full'"
  >
    <div class="flex items-center gap-2 px-5 py-5">
      <div class="flex h-9 w-9 items-center justify-center rounded bg-blue-600 font-bold text-white">T</div>
      <span class="text-lg font-bold text-white">Ticket Manager</span>
    </div>
    <form class="px-3 pb-3" @submit.prevent="q.trim().length >= 2 && (router.push({ name: 'search', query: { q: q.trim() } }), emit('close'))">
  <input v-model="q" placeholder="Search tickets..."
         class="w-full rounded bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none" />
</form>
    <nav class="space-y-1 px-3">
      <RouterLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="flex items-center gap-3 rounded px-3 py-2 text-sm hover:bg-slate-800"
        active-class="!bg-blue-600 text-white"
        @click="emit('close')"
      >
        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" :d="l.icon" />
        </svg>
        {{ l.label }}
      </RouterLink>
    </nav>

    <!-- My projects -->
    <div class="mt-5 min-h-0 flex-1 overflow-y-auto px-3">
      <p class="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-slate-500">My projects</p>
      <p v-if="!projects.projects.length" class="px-3 text-xs text-slate-500">No project yet</p>
      <RouterLink
        v-for="p in projects.projects"
        :key="idOf(p)"
        :to="`/projects/${idOf(p)}`"
        class="flex items-center gap-2 rounded px-3 py-2 text-sm hover:bg-slate-800"
        active-class="!bg-slate-700 text-white"
        @click="emit('close')"
      >
        <span class="h-2 w-2 shrink-0 rounded-full" :class="dot[p.status]"></span>
        <span class="truncate">{{ p.title }}</span>
        <span class="ml-auto text-[10px] uppercase text-slate-500">{{ p.my_role }}</span>
      </RouterLink>
    </div>

    <div class="border-t border-slate-700 p-4">
      <div class="mb-3 flex items-center gap-3">
        <span class="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
          {{ initials }}
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-white">{{ auth.fullName }}</p>
          <p class="truncate text-xs text-slate-400">{{ auth.user?.email }}</p>
        </div>
      </div>
      <button @click="logout" class="w-full rounded bg-slate-800 py-2 text-sm hover:bg-slate-700">Logout</button>
    </div>
  </aside>
</template>