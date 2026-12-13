<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import DonutChart from '@/components/DonutChart.vue'

const auth = useAuthStore()
const d = ref(null)
const error = ref('')

const columns = [
  { v: 'todo', label: 'To do', color: '#64748b' },
  { v: 'in_progress', label: 'In progress', color: '#3b82f6' },
  { v: 'in_review', label: 'In review', color: '#f97316' },
  { v: 'done', label: 'Done', color: '#22c55e' },
]

onMounted(async () => {
  try {
    d.value = (await api.get('/dashboard')).data
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not load the dashboard.'
  }
})

const count = (p, s) => p.by_status.find((x) => x._id === s)?.n || 0
const segmentsOf = (p) => columns.map((c) => ({ label: c.label, value: count(p, c.v), color: c.color }))
const totalOf = (p) => p.by_status.reduce((s, x) => s + x.n, 0)
const percentOf = (p) => d.value.progress.find((x) => x._id === p._id)?.percent ?? 0

// global figures: only sums of the values returned by MongoDB
const globalSegments = computed(() =>
  columns.map((c) => ({
    label: c.label, color: c.color,
    value: d.value.status_by_project.reduce((s, p) => s + count(p, c.v), 0),
  })),
)
const totalTickets = computed(() => globalSegments.value.reduce((s, x) => s + x.value, 0))
const doneTickets = computed(() => globalSegments.value.find((x) => x.label === 'Done')?.value || 0)
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold">Dashboard</h1>
    <p class="mb-6 text-gray-500">Hello {{ auth.user?.first_name }}, all figures are computed by MongoDB.</p>
    <p v-if="error" class="rounded bg-red-50 p-3 text-red-700">{{ error }}</p>

    <template v-if="d">
      <!-- Stat cards -->
      <div class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-lg bg-white p-5 shadow">
          <p class="text-3xl font-bold text-blue-600">{{ d.status_by_project.length }}</p>
          <p class="text-sm text-gray-500">Projects</p>
        </div>
        <div class="rounded-lg bg-white p-5 shadow">
          <p class="text-3xl font-bold">{{ totalTickets }}</p>
          <p class="text-sm text-gray-500">Tickets</p>
        </div>
        <div class="rounded-lg bg-white p-5 shadow">
          <p class="text-3xl font-bold text-green-600">{{ doneTickets }}</p>
          <p class="text-sm text-gray-500">Done</p>
        </div>
        <div class="rounded-lg bg-white p-5 shadow">
          <p class="text-3xl font-bold text-red-600">{{ d.late.length }}</p>
          <p class="text-sm text-gray-500">Late</p>
        </div>
      </div>

      <!-- Global donut + legend -->
      <section class="mb-6 flex flex-wrap items-center gap-8 rounded-lg bg-white p-5 shadow">
        <DonutChart :segments="globalSegments" :size="160" :thickness="22" :center="String(totalTickets)" sub="tickets" />
        <div>
          <h2 class="mb-3 font-semibold">All tickets by status</h2>
          <p v-for="s in globalSegments" :key="s.label" class="flex items-center gap-2 text-sm">
            <span class="h-3 w-3 rounded-full" :style="{ background: s.color }"></span>
            {{ s.label }}: <b>{{ s.value }}</b>
          </p>
        </div>
      </section>

      <!-- D1 + D5: one donut per project (status split, % done in the middle) -->
      <h2 class="mb-3 font-semibold">Projects: status and progress</h2>
      <div class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div v-for="p in d.status_by_project" :key="p._id" class="flex items-center gap-4 rounded-lg bg-white p-5 shadow">
          <DonutChart :segments="segmentsOf(p)" :center="percentOf(p) + '%'" sub="done" />
          <div class="min-w-0">
            <RouterLink :to="`/projects/${p._id}`" class="block truncate font-semibold text-blue-700 hover:underline">
              {{ p.title }}
            </RouterLink>
            <p class="mb-1 text-xs text-gray-400">{{ totalOf(p) }} tickets</p>
            <p v-for="c in columns" :key="c.v" class="flex items-center gap-2 text-xs">
              <span class="h-2 w-2 rounded-full" :style="{ background: c.color }"></span>
              {{ c.label }}: {{ count(p, c.v) }}
            </p>
          </div>
        </div>
      </div>

      <div class="mb-6 grid gap-4 lg:grid-cols-2">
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

        <!-- D3 -->
        <section class="rounded-lg bg-white p-5 shadow">
          <h2 class="mb-3 font-semibold">Workload (open tickets per person)</h2>
          <table class="w-full text-sm">
            <tr v-for="w in d.workload" :key="w._id" class="border-t first:border-0">
              <td class="py-2">{{ w.first_name }} {{ w.last_name }}</td>
              <td class="text-right font-bold">{{ w.n }}</td>
            </tr>
          </table>
        </section>
      </div>

      <!-- D4 -->
      <section class="rounded-lg bg-white p-5 shadow">
        <h2 class="mb-3 font-semibold">Top 3 most commented tickets</h2>
        <ol class="list-decimal space-y-2 pl-5 text-sm">
          <li v-for="t in d.top_commented" :key="t._id">
            <RouterLink :to="`/tickets/${t._id}`" class="font-medium text-blue-700 hover:underline">{{ t.title }}</RouterLink>
            <span class="text-xs text-gray-500"> · {{ t.project.title }} · {{ t.comments }} comments</span>
          </li>
        </ol>
      </section>
    </template>
  </div>
</template>