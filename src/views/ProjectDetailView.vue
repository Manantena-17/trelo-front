<script setup>
import { ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useProjectsStore } from '@/stores/projects'
import TicketList from '@/components/TicketList.vue'
import MemberManager from '@/components/MemberManager.vue'
import ProjectStats from '@/components/ProjectStats.vue'
const route = useRoute()
const store = useProjectsStore()
const error = ref('')
const loading = ref(false)

async function load(id) {
  loading.value = true
  error.value = ''
  store.current = null
  try {
    await store.fetchOne(id)
  } catch (e) {
    error.value =
      e.response?.status === 403 ? 'You do not have access to this project.' : 'Project not found.'
  } finally {
    loading.value = false
  }
}

// Runs on first load AND every time the id in the URL changes
watch(() => route.params.id, (id) => id && load(id), { immediate: true })
</script>

<template>
  <div class="mx-auto max-w-6xl p-6">
    <RouterLink to="/projects" class="text-sm text-blue-600 hover:underline">&larr; Back to projects</RouterLink>

    <p v-if="loading" class="mt-4 text-gray-500">Loading...</p>
    <p v-else-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>

    <template v-else-if="store.current">
      <div class="mt-4 rounded-lg bg-white p-6 shadow">
        <h1 class="text-2xl font-bold">{{ store.current.title }}</h1>
        <p class="mt-1 text-sm text-gray-500">
          Status: {{ store.current.status }} · Your role: {{ store.current.my_role }}
        </p>
        <p class="mt-4 text-gray-700">{{ store.current.description }}</p>
      </div>

      <!-- :key forces a fresh MemberManager for each project -->
      <MemberManager
        :key="route.params.id"
        :project-id="route.params.id"
        :my-role="store.current.my_role"
      />
      <ProjectStats :key="route.params.id" :project-id="route.params.id" />
      <TicketList :key="route.params.id" :project-id="route.params.id" />
    </template>
  </div>
</template>