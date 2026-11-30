<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = reactive({
  token: route.query.token || '',
  email: route.query.email || '',
  password: '',
  password_confirmation: '',
})
const errors = ref({})
const loading = ref(false)

async function submit() {
  loading.value = true
  errors.value = {}
  try {
    await auth.resetPassword(form)
    router.push({ name: 'login' })
  } catch (e) {
    errors.value = e.response?.data?.errors || { general: ['Something went wrong.'] }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <form @submit.prevent="submit" class="w-full max-w-md space-y-4 rounded-lg bg-white p-8 shadow">
      <h1 class="text-2xl font-bold">Reset password</h1>

      <input
        v-model="form.password"
        type="password"
        required
        placeholder="New password"
        class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
      />
      <p v-if="errors.password" class="text-sm text-red-600">{{ errors.password[0] }}</p>

      <input
        v-model="form.password_confirmation"
        type="password"
        required
        placeholder="Confirm new password"
        class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
      />

      <p v-if="errors.token" class="text-sm text-red-600">{{ errors.token[0] }}</p>
      <p v-if="errors.general" class="text-sm text-red-600">{{ errors.general[0] }}</p>

      <button
        :disabled="loading"
        class="w-full rounded bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {{ loading ? 'Saving...' : 'Reset password' }}
      </button>
    </form>
  </div>
</template>