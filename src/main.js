import './assets/main.css'
import api from '@/services/api'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
const healthUrl = new URL('health', `${api.defaults.baseURL.replace(/\/+$/, '')}/`).toString()
api.get(healthUrl)
  .then(({ data }) => console.log('✅ Backend & DB:', data.message, '| DB:', data.database))
  .catch((e) => console.error('❌ Backend or DB unreachable:', e.response?.data?.message || e.message))