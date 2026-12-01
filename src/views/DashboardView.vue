    <script setup>
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useProjectsStore } from '@/stores/projects'

const auth = useAuthStore()
const store = useProjectsStore()

onMounted(() => store.fetchAll())

const idOf = (p) => p._id || p.id
const count = (fn) => store.projects.filter(fn).length

const stats = computed(() => ({
  total: store.projects.length,
  active: count((p) => p.status === 'active'),
  inactive: count((p) => p.status === 'inactive'),
  archived: count((p) => p.status === 'archived'),
  owner: count((p) => p.my_role === 'owner'),
  admin: count((p) => p.my_role === 'admin'),
  team: count((p) => p.my_role === 'team'),
}))

const cards = computed(() => [
  { label: 'Total projects', value: stats.value.total, color: 'bg-blue-600' },
  { label: 'Active', value: stats.value.active, color: 'bg-green-600' },
  { label: 'Inactive', value: stats.value.inactive, color: 'bg-yellow-500' },
  { label: 'Archived', value: stats.value.archived, color: 'bg-gray-500' },
])

// Bars: % of total for each status
const pct = (n) => (stats.value.total ? Math.round((n / stats.value.total) * 100) : 0)

const statusBars = computed(() => [
  { label: 'Active', value: stats.value.active, color: 'bg-green-500' },
  { label: 'Inactive', value: stats.value.inactive, color: 'bg-yellow-400' },
  { label: 'Archived', value: stats.value.archived, color: 'bg-gray-400' },
])

const roleBars = computed(() => [
  { label: 'Owner', value: stats.value.owner, color: 'bg-purple-500' },
  { label: 'Admin', value: stats.value.admin, color: 'bg-blue-500' },
  { label: 'Team', value: stats.value.team, color: 'bg-slate-400' },
])

// Tickets: filled on Day 6 (all zeros for now)
const ticketColumns = [
  { label: 'To do', value: 0, color: 'bg-slate-500' },
  { label: 'In progress', value: 0, color: 'bg-blue-500' },
  { label: 'In review', value: 0, color: 'bg-orange-500' },
  { label: 'Done', value: 0, color: 'bg-green-500' },
]

const recent = computed(() => store.projects.slice(0, 6))

const headerColors = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500', 'bg-pink-500', 'bg-teal-500']
const colorFor = (i) => headerColors[i % headerColors.length]
</script>

<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Hello, {{ auth.user?.first_name }} 👋</h1>
      <p class="text-gray-500">Here is an overview of your work.</p>
    </div>

    <!-- Stat cards -->
    <div class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="c in cards" :key="c.label" class="flex items-center gap-4 rounded-lg bg-white p-5 shadow">
        <div class="flex h-12 w-12 items-center justify-center rounded-lg text-xl font-bold text-white" :class="c.color">
          {{ c.value }}
        </div>
        <p class="text-sm font-medium text-gray-600">{{ c.label }}</p>
      </div>
    </div>

    <!-- Bars -->
    <div class="mb-6 grid gap-4 lg:grid-cols-2">
      <div class="rounded-lg bg-white p-5 shadow">
        <h2 class="mb-4 font-semibold">Projects by status</h2>
        <div v-for="b in statusBars" :key="b.label" class="mb-3">
          <div class="mb-1 flex justify-between text-sm">
            <span>{{ b.label }}</span><span class="text-gray-500">{{ b.value }} ({{ pct(b.value) }}%)</span>
          </div>
          <div class="h-2 rounded bg-gray-100">
            <div class="h-2 rounded" :class="b.color" :style="{ width: pct(b.value) + '%' }"></div>
          </div>
        </div>
      </div>

      <div class="rounded-lg bg-white p-5 shadow">
        <h2 class="mb-4 font-semibold">My roles</h2>
        <div v-for="b in roleBars" :key="b.label" class="mb-3">
          <div class="mb-1 flex justify-between text-sm">
            <span>{{ b.label }}</span><span class="text-gray-500">{{ b.value }} ({{ pct(b.value) }}%)</span>
          </div>
          <div class="h-2 rounded bg-gray-100">
            <div class="h-2 rounded" :class="b.color" :style="{ width: pct(b.value) + '%' }"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tickets (Trello columns, filled on Day 6) -->
    <div class="mb-6">
      <h2 class="mb-3 font-semibold">Tickets overview</h2>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div v-for="t in ticketColumns" :key="t.label" class="rounded-lg bg-gray-200 p-3">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-sm font-semibold text-gray-700">{{ t.label }}</span>
            <span class="rounded-full px-2 py-0.5 text-xs font-bold text-white" :class="t.color">{{ t.value }}</span>
          </div>
          <div class="rounded bg-white p-3 text-xs text-gray-400 shadow-sm">No tickets yet</div>
        </div>
      </div>
    </div>

    <!-- Recent projects as Trello boards -->
    <div>
      <div class="mb-3 flex items-center justify-between">
        <h2 class="font-semibold">Recent projects</h2>
        <RouterLink to="/projects" class="text-sm text-blue-600 hover:underline">See all</RouterLink>
      </div>

      <p v-if="store.loading" class="text-gray-500">Loading...</p>
      <p v-else-if="!recent.length" class="rounded-lg bg-white p-6 text-gray-500 shadow">
        No project yet.
        <RouterLink to="/projects" class="text-blue-600 hover:underline">Create your first one</RouterLink>.
      </p>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <RouterLink
          v-for="(p, i) in recent"
          :key="idOf(p)"
          :to="`/projects/${idOf(p)}`"
          class="overflow-hidden rounded-lg bg-white shadow transition hover:shadow-md"
        >
          <div class="h-16" :class="colorFor(i)"></div>
          <div class="p-4">
            <p class="font-semibold">{{ p.title }}</p>
            <p class="mt-1 line-clamp-2 text-sm text-gray-500">{{ p.description }}</p>
            <p class="mt-3 text-xs text-gray-400">{{ p.status }} · {{ p.my_role }}</p>
          </div>
        </RouterLink>
      </div>
    </div>
  </div>
</template>