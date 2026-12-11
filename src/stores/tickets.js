import { defineStore } from 'pinia'
import api from '@/services/api'

export const useTicketsStore = defineStore('tickets', {
  state: () => ({
    tickets: [],
    loading: false,
  }),

  getters: {
    // Tickets of one column (status)
    byStatus: (state) => (status) => state.tickets.filter((t) => t.status === status),
  },

  actions: {
    async fetchByProject(projectId) {
      this.loading = true
      try {
        const { data } = await api.get(`/projects/${projectId}/tickets`)
        this.tickets = data
      } finally {
        this.loading = false
      }
    },

    async create(projectId, form) {
      const { data } = await api.post(`/projects/${projectId}/tickets`, form)
      this.tickets.unshift(data)
      return data
    },

    async update(id, form) {
      const { data } = await api.put(`/tickets/${id}`, form)
      const i = this.tickets.findIndex((t) => (t._id || t.id) === id)
      if (i !== -1) this.tickets[i] = data
      return data
    },

    async remove(id) {
      await api.delete(`/tickets/${id}`)
      this.tickets = this.tickets.filter((t) => (t._id || t.id) !== id)
    },
    async changeStatus(id, status) {
  const { data } = await api.patch(`/tickets/${id}/status`, { status })
  const i = this.tickets.findIndex((t) => (t._id || t.id) === id)
  if (i !== -1) this.tickets[i] = data
  return data
},
  },
})