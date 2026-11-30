<script setup>
import { reactive, ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const form = reactive({
  last_name: '',
  first_name: '',
  phone: '',
  email: '',
  password: '',
  password_confirmation: '',
})
const errors = ref({})
const loading = ref(false)

async function submit() {
  loading.value = true
  errors.value = {}
  try {
    await auth.register(form)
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
      <h1 class="text-2xl font-bold">Create an account</h1>

      <div v-for="field in [
        { key: 'last_name', label: 'Last name', type: 'text' },
        { key: 'first_name', label: 'First name', type: 'text' },
        { key: 'phone', label: 'Phone number', type: 'tel' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'password', label: 'Password', type: 'password' },
        { key: 'password_confirmation', label: 'Confirm password', type: 'password' },
      ]" :key="field.key">
        <label class="mb-1 block text-sm font-medium">{{ field.label }}</label>
        <input
          v-model="form[field.key]"
          :type="field.type"
          required
          class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
        />
        <p v-if="errors[field.key]" class="mt-1 text-sm text-red-600">{{ errors[field.key][0] }}</p>
      </div>

      <p v-if="errors.general" class="text-sm text-red-600">{{ errors.general[0] }}</p>

      <button
        :disabled="loading"
        class="w-full rounded bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {{ loading ? 'Creating...' : 'Register' }}
      </button>

      <p class="text-center text-sm">
        Already have an account?
        <RouterLink to="/login" class="text-blue-600 hover:underline">Login</RouterLink>
      </p>
    </form>
  </div>
</template>