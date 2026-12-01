import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(sessionStorage.getItem('api_token')))

  useEffect(() => {
    let active = true
    const clear = () => { sessionStorage.removeItem('api_token'); setUser(null); setLoading(false) }
    window.addEventListener('auth:unauthorized', clear)
    if (sessionStorage.getItem('api_token')) {
      api.get('/me').then(({ data }) => { if (active) setUser(data.data ?? data) })
        .catch(() => { if (active) clear() })
        .finally(() => { if (active) setLoading(false) })
    }
    return () => { active = false; window.removeEventListener('auth:unauthorized', clear) }
  }, [])

  async function login(credentials) {
    const { data } = await api.post('/login', credentials)
    sessionStorage.setItem('api_token', data.token)
    setUser(data.user)
  }

  async function register(values) {
    const { data } = await api.post('/register', values)
    sessionStorage.setItem('api_token', data.token)
    setUser(data.user)
  }

  async function logout() {
    try { await api.post('/logout') }
    finally { sessionStorage.removeItem('api_token'); setUser(null) }
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
