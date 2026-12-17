'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { api } from '@/lib/api'

interface UsuarioSession {
  id: number
  usuario: string
  nombre: string
  es_admin: boolean
  cargo_id: number
  grupo_id: number | null
  rol: string
  password_personal?: boolean
}

interface AuthContextValue {
  usuario: UsuarioSession | null
  isAuthenticated: boolean
  hydrated: boolean
  login: (usuario: string, contrasena: string) => Promise<void>
  logout: () => void
  marcarPasswordPersonal: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioSession | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('usuario')
      if (raw) setUsuario(JSON.parse(raw) as UsuarioSession)
    } catch { /* ignorar */ }
    setHydrated(true)
  }, [])

  const login = useCallback(async (usuarioStr: string, contrasena: string) => {
    const { data } = await api.post<{ access_token: string; usuario: UsuarioSession }>(
      '/auth/login',
      { usuario: usuarioStr, contrasena },
    )
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('usuario', JSON.stringify(data.usuario))
    setUsuario(data.usuario)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }, [])

  const marcarPasswordPersonal = useCallback(() => {
    setUsuario((u) => {
      if (!u) return u
      const next = { ...u, password_personal: true }
      localStorage.setItem('usuario', JSON.stringify(next))
      return next
    })
  }, [])

  return (
    <AuthContext.Provider value={{ usuario, isAuthenticated: !!usuario, hydrated, login, logout, marcarPasswordPersonal }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
