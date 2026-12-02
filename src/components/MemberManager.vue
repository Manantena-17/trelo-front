<script setup>
import { computed, onMounted, ref } from 'vue'
import { useProjectsStore } from '@/stores/projects'

const props = defineProps({
  projectId: { type: String, required: true },
  myRole: { type: String, required: true }, // owner | admin | team
})

const store = useProjectsStore()
const members = ref([])
const email = ref('')
const role = ref('team')
const error = ref('')
const success = ref('')
const loading = ref(false)

const canAddAdmin = computed(() => props.myRole === 'owner')
const canAddTeam = computed(() => props.myRole === 'owner' || props.myRole === 'admin')

const badge = {
  owner: 'bg-purple-100 text-purple-700',
  admin: 'bg-blue-100 text-blue-700',
  team: 'bg-gray-200 text-gray-700',
}

// Owner removes admins and teams, admins remove teams only, nobody removes the owner
function canRemove(m) {
  if (m.role === 'owner') return false
  if (m.role === 'admin') return props.myRole === 'owner'
  return canAddTeam.value
}

onMounted(async () => {
  members.value = await store.fetchMembers(props.projectId)
})

async function add() {
  loading.value = true
  error.value = ''
  success.value = ''
  try {
    members.value = await store.addMember(props.projectId, role.value, email.value)
    success.value = `${email.value} added as ${role.value}.`
    email.value = ''
  } catch (e) {
    error.value =
      e.response?.data?.errors?.email?.[0] || e.response?.data?.message || 'Something went wrong.'
  } finally {
    loading.value = false
  }
}

async function remove(m) {
  if (!confirm(`Remove ${m.first_name} ${m.last_name} from this project?`)) return
  error.value = ''
  success.value = ''
  try {
    members.value = await store.removeMember(props.projectId, m.role, m.id)
  } catch (e) {
    error.value = e.response?.data?.message || 'Remove failed.'
  }
}
</script>

<template>
  <section class="mt-6 rounded-lg bg-white p-6 shadow">
    <h2 class="mb-4 text-lg font-semibold">Members ({{ members.length }})</h2>

    <ul class="divide-y">
      <li v-for="m in members" :key="m.id" class="flex items-center justify-between gap-3 py-2">
        <div class="flex items-center gap-3">
          <span class="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
            {{ (m.first_name?.[0] || '') + (m.last_name?.[0] || '') }}
          </span>
          <div>
            <p class="text-sm font-medium">{{ m.first_name }} {{ m.last_name }}</p>
            <p class="text-xs text-gray-500">{{ m.email }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="rounded px-2 py-0.5 text-xs font-medium" :class="badge[m.role]">{{ m.role }}</span>
          <button v-if="canRemove(m)" @click="remove(m)"
                  class="rounded border border-red-300 px-2 py-0.5 text-xs text-red-600 hover:bg-red-50">
            Remove
          </button>
        </div>
      </li>
    </ul>

    <!-- Hidden for simple team members -->
    <form v-if="canAddTeam" @submit.prevent="add" class="mt-5 flex flex-wrap gap-2 border-t pt-4">
      <input v-model="email" type="email" required placeholder="Email of a registered user"
             class="min-w-0 flex-1 rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" />
      <select v-model="role" class="rounded border border-gray-300 px-3 py-2">
        <option value="team">Team</option>
        <option v-if="canAddAdmin" value="admin">Admin</option>
      </select>
      <button :disabled="loading"
              class="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
        {{ loading ? 'Adding...' : 'Add' }}
      </button>
    </form>

    <p v-if="success" class="mt-3 rounded bg-green-50 p-2 text-sm text-green-700">{{ success }}</p>
    <p v-if="error" class="mt-3 text-sm text-red-600">{{ error }}</p>
  </section>
</template>