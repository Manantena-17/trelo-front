<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import api from '@/services/api'

const tickets = ref([])
const loaded = ref(false)
const isLate = (t) => new Date(t.estimated_date) < new Date()

onMounted(async () => {
  tickets.value = (await api.get('/my-tickets')).data
  loaded.value = true
})
</script>

<template>
  <div class="mx-auto max-w-4xl p-6">
    <h1 class="mb-4 text-2xl font-bold">My tickets</h1>
    <p v-if="loaded && !tickets.length" class="rounded-lg bg-white p-6 text-gray-500 shadow">Nothing to do.</p>
    <ul class="space-y-2">
      <li v-for="t in tickets" :key="t._id" class="flex items-center justify-between rounded-lg bg-white p-4 shadow">
        <div>
          <RouterLink :to="`/tickets/${t._id}`" class="font-medium text-blue-700 hover:underline">{{ t.title }}</RouterLink>
          <p class="text-xs text-gray-500">{{ t.project.title }} · {{ t.status }}</p>
        </div>
        <span class="text-sm" :class="isLate(t) ? 'font-bold text-red-600' : 'text-gray-600'">
          {{ String(t.estimated_date).slice(0, 10) }}
        </span>
      </li>
    </ul>
  </div>
</template>