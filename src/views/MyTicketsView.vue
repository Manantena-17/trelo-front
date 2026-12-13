<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import api from '@/services/api'

const tickets = ref([])
const loaded = ref(false)
const error = ref('')
const isLate = (t) => new Date(t.estimated_date) < new Date()

onMounted(async () => {
  try {
    tickets.value = (await api.get('/my-tickets')).data
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not load your tickets.'
  } finally {
    loaded.value = true
  }
})
</script>

<template>
  <div class="mx-auto max-w-4xl p-6">
    <h1 class="mb-4 text-2xl font-bold">My tickets</h1>
    <p v-if="!loaded" class="rounded-lg bg-white p-6 text-gray-500 shadow">Loading your tickets...</p>
    <p v-else-if="error" class="rounded-lg bg-red-50 p-6 text-red-700 shadow">{{ error }}</p>
    <p v-else-if="!tickets.length" class="rounded-lg bg-white p-6 text-gray-500 shadow">
      No open tickets are assigned to you.
      <RouterLink to="/projects" class="font-medium text-blue-700 hover:underline">
        Open a project and assign a ticket to yourself.
      </RouterLink>
    </p>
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