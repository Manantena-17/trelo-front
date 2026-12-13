<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const email = ref('')
const message = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  loading.value = true
  message.value = ''
  error.value = ''
  try {
    const res = await auth.forgotPassword(email.value)
    message.value = res.message + ' Check your mailbox (and spam).'
  } catch (e) {
    error.value = e.response?.data?.errors?.email?.[0] || 'Something went wrong.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <form @submit.prevent="submit" class="w-full max-w-md space-y-4 rounded-lg bg-white p-8 shadow">
      <h1 class="text-2xl font-bold">Forgot password</h1>
      <p class="text-sm text-gray-600">Enter your email and we will send you a reset link.</p>

      <input
        v-model="email"
        type="email"
        required
        placeholder="Email"
        class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
      />

      <p v-if="message" class="rounded bg-green-50 p-2 text-sm text-green-700">{{ message }}</p>
      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <button
        :disabled="loading"
        class="w-full rounded bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {{ loading ? 'Sending...' : 'Send reset link' }}
      </button>

      <p class="text-center text-sm">
        <RouterLink to="/login" class="text-blue-600 hover:underline">Back to login</RouterLink>
      </p>
    </form>
  </div>
</template>