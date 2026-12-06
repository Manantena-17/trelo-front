<script setup>
import { onMounted, ref } from 'vue'
import { useCommentsStore } from '@/stores/comments'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({ ticketId: { type: String, required: true } })

const store = useCommentsStore()
const auth = useAuthStore()

const newContent = ref('')
const editingId = ref(null)
const editContent = ref('')
const error = ref('')

const idOf = (c) => c._id || c.id
const myId = () => String(auth.user?.id || auth.user?._id)
// Only the author sees Edit / Delete (the server checks it too)
const isMine = (c) => String(c.author_id) === myId()

onMounted(() => store.fetch(props.ticketId))

async function add() {
  error.value = ''
  try {
    await store.create(props.ticketId, newContent.value)
    newContent.value = ''
  } catch (e) {
    error.value = e.response?.data?.errors?.content?.[0] || 'Could not add comment.'
  }
}

function startEdit(c) {
  editingId.value = idOf(c)
  editContent.value = c.content
}

async function saveEdit(c) {
  error.value = ''
  try {
    await store.update(idOf(c), editContent.value)
    editingId.value = null
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not update comment.'
  }
}

async function remove(c) {
  if (!confirm('Delete this comment?')) return
  try {
    await store.remove(idOf(c))
  } catch (e) {
    error.value = e.response?.data?.message || 'Could not delete comment.'
  }
}

const fmt = (d) => (d ? new Date(d).toLocaleString() : '')
</script>

<template>
  <section class="mt-6 rounded-lg bg-white p-6 shadow">
    <h2 class="mb-4 text-lg font-semibold">Comments ({{ store.comments.length }})</h2>

    <p v-if="!store.comments.length" class="text-sm text-gray-400">No comments yet.</p>

    <ul class="space-y-4">
      <li v-for="c in store.comments" :key="idOf(c)" class="flex gap-3">
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
          {{ (c.author?.first_name?.[0] || '?') + (c.author?.last_name?.[0] || '') }}
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm">
            <span class="font-medium">{{ c.author?.first_name }} {{ c.author?.last_name }}</span>
            <span class="ml-2 text-xs text-gray-400">{{ fmt(c.created_at) }}</span>
          </p>

          <div v-if="editingId === idOf(c)" class="mt-1 space-y-2">
            <textarea v-model="editContent" rows="2"
                      class="w-full rounded border border-gray-300 px-3 py-2"></textarea>
            <div class="flex gap-2">
              <button @click="saveEdit(c)" class="rounded bg-blue-600 px-3 py-1 text-sm text-white">Save</button>
              <button @click="editingId = null" class="rounded border px-3 py-1 text-sm">Cancel</button>
            </div>
          </div>
          <p v-else class="mt-1 whitespace-pre-line text-sm text-gray-700">{{ c.content }}</p>

          <div v-if="isMine(c) && editingId !== idOf(c)" class="mt-1 flex gap-3 text-xs">
            <button @click="startEdit(c)" class="text-blue-600 hover:underline">Edit</button>
            <button @click="remove(c)" class="text-red-600 hover:underline">Delete</button>
          </div>
        </div>
      </li>
    </ul>

    <form @submit.prevent="add" class="mt-5 border-t pt-4">
      <textarea v-model="newContent" rows="2" required placeholder="Write a comment..."
                class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"></textarea>
      <button class="mt-2 rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
        Comment
      </button>
    </form>

    <p v-if="error" class="mt-2 text-sm text-red-600">{{ error }}</p>
  </section>
</template>