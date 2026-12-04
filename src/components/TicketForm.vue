<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  ticket: { type: Object, default: null },
  members: { type: Array, default: () => [] },
  loading: Boolean,
  errors: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['submit', 'cancel'])

const form = reactive({
  title: '',
  description: '',
  status: 'todo',
  estimated_date: '',
  assignee_ids: [],
})

// Fill the form when editing, reset when creating
watch(
  () => props.ticket,
  (t) => {
    form.title = t?.title || ''
    form.description = t?.description || ''
    form.status = t?.status || 'todo'
    // <input type="date"> needs YYYY-MM-DD
    form.estimated_date = t?.estimated_date ? String(t.estimated_date).slice(0, 10) : ''
    form.assignee_ids = [...(t?.assignee_ids || [])]
  },
  { immediate: true },
)

const statuses = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'in_review', label: 'In review' },
  { value: 'done', label: 'Done' },
]

function toggle(id) {
  const i = form.assignee_ids.indexOf(id)
  if (i === -1) form.assignee_ids.push(id)
  else form.assignee_ids.splice(i, 1)
}
</script>

<template>
  <form @submit.prevent="emit('submit', { ...form })" class="space-y-4">
    <div>
      <label class="mb-1 block text-sm font-medium">Title</label>
      <input v-model="form.title" required
             class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
      <p v-if="errors.title" class="mt-1 text-sm text-red-600">{{ errors.title[0] }}</p>
    </div>

    <div>
      <label class="mb-1 block text-sm font-medium">Description</label>
      <textarea v-model="form.description" rows="3" required
                class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"></textarea>
      <p v-if="errors.description" class="mt-1 text-sm text-red-600">{{ errors.description[0] }}</p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label class="mb-1 block text-sm font-medium">Status</label>
        <select v-model="form.status" class="w-full rounded border border-gray-300 px-3 py-2">
          <option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
      </div>
      <div>
        <label class="mb-1 block text-sm font-medium">Estimated date</label>
        <input v-model="form.estimated_date" type="date" required
               class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
        <p v-if="errors.estimated_date" class="mt-1 text-sm text-red-600">{{ errors.estimated_date[0] }}</p>
      </div>
    </div>

    <div>
      <label class="mb-1 block text-sm font-medium">Assignees</label>
      <div class="flex flex-wrap gap-2">
        <button v-for="m in members" :key="m.id" type="button" @click="toggle(m.id)"
                class="rounded-full border px-3 py-1 text-sm"
                :class="form.assignee_ids.includes(m.id)
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-300 hover:bg-gray-50'">
          {{ m.first_name }} {{ m.last_name }}
        </button>
      </div>
      <p v-if="errors.assignee_ids" class="mt-1 text-sm text-red-600">{{ errors.assignee_ids[0] }}</p>
    </div>

    <p v-if="errors.general" class="text-sm text-red-600">{{ errors.general[0] }}</p>

    <div class="flex gap-2">
      <button :disabled="loading"
              class="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
        {{ loading ? 'Saving...' : ticket ? 'Update' : 'Create' }}
      </button>
      <button type="button" @click="emit('cancel')" class="rounded border px-4 py-2 hover:bg-gray-50">
        Cancel
      </button>
    </div>
  </form>
</template>