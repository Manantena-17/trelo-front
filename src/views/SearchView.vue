<script setup>
import { ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import api from '@/services/api'

const route = useRoute()
const results = ref([])
const error = ref('')

watch(() => route.query.q, async (q) => {
  error.value = ''
  results.value = []
  if (!q) return
  try {
    results.value = (await api.get('/search', { params: { q } })).data
  } catch (e) {
    error.value = e.response?.data?.errors?.q?.[0] || 'Search failed.'
  }
}, { immediate: true })
</script>

<template>
  <div class="mx-auto max-w-4xl p-6">
    <h1 class="mb-4 text-2xl font-bold">Search: "{{ route.query.q }}"</h1>
    <p v-if="error" class="text-red-600">{{ error }}</p>
    <p v-else-if="!results.length" class="rounded-lg bg-white p-6 text-gray-500 shadow">No ticket found.</p>
    <ul class="space-y-2">
      <li v-for="t in results" :key="t._id" class="rounded-lg bg-white p-4 shadow">
        <RouterLink :to="`/tickets/${t._id}`" class="font-medium text-blue-700 hover:underline">{{ t.title }}</RouterLink>
        <p class="text-xs text-gray-500">{{ t.project.title }}</p>
        <p class="mt-1 line-clamp-2 text-sm text-gray-600">{{ t.description }}</p>
      </li>
    </ul>
  </div>
</template>