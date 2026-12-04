import { defineStore } from 'pinia'
import api from '@/services/api'

export const useProjectsStore = defineStore('projects', {
  state: () => ({
    projects: [],
    current: null,
    loading: false,
  }),

  actions: {
   async fetchAll(status = '') {
  this.loading = true
  try {
    const { data } = await api.get('/projects', { params: status ? { status } : {} })
    this.projects = data
  } catch (e) {
    const d = e.response?.data
    console.log('PROJECTS ERROR:', d?.message, '|', d?.exception, '|', d?.file, d?.line)
    throw e
  } finally {
    this.loading = false
  }
},

    async fetchOne(id) {
      const { data } = await api.get(`/projects/${id}`)
      this.current = data
      return data
    },

    async create(form) {
      const { data } = await api.post('/projects', form)
      this.projects.unshift(data)
      return data
    },

    async update(id, form) {
      const { data } = await api.put(`/projects/${id}`, form)
      const i = this.projects.findIndex((p) => p._id === id || p.id === id)
      if (i !== -1) this.projects[i] = data
      if (this.current && (this.current._id === id || this.current.id === id)) this.current = data
      return data
    },

    async remove(id) {
      await api.delete(`/projects/${id}`)
      this.projects = this.projects.filter((p) => p._id !== id && p.id !== id)
    },
    async fetchMembers(projectId) {
  const { data } = await api.get(`/projects/${projectId}/members`)
  return data
},

async addMember(projectId, role, email) {
  const path = role === 'admin' ? 'admins' : 'teams'
  const { data } = await api.post(`/projects/${projectId}/${path}`, { email })
  return data
},

async removeMember(projectId, role, userId) {
  const path = role === 'admin' ? 'admins' : 'teams'
  const { data } = await api.delete(`/projects/${projectId}/${path}/${userId}`)
  return data
},
  },
})