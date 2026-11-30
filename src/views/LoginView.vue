<script setup>
import { reactive, ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const form = reactive({ email: '', password: '' })
const errors = ref({})
const loading = ref(false)

async function submit() {
  loading.value = true
  errors.value = {}
  try {
    await auth.login(form)
    router.push({ name: 'projects' })
  } catch (e) {
    errors.value = e.response?.data?.errors || { general: [e.response?.data?.message || 'Error'] }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <form @submit.prevent="submit" class="w-full max-w-md space-y-4 rounded-lg bg-white p-8 shadow">
      <h1 class="text-2xl font-bold">Login</h1>

      <div>
        <label class="mb-1 block text-sm font-medium">Email</label>
        <input
          v-model="form.email"
          type="email"
          required
          class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
        />
        <p v-if="errors.email" class="mt-1 text-sm text-red-600">{{ errors.email[0] }}</p>
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium">Password</label>
        <input
          v-model="form.password"
          type="password"
          required
          class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
        />
        <p v-if="errors.password" class="mt-1 text-sm text-red-600">{{ errors.password[0] }}</p>
      </div>

      <div class="text-right">
        <RouterLink to="/forgot-password" class="text-sm text-blue-600 hover:underline">
          Forgot password?
        </RouterLink>
      </div>

      <p v-if="errors.general" class="text-sm text-red-600">{{ errors.general[0] }}</p>

      <button
        :disabled="loading"
        class="w-full rounded bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>

      <p class="text-center text-sm">
        No account?
        <RouterLink to="/register" class="text-blue-600 hover:underline">Register</RouterLink>
      </p>
    </form>
  </div>
</template>