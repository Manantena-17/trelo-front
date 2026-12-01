<script setup>
import { onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useProjectsStore } from '@/stores/projects'
import ProjectForm from '@/components/ProjectForm.vue'

const store = useProjectsStore()

const filter = ref('')
const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const errors = ref({})

onMounted(() => store.fetchAll())
watch(filter, (v) => store.fetchAll(v))

const statusStyle = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-yellow-100 text-yellow-700',
  archived: 'bg-gray-200 text-gray-600',
}

const idOf = (p) => p._id || p.id

function openCreate() {
  editing.value = null
  errors.value = {}
  showForm.value = true
}

function openEdit(p) {
  editing.value = p
  errors.value = {}
  showForm.value = true
}

async function save(form) {
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) await store.update(idOf(editing.value), form)
    else await store.create(form)
    showForm.value = false
  } catch (e) {
    errors.value = e.response?.data?.errors || { general: [e.response?.data?.message || 'Error'] }
  } finally {
    saving.value = false
  }
}

async function remove(p) {
  if (!confirm(`Delete project "${p.title}"? This cannot be undone.`)) return
  try {
    await store.remove(idOf(p))
  } catch (e) {
    alert(e.response?.data?.message || 'Delete failed')
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl p-6">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">My projects</h1>
      <div class="flex items-center gap-3">
        <select v-model="filter" class="rounded border border-gray-300 px-3 py-2">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
        <button @click="openCreate" class="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
          + New project
        </button>
      </div>
    </div>

    <div v-if="showForm" class="mb-6 rounded-lg bg-white p-6 shadow">
      <h2 class="mb-4 text-lg font-semibold">{{ editing ? 'Edit project' : 'New project' }}</h2>
      <ProjectForm :project="editing" :loading="saving" :errors="errors"
                   @submit="save" @cancel="showForm = false" />
    </div>

    <p v-if="store.loading" class="text-gray-500">Loading...</p>
    <p v-else-if="!store.projects.length" class="rounded-lg bg-white p-6 text-gray-500 shadow">
      No project yet. Create your first one.
    </p>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="p in store.projects" :key="idOf(p)" class="flex flex-col rounded-lg bg-white p-5 shadow">
        <div class="mb-2 flex items-start justify-between gap-2">
          <RouterLink :to="`/projects/${idOf(p)}`" class="text-lg font-semibold text-blue-700 hover:underline">
            {{ p.title }}
          </RouterLink>
          <span class="rounded px-2 py-0.5 text-xs font-medium" :class="statusStyle[p.status]">
            {{ p.status }}
          </span>
        </div>
        <p class="mb-3 line-clamp-3 flex-1 text-sm text-gray-600">{{ p.description }}</p>
        <p class="mb-3 text-xs text-gray-400">Your role: {{ p.my_role }}</p>

        <div class="flex gap-2">
          <button v-if="p.my_role === 'owner' || p.my_role === 'admin'" @click="openEdit(p)"
                  class="rounded border px-3 py-1 text-sm hover:bg-gray-50">Edit</button>
          <button v-if="p.my_role === 'owner'" @click="remove(p)"
                  class="rounded border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>