import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('api_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && !['/login', '/register'].includes(error.config?.url)) {
    sessionStorage.removeItem('api_token')
    window.dispatchEvent(new Event('auth:unauthorized'))
  }
  return Promise.reject(error)
})

export default api
