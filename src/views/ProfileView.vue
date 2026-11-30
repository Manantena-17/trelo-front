<script setup>
import { reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const form = reactive({
  last_name: auth.user?.last_name || '',
  first_name: auth.user?.first_name || '',
  phone: auth.user?.phone || '',
  email: auth.user?.email || '',
  current_password: '',
  password: '',
  password_confirmation: '',
})
const errors = ref({})
const success = ref('')
const loading = ref(false)

async function submit() {
  loading.value = true
  errors.value = {}
  success.value = ''
  try {
    await auth.updateProfile(form)
    form.current_password = ''
    form.password = ''
    form.password_confirmation = ''
    success.value = 'Profile updated successfully.'
  } catch (e) {
    errors.value = e.response?.data?.errors || { general: ['Something went wrong.'] }
  } finally {
    loading.value = false
  }
}

const fields = [
  { key: 'last_name', label: 'Last name', type: 'text', required: true },
  { key: 'first_name', label: 'First name', type: 'text', required: true },
  { key: 'phone', label: 'Phone number', type: 'tel', required: true },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'current_password', label: 'Current password (only to change it)', type: 'password', required: false },
  { key: 'password', label: 'New password', type: 'password', required: false },
  { key: 'password_confirmation', label: 'Confirm new password', type: 'password', required: false },
]
</script>

<template>
  <div class="mx-auto max-w-lg p-6">
    <form @submit.prevent="submit" class="space-y-4 rounded-lg bg-white p-8 shadow">
      <h1 class="text-2xl font-bold">My profile</h1>

      <div v-for="f in fields" :key="f.key">
        <label class="mb-1 block text-sm font-medium">{{ f.label }}</label>
        <input
          v-model="form[f.key]"
          :type="f.type"
          :required="f.required"
          class="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
        />
        <p v-if="errors[f.key]" class="mt-1 text-sm text-red-600">{{ errors[f.key][0] }}</p>
      </div>

      <p v-if="success" class="rounded bg-green-50 p-2 text-sm text-green-700">{{ success }}</p>
      <p v-if="errors.general" class="text-sm text-red-600">{{ errors.general[0] }}</p>

      <button
        :disabled="loading"
        class="w-full rounded bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {{ loading ? 'Saving...' : 'Save changes' }}
      </button>
    </form>
  </div>
</template>