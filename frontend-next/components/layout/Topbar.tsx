'use client'

import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Home',
  '/dashboard/clientes': 'Clientes',
  '/dashboard/mis-clientes': 'Mis Clientes',
  '/dashboard/grupos': 'Grupos',
  '/dashboard/entregables': 'Entregables',
  '/dashboard/reportes': 'Reportes',
  '/dashboard/entregable-tipos': 'Catálogo Entregables',
  '/dashboard/indicadores': 'Indicadores',
  '/dashboard/quejas': 'Quejas',
  '/dashboard/otras-variables': 'Otras Variables',
  '/dashboard/salario-variable': 'Salario Variable',
  '/dashboard/guia': 'Guía de Uso',
  '/dashboard/usuarios': 'Usuarios',
  '/dashboard/estatus': 'Estatus',
}

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname()
  const title = PAGE_TITLES[pathname] ?? 'Dashboard'

  return (
    <header
      className="h-14 shrink-0 flex items-center px-4 lg:px-8"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
      }}
    >
      <button
        onClick={onMenu}
        aria-label="Abrir menú"
        className="lg:hidden p-2 -ml-1 mr-2 rounded-lg cursor-pointer hover:bg-white/5 transition-colors"
        style={{ color: 'var(--color-ink-muted)' }}
      >
        <Menu size={18} />
      </button>
      <h1
        className="text-[15px] font-semibold tracking-tight truncate"
        style={{ color: 'var(--color-ink)' }}
      >
        {title}
      </h1>
    </header>
  )
}
