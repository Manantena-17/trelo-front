<script setup>
import { ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import api from '@/services/api'
import CommentList from '@/components/CommentList.vue'

const route = useRoute()
const ticket = ref(null)
const error = ref('')

const labels = { todo: 'To do', in_progress: 'In progress', in_review: 'In review', done: 'Done' }

async function load(id) {
  error.value = ''
  ticket.value = null
  try {
    const { data } = await api.get(`/tickets/${id}`)
    ticket.value = data
  } catch (e) {
    error.value = e.response?.status === 403 ? 'You do not have access to this ticket.' : 'Ticket not found.'
  }
}

watch(() => route.params.id, (id) => id && load(id), { immediate: true })
</script>

<template>
  <div class="mx-auto max-w-4xl p-6">
    <RouterLink v-if="ticket" :to="`/projects/${ticket.project_id}`" class="text-sm text-blue-600 hover:underline">
      &larr; Back to project
    </RouterLink>

    <p v-if="error" class="mt-4 rounded bg-red-50 p-3 text-red-700">{{ error }}</p>

    <template v-else-if="ticket">
      <div class="mt-4 rounded-lg bg-white p-6 shadow">
        <h1 class="text-2xl font-bold">{{ ticket.title }}</h1>
        <p class="mt-1 text-sm text-gray-500">
          Status: {{ labels[ticket.status] }} · Due: {{ String(ticket.estimated_date).slice(0, 10) }}
        </p>
        <p class="mt-4 whitespace-pre-line text-gray-700">{{ ticket.description }}</p>

        <div class="mt-4 flex flex-wrap gap-2">
          <span v-for="a in ticket.assignees" :key="a.id"
                class="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">
            {{ a.first_name }} {{ a.last_name }}
          </span>
          <span v-if="!ticket.assignees?.length" class="text-xs text-gray-400">Unassigned</span>
        </div>
      </div>

      <CommentList :key="route.params.id" :ticket-id="route.params.id" />
    </template>
  </div>
</template>