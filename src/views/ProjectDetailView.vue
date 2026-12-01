<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useProjectsStore } from '@/stores/projects'

const route = useRoute()
const router = useRouter()
const store = useProjectsStore()
const error = ref('')

onMounted(async () => {
  try {
    await store.fetchOne(route.params.id)
  } catch (e) {
    error.value = e.response?.status === 403 ? 'You do not have access to this project.' : 'Project not found.'
  }
})
</script>

<template>
  <div class="mx-auto max-w-6xl p-6">
    <RouterLink to="/projects" class="text-sm text-blue-600 hover:underline">&larr; Back to projects</RouterLink>

    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>

    <div v-else-if="store.current" class="mt-4 rounded-lg bg-white p-6 shadow">
      <h1 class="text-2xl font-bold">{{ store.current.title }}</h1>
      <p class="mt-1 text-sm text-gray-500">
        Status: {{ store.current.status }} · Your role: {{ store.current.my_role }}
      </p>
      <p class="mt-4 text-gray-700">{{ store.current.description }}</p>
      <p class="mt-6 text-sm text-gray-400">Tickets and members coming in the next days.</p>
    </div>
  </div>
</template>