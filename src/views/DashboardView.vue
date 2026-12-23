<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import BarChart from '@/components/BarChart.vue'

const auth = useAuthStore()
const d = ref(null)
const error = ref('')
const loading = ref(false)

const columns = [
  { v: 'todo', label: 'To do', color: '#64748b' },
  { v: 'in_progress', label: 'In progress', color: '#3b82f6' },
  { v: 'in_review', label: 'In review', color: '#f97316' },
  { v: 'done', label: 'Done', color: '#22c55e' },
]

onMounted(async () => {
  loading.value = true
  error.value = ''
  try {
    d.value = (await api.get('/dashboard')).data
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not load the dashboard.'
  } finally {
    loading.value = false
  }
})

const count = (p, s) => p.by_status.find((x) => x._id === s)?.n || 0
const totalOf = (p) => p.by_status.reduce((s, x) => s + x.n, 0)
const widthOf = (p, s) => (totalOf(p) ? (count(p, s) / totalOf(p)) * 100 : 0)

// global figures = sums of the values returned by MongoDB
const globalBars = computed(() =>
  columns.map((c) => ({
    label: c.label, color: c.color,
    value: d.value.status_by_project.reduce((s, p) => s + count(p, c.v), 0),
  })),
)
const totalTickets = computed(() => globalBars.value.reduce((s, x) => s + x.value, 0))
const doneTickets = computed(() => globalBars.value.find((x) => x.label === 'Done')?.value || 0)

const workloadBars = computed(() =>
  d.value.workload.map((w) => ({ label: `${w.first_name} ${w.last_name}`, value: w.n, color: '#6366f1' })),
)
const topBars = computed(() =>
  d.value.top_commented.map((t) => ({ label: `${t.title} (${t.project.title})`, value: t.comments, color: '#14b8a6' })),
)
const progressBars = computed(() =>
  d.value.progress.map((p) => ({ label: `${p.title} (${p.done}/${p.total})`, value: p.percent, color: '#22c55e' })),
)
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold">Dashboard</h1>
    <p class="mb-6 text-gray-500">Hello {{ auth.user?.first_name }}, all figures are computed by MongoDB.</p>
    <p v-if="loading" class="rounded-lg bg-white p-4 text-sm text-gray-500 shadow">Loading statistics...</p>
    <p v-if="error" class="rounded bg-red-50 p-3 text-red-700">{{ error }}</p>

    <template v-if="d">
      <!-- Figures -->
      <div class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-lg bg-white p-5 shadow"><p class="text-3xl font-bold text-blue-600">{{ d.status_by_project.length }}</p><p class="text-sm text-gray-500">Projects</p></div>
        <div class="rounded-lg bg-white p-5 shadow"><p class="text-3xl font-bold">{{ totalTickets }}</p><p class="text-sm text-gray-500">Tickets</p></div>
        <div class="rounded-lg bg-white p-5 shadow"><p class="text-3xl font-bold text-green-600">{{ doneTickets }}</p><p class="text-sm text-gray-500">Done</p></div>
        <div class="rounded-lg bg-white p-5 shadow"><p class="text-3xl font-bold text-red-600">{{ d.late.length }}</p><p class="text-sm text-gray-500">Late</p></div>
      </div>

      <div class="mb-6 grid gap-4 lg:grid-cols-2">
        <!-- Global: vertical bars per status -->
        <section class="rounded-lg bg-white p-5 shadow">
          <h2 class="mb-4 font-semibold">All tickets by status</h2>
          <div class="flex h-44 items-end gap-4">
            <div v-for="b in globalBars" :key="b.label" class="flex h-full flex-1 flex-col items-center justify-end">
              <span class="mb-1 text-sm font-bold">{{ b.value }}</span>
              <div class="w-full rounded-t" :style="{ height: (totalTickets ? (b.value / Math.max(...globalBars.map(x => x.value), 1)) * 100 : 0) + '%', background: b.color, minHeight: '2px' }"></div>
              <span class="mt-2 text-center text-xs text-gray-500">{{ b.label }}</span>
            </div>
          </div>
        </section>

        <!-- D5 progress -->
        <section class="rounded-lg bg-white p-5 shadow">
          <h2 class="mb-4 font-semibold">Project progress (% done)</h2>
          <BarChart :items="progressBars" suffix="%" :max="100" />
        </section>
      </div>

      <!-- D1: one stacked bar per project -->
      <section class="mb-6 rounded-lg bg-white p-5 shadow">
        <h2 class="mb-4 font-semibold">Tickets per status, per project</h2>
        <div class="mb-4 flex flex-wrap gap-4 text-xs">
          <span v-for="c in columns" :key="c.v" class="flex items-center gap-1">
            <span class="h-3 w-3 rounded" :style="{ background: c.color }"></span>{{ c.label }}
          </span>
        </div>
        <div v-for="p in d.status_by_project" :key="p._id" class="mb-4">
          <div class="mb-1 flex justify-between text-sm">
            <RouterLink :to="`/projects/${p._id}`" class="font-medium text-blue-700 hover:underline">{{ p.title }}</RouterLink>
            <span class="text-gray-500">{{ totalOf(p) }} tickets</span>
          </div>
          <div class="flex h-5 overflow-hidden rounded bg-gray-100">
            <div v-for="c in columns" :key="c.v" class="flex items-center justify-center text-[10px] font-bold text-white"
                 :style="{ width: widthOf(p, c.v) + '%', background: c.color }">
              {{ count(p, c.v) || '' }}
            </div>
          </div>
        </div>
      </section>

      <div class="mb-6 grid gap-4 lg:grid-cols-2">
        <!-- D3 -->
        <section class="rounded-lg bg-white p-5 shadow">
          <h2 class="mb-4 font-semibold">Workload (open tickets per person)</h2>
          <BarChart :items="workloadBars" />
        </section>

        <!-- D4 -->
        <section class="rounded-lg bg-white p-5 shadow">
          <h2 class="mb-4 font-semibold">Top 3 most commented tickets</h2>
          <BarChart :items="topBars" />
        </section>
      </div>

      <!-- D2 -->
      <section class="rounded-lg bg-white p-5 shadow">
        <h2 class="mb-3 font-semibold text-red-600">Late tickets ({{ d.late.length }})</h2>
        <p v-if="!d.late.length" class="text-sm text-gray-400">No late ticket.</p>
        <ul class="space-y-2">
          <li v-for="t in d.late" :key="t._id" class="rounded bg-red-50 p-2 text-sm text-red-700">
            <RouterLink :to="`/tickets/${t._id}`" class="font-medium hover:underline">{{ t.title }}</RouterLink>
            <span class="text-xs"> · {{ t.project.title }} · {{ t.days_late }} day(s) late</span>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>