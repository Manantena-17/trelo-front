<script setup>
import { reactive, ref, watch } from 'vue'

const props = defineProps({
  project: { type: Object, default: null },
  loading: Boolean,
  errors: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['submit', 'cancel'])

const form = reactive({ title: '', description: '', status: 'active' })

watch(
  () => props.project,
  (p) => {
    form.title = p?.title || ''
    form.description = p?.description || ''
    form.status = p?.status || 'active'
  },
  { immediate: true },
)

const statuses = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'archived', label: 'Archived' },
]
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

    <div>
      <label class="mb-1 block text-sm font-medium">Status</label>
      <select v-model="form.status"
              class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none">
        <option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
      <p v-if="errors.status" class="mt-1 text-sm text-red-600">{{ errors.status[0] }}</p>
    </div>

    <p v-if="errors.general" class="text-sm text-red-600">{{ errors.general[0] }}</p>

    <div class="flex gap-2">
      <button :disabled="loading"
              class="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
        {{ loading ? 'Saving...' : project ? 'Update' : 'Create' }}
      </button>
      <button type="button" @click="emit('cancel')" class="rounded border px-4 py-2 hover:bg-gray-50">
        Cancel
      </button>
    </div>
  </form>
</template>