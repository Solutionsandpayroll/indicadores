'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { KeyRound, LogOut, ShieldCheck } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { easeOut } from '@/lib/easing'

export default function ForcedPasswordModal() {
  const { usuario, marcarPasswordPersonal, logout } = useAuth()
  const [nueva, setNueva] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function guardar() {
    setError('')
    if (nueva.length < 6) { setError('La contraseña debe tener al menos 6 caracteres'); return }
    if (nueva !== confirmar) { setError('Las contraseñas no coinciden'); return }
    setGuardando(true)
    try {
      await api.post('/auth/cambiar-password', { nueva })
      marcarPasswordPersonal()
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'No se pudo guardar la contraseña')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ backgroundColor: 'oklch(10% 0.02 260 / 92%)' }}>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: easeOut }}
        className="w-full max-w-md rounded-2xl p-7"
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: '0 24px 64px oklch(0% 0 0 / 45%)' }}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-primary-muted)', color: 'var(--color-primary)' }}>
            <KeyRound size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--color-ink)', letterSpacing: '-0.02em' }}>Primera entrada: crea tu contraseña</h2>
            <p className="text-[11px]" style={{ color: 'var(--color-ink-muted)' }}>Hola {usuario?.nombre?.split(' ')[0]} — define tu clave personal para continuar</p>
          </div>
        </div>

        <p className="text-xs leading-relaxed mb-5" style={{ color: 'var(--color-ink-muted)' }}>
          Estás usando la contraseña general de la empresa. Para poder usar la plataforma necesitas
          crear una <strong style={{ color: 'var(--color-ink)' }}>contraseña personal</strong> — a partir de ahora
          entrarás con ella y nadie más podrá acceder con tu usuario.
        </p>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--color-ink-muted)' }}>Contraseña nueva (mínimo 6 caracteres)</label>
            <input type="password" value={nueva} onChange={(e) => setNueva(e.target.value)} autoFocus
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{ backgroundColor: 'oklch(100% 0 0 / 4%)', border: '1px solid var(--color-border)', color: 'var(--color-ink)' }} />
          </div>
          <div>
            <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--color-ink-muted)' }}>Confirmar contraseña</label>
            <input type="password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') guardar() }}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{ backgroundColor: 'oklch(100% 0 0 / 4%)', border: '1px solid var(--color-border)', color: 'var(--color-ink)' }} />
          </div>
        </div>

        {error && (
          <p className="text-xs mt-3 font-medium" style={{ color: 'oklch(52% 0.22 15)' }}>{error}</p>
        )}

        <button onClick={guardar} disabled={guardando || !nueva || !confirmar}
          className="w-full mt-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, oklch(42% 0.16 262) 100%)' }}>
          <ShieldCheck size={15} />
          {guardando ? 'Guardando…' : 'Crear contraseña y entrar'}
        </button>

        <button onClick={logout} className="w-full mt-2 py-2 rounded-xl text-[11px] cursor-pointer hover:bg-white/5 transition-colors"
          style={{ color: 'var(--color-ink-subtle)' }}>
          <LogOut size={11} className="inline mr-1" />Salir sin cambiar
        </button>
      </motion.div>
    </div>
  )
}
