<script setup>
import { onMounted, ref } from 'vue'
import api from '@/services/api'
import DonutChart from '@/components/DonutChart.vue'

const props = defineProps({ projectId: { type: String, required: true } })
const s = ref(null)
const labels = { todo: 'To do', in_progress: 'In progress', in_review: 'In review', done: 'Done' }
const colors = { todo: '#64748b', in_progress: '#3b82f6', in_review: '#f97316', done: '#22c55e' }

onMounted(async () => {
  s.value = (await api.get(`/projects/${props.projectId}/dashboard`)).data
})
</script>

<template>
  <div v-if="s" class="mt-6 grid gap-3 sm:grid-cols-3">
    <div class="flex items-center gap-4 rounded-lg bg-white p-4 shadow">
      <DonutChart :size="90" :thickness="14"
        :segments="Object.keys(labels).map(k => ({ label: labels[k], value: s.by_status.find(x => x._id === k)?.n || 0, color: colors[k] }))"
        :center="String(s.by_status.reduce((a, x) => a + x.n, 0))" />
      <div>
        <p class="mb-1 text-xs font-semibold uppercase text-gray-500">By status</p>
        <p v-for="x in s.by_status" :key="x._id" class="text-sm">{{ labels[x._id] }}: <b>{{ x.n }}</b></p>
      </div>
    </div>
    <div class="rounded-lg bg-white p-4 shadow">
      <p class="mb-2 text-xs font-semibold uppercase text-gray-500">Late tickets</p>
      <p v-if="!s.late.length" class="text-sm text-gray-400">None</p>
      <p v-for="t in s.late" :key="t._id" class="text-sm text-red-600">{{ t.title }} ({{ t.days_late }} d)</p>
    </div>
    <div class="rounded-lg bg-white p-4 shadow">
      <p class="mb-2 text-xs font-semibold uppercase text-gray-500">Unassigned tickets</p>
      <p class="text-3xl font-bold">{{ s.unassigned }}</p>
    </div>
  </div>
</template>