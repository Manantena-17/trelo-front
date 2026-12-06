<script setup>
import { onMounted, ref } from 'vue'
import { useTicketsStore } from '@/stores/tickets'
import { useProjectsStore } from '@/stores/projects'
import { useAuthStore } from '@/stores/auth'
import TicketForm from '@/components/TicketForm.vue'
import { RouterLink } from 'vue-router'

const props = defineProps({ projectId: { type: String, required: true } })

const tickets = useTicketsStore()
const projects = useProjectsStore()
const auth = useAuthStore()

const members = ref([])
const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const errors = ref({})

const idOf = (t) => t._id || t.id
const myId = () => auth.user?.id || auth.user?._id

const columns = [
  { value: 'todo', label: 'To do', color: 'bg-slate-500' },
  { value: 'in_progress', label: 'In progress', color: 'bg-blue-500' },
  { value: 'in_review', label: 'In review', color: 'bg-orange-500' },
  { value: 'done', label: 'Done', color: 'bg-green-500' },
]

onMounted(async () => {
  members.value = await projects.fetchMembers(props.projectId)
  await tickets.fetchByProject(props.projectId)
})

function openCreate() {
  editing.value = null
  errors.value = {}
  showForm.value = true
}

function openEdit(t) {
  editing.value = t
  errors.value = {}
  showForm.value = true
}

async function save(form) {
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) await tickets.update(idOf(editing.value), form)
    else await tickets.create(props.projectId, form)
    showForm.value = false
  } catch (e) {
    errors.value = e.response?.data?.errors || { general: [e.response?.data?.message || 'Error'] }
  } finally {
    saving.value = false
  }
}

async function remove(t) {
  if (!confirm(`Delete ticket "${t.title}"?`)) return
  try {
    await tickets.remove(idOf(t))
  } catch (e) {
    alert(e.response?.data?.message || 'Delete failed')
  }
}
async function moveTo(t, status) {
  if (status === t.status) return
  try {
    await tickets.changeStatus(idOf(t), status)
  } catch (e) {
    alert(e.response?.data?.message || 'Could not change status')
  }
}
// Only the creator sees the Delete button (the server checks it too)
const canDelete = (t) => String(t.creator_id) === String(myId())

const shortDate = (d) => (d ? String(d).slice(0, 10) : '')
</script>

<template>
  <section class="mt-6">
    <div class="mb-4 flex items-center justify-between">
      <h2 class="text-lg font-semibold">Tickets ({{ tickets.tickets.length }})</h2>
      <button @click="openCreate" class="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
        + New ticket
      </button>
    </div>

    <div v-if="showForm" class="mb-6 rounded-lg bg-white p-6 shadow">
      <h3 class="mb-4 font-semibold">{{ editing ? 'Edit ticket' : 'New ticket' }}</h3>
      <TicketForm :ticket="editing" :members="members" :loading="saving" :errors="errors"
                  @submit="save" @cancel="showForm = false" />
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="c in columns" :key="c.value" class="rounded-lg bg-gray-200 p-3">
        <div class="mb-2 flex items-center justify-between">
          <span class="text-sm font-semibold text-gray-700">{{ c.label }}</span>
          <span class="rounded-full px-2 py-0.5 text-xs font-bold text-white" :class="c.color">
            {{ tickets.byStatus(c.value).length }}
          </span>
        </div>

        <div class="space-y-2">
          <div v-for="t in tickets.byStatus(c.value)" :key="idOf(t)" class="rounded bg-white p-3 shadow-sm">
            <RouterLink :to="`/tickets/${idOf(t)}`" class="font-medium text-blue-700 hover:underline">
  {{ t.title }}
</RouterLink>
            <p class="mt-1 line-clamp-2 text-xs text-gray-500">{{ t.description }}</p>
            <p class="mt-2 text-xs text-gray-400">Due: {{ shortDate(t.estimated_date) }}</p>

            <div class="mt-2 flex flex-wrap gap-1">
              <span v-for="a in t.assignees" :key="a.id"
                    class="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] text-blue-700">
                {{ a.first_name }}
              </span>
            </div>
<select :value="t.status" @change="moveTo(t, $event.target.value)"
        class="mt-3 w-full rounded border border-gray-300 px-2 py-1 text-xs">
  <option v-for="col in columns" :key="col.value" :value="col.value">{{ col.label }}</option>
</select>
            <div class="mt-3 flex gap-2">
              <button @click="openEdit(t)" class="rounded border px-2 py-0.5 text-xs hover:bg-gray-50">Edit</button>
              <button v-if="canDelete(t)" @click="remove(t)"
                      class="rounded border border-red-300 px-2 py-0.5 text-xs text-red-600 hover:bg-red-50">
                Delete
              </button>
            </div>
          </div>
          <p v-if="!tickets.byStatus(c.value).length" class="rounded bg-white p-3 text-xs text-gray-400">
            No tickets
          </p>
        </div>
      </div>
    </div>
  </section>
</template>