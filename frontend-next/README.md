# Frontend — Web del Sistema de Indicadores

Interfaz construida con **Next.js (App Router) + TypeScript + Tailwind**. Consume la API Nest vía axios (`lib/api.ts`). Ver el README de la raíz del repositorio para contexto y reglas de negocio.

## Comandos

```bash
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:3000" > .env.local   # sin /api al final: se añade solo
npm run dev      # http://localhost:3001
npm run build    # producción (NEXT_PUBLIC_* se congela en build)
npm run start
```

## Estructura

```
app/
  login/                    Pantalla de acceso
  (dashboard)/
    layout.tsx              Shell: sidebar + topbar + modal forzado de primera contraseña
    dashboard/
      page.tsx              Home por período (KPIs, pendientes, equipo, clientes)
      entregables/          Listado + modal crear/editar + seguimiento + errores
      mis-clientes/         Tablero de clientes del período (analista/líder)
      salario-variable/     Config, valores, casos, Cumplimiento y Resultados
      clientes/ grupos/ usuarios/ estatus/ indicadores/ entregable-tipos/
      quejas/ otras-variables/ reportes/ guia/
components/
  layout/                   Sidebar (filtrado por rol) y Topbar
  ui/                       DataTable, Modal, FormField, badges, etc.
  auth/                     ForcedPasswordModal
context/                    AuthContext (sesión JWT), ToastContext
lib/                        api.ts (axios + token), helpers
```

## Convenciones

- **Sesión**: JWT en `localStorage`; el interceptor lo inyecta en cada request. El rol (`usuario.rol`) controla qué se muestra: las acciones que el backend restringe también se ocultan en la UI.
- **Primera contraseña**: si `usuario.password_personal === false`, el layout bloquea la app hasta crear la clave personal.
- **Períodos**: año/mes viajan como query params a la API; las redirecciones entre módulos se pasan filtros por URL (`/dashboard/entregables?anio=...&mes=...&cliente_id=...`).
- **Datos**: TanStack Query con `queryKey` incluyendo los filtros; mutaciones invalidan por clave.
- **Estilo**: tokens CSS (`--color-*`), componentes propios (sin librería de UI), recharts para gráficos, framer-motion para animaciones, lucide-react para íconos.
