<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const d = ref(null)
const error = ref('')

const columns = [
  { v: 'todo', label: 'To do', c: 'bg-slate-500' },
  { v: 'in_progress', label: 'In progress', c: 'bg-blue-500' },
  { v: 'in_review', label: 'In review', c: 'bg-orange-500' },
  { v: 'done', label: 'Done', c: 'bg-green-500' },
]
const count = (p, s) => p.by_status.find((x) => x._id === s)?.n || 0

onMounted(async () => {
  try {
    d.value = (await api.get('/dashboard')).data
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not load the dashboard.'
  }
})
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold">Dashboard</h1>
    <p class="mb-6 text-gray-500">Hello {{ auth.user?.first_name }}, all figures are computed by MongoDB.</p>
    <p v-if="error" class="rounded bg-red-50 p-3 text-red-700">{{ error }}</p>

    <template v-if="d">
      <!-- D1 -->
      <section class="mb-6 rounded-lg bg-white p-5 shadow">
        <h2 class="mb-3 font-semibold">Tickets per status, per project</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="text-gray-500">
              <tr><th class="py-1">Project</th><th v-for="c in columns" :key="c.v">{{ c.label }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="p in d.status_by_project" :key="p._id" class="border-t">
                <td class="py-2 font-medium">{{ p.title }}</td>
                <td v-for="c in columns" :key="c.v">
                  <span class="rounded-full px-2 py-0.5 text-xs font-bold text-white" :class="c.c">{{ count(p, c.v) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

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

      <div class="grid gap-4 lg:grid-cols-2">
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

        <!-- D5 -->
        <section class="rounded-lg bg-white p-5 shadow">
          <h2 class="mb-3 font-semibold">Project progress</h2>
          <div v-for="p in d.progress" :key="p._id" class="mb-3">
            <div class="mb-1 flex justify-between text-sm">
              <span>{{ p.title }}</span><span class="text-gray-500">{{ p.percent }}% ({{ p.done }}/{{ p.total }})</span>
            </div>
            <div class="h-2 rounded bg-gray-100"><div class="h-2 rounded bg-green-500" :style="{ width: p.percent + '%' }"></div></div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>