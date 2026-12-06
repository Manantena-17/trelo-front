import { defineStore } from 'pinia'
import api from '@/services/api'

export const useCommentsStore = defineStore('comments', {
  state: () => ({ comments: [] }),

  actions: {
    async fetch(ticketId) {
      const { data } = await api.get(`/tickets/${ticketId}/comments`)
      this.comments = data
    },

    async create(ticketId, content) {
      const { data } = await api.post(`/tickets/${ticketId}/comments`, { content })
      this.comments.push(data)
    },

    async update(id, content) {
      const { data } = await api.put(`/comments/${id}`, { content })
      const i = this.comments.findIndex((c) => (c._id || c.id) === id)
      if (i !== -1) this.comments[i] = data
    },  

    async remove(id) {
      await api.delete(`/comments/${id}`)
      this.comments = this.comments.filter((c) => (c._id || c.id) !== id)
    },
  },
})