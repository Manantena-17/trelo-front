<script setup>
import { computed, onMounted, ref } from 'vue'
import api from '@/services/api'
import BarChart from '@/components/BarChart.vue'

const props = defineProps({ projectId: { type: String, required: true } })
const s = ref(null)
const loading = ref(false)
const error = ref('')
const labels = { todo: 'To do', in_progress: 'In progress', in_review: 'In review', done: 'Done' }
const colors = { todo: '#64748b', in_progress: '#3b82f6', in_review: '#f97316', done: '#22c55e' }

onMounted(async () => {
  loading.value = true
  error.value = ''
  try {
    s.value = (await api.get(`/projects/${props.projectId}/dashboard`)).data
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not load project statistics.'
  } finally {
    loading.value = false
  }
})

const bars = () =>
  Object.keys(labels).map((k) => ({
    label: labels[k], color: colors[k], value: s.value.by_status.find((x) => x._id === k)?.n || 0,
  }))

const total = computed(() =>
  s.value?.by_status.reduce((sum, status) => sum + (status.n || 0), 0) || 0,
)
</script>

<template>
  <section class="mt-6">
    <p v-if="loading" class="rounded-lg bg-white p-4 text-sm text-gray-500 shadow">Loading statistics...</p>
    <p v-else-if="error" class="rounded-lg bg-red-50 p-4 text-sm text-red-700">{{ error }}</p>

    <div v-else-if="s" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-lg bg-white p-4 shadow">
        <p class="text-xs font-semibold uppercase text-gray-500">All tickets</p>
        <p class="mt-2 text-3xl font-bold text-blue-600">{{ total }}</p>
      </div>
      <div class="rounded-lg bg-white p-4 shadow">
        <p class="text-xs font-semibold uppercase text-gray-500">Unassigned tickets</p>
        <p class="mt-2 text-3xl font-bold">{{ s.unassigned }}</p>
      </div>
      <div class="rounded-lg bg-white p-4 shadow">
        <p class="text-xs font-semibold uppercase text-gray-500">Late tickets</p>
        <p class="mt-2 text-3xl font-bold text-red-600">{{ s.late.length }}</p>
      </div>
      <div class="rounded-lg bg-white p-4 shadow">
        <p class="mb-3 text-xs font-semibold uppercase text-gray-500">By status</p>
        <BarChart :items="bars()" />
      </div>
    </div>

    <div v-if="s && !loading && !error" class="mt-3 rounded-lg bg-white p-4 shadow">
      <p class="mb-2 text-xs font-semibold uppercase text-gray-500">Late tickets</p>
      <p v-if="!s.late.length" class="text-sm text-gray-400">None</p>
      <p v-for="t in s.late" :key="t._id" class="text-sm text-red-600">{{ t.title }} ({{ t.days_late }} d)</p>
    </div>
  </section>
</template>