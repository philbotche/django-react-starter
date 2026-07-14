import { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

function readImpersonation() {
  try { return JSON.parse(localStorage.getItem('impersonation')) } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [impersonation, setImpersonation] = useState(readImpersonation)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      api.get('/accounts/me/')
        .then(({ data }) => setUser(data))
        .catch(() => {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (username, password) => {
    const { data } = await api.post('/token/', { username, password })
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    const me = await api.get('/accounts/me/')
    setUser(me.data)
    return me.data
  }

  const register = async (payload) => {
    await api.post('/accounts/register/', payload)
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('impersonation')
    setUser(null)
    setImpersonation(null)
  }

  const startImpersonation = async (targetUserId) => {
    const { data } = await api.post(`/accounts/admin/users/${targetUserId}/impersonate/`)
    const session = {
      adminAccess:   localStorage.getItem('access_token'),
      adminRefresh:  localStorage.getItem('refresh_token'),
      adminUser:     user,
      targetUser:    data.user,
    }
    localStorage.setItem('impersonation', JSON.stringify(session))
    localStorage.setItem('access_token',  data.access)
    localStorage.setItem('refresh_token', data.refresh)
    setImpersonation(session)
    setUser(data.user)
  }

  const stopImpersonation = () => {
    if (!impersonation) return
    localStorage.setItem('access_token',  impersonation.adminAccess)
    localStorage.setItem('refresh_token', impersonation.adminRefresh)
    localStorage.removeItem('impersonation')
    setUser(impersonation.adminUser)
    setImpersonation(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, impersonation, startImpersonation, stopImpersonation }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
