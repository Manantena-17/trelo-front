import { defineStore } from 'pinia'
import api from '@/services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    fullName: (state) =>
      state.user ? `${state.user.first_name} ${state.user.last_name}` : '',
  },

  actions: {
    setSession(user, token) {
      this.user = user
      this.token = token
      localStorage.setItem('user', JSON.stringify(user))
      localStorage.setItem('token', token)
    },

    clearSession() {
      this.user = null
      this.token = null
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    },

    async register(form) {
      const { data } = await api.post('/register', form)
      this.setSession(data.user, data.token)
    },

    async login(form) {
      const { data } = await api.post('/login', form)
      this.setSession(data.user, data.token)
    },

    async logout() {
      try {
        await api.post('/logout')
      } finally {
        this.clearSession()
      }
    },
    async forgotPassword(email) {
  const { data } = await api.post('/forgot-password', { email })
  return data.message
},

async resetPassword(form) {
  const { data } = await api.post('/reset-password', form)
  return data.message
},

async updateProfile(form) {
  const { data } = await api.put('/profile', form)
  this.user = data
  localStorage.setItem('user', JSON.stringify(data))
},
  },
})