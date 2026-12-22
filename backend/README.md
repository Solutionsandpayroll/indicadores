# Backend — API del Sistema de Indicadores

API REST construida con **NestJS 11 + TypeScript**. Expone todo el dominio (entregables, clientes, salario variable, quejas, autenticación) bajo el prefijo `/api`. La base de datos es **Supabase (PostgreSQL)** consumida vía `supabase-js` con la `service_role` key (bypasea RLS; la autenticación y el scope por rol los aplica esta API).

Ver el README de la raíz del repositorio para el contexto completo y las reglas de negocio.

## Comandos

```bash
npm install
cp .env.example .env      # completar SUPABASE_URL, SERVICE_ROLE_KEY, JWT_SECRET, FRONTEND_URL, PORT
npm run start:dev         # desarrollo con watch (http://localhost:3000/api)
npm run build && npm run start:prod   # producción (node dist/main)
```

## Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto HTTP (def. 3000) |
| `FRONTEND_URL` | Origen permitido por CORS (URL pública del frontend, sin `/api`) |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Credenciales del proyecto Supabase |
| `JWT_SECRET` | Secreto de firma de tokens |
| `JWT_EXPIRES_IN` | Vigencia del token (def. 8h) |

## Estructura (`src/`)

```
auth/            Login, JWT (passport), guard de roles, cambio de contraseña personal
common/          BaseService/BaseController genéricos, guardas compartidas
supabase/        Inicialización del cliente (transport ws) + migraciones SQL
modules/
  entregables/         Buscar/crear/editar/seguimiento/errores/historial + cálculo de cumplimiento
  entregable-tipos/    Catálogo de conceptos por cliente+indicador
  clientes/            CRUD, accesibles, asignados, "mis clientes" y resumen por período
  usuarios/ grupos/ estatus/ indicadores/ quejas/ otras-variables/
  salario-variable-admin/  Config, valores, casos, Cumplimiento y Resultados de pago
```

## Reglas clave del código

- `buscar()` de entregables es el único lector: aplica filtros server-side (año/mes/cliente/…) y **scope por rol** (analista: lo suyo; líder: lidera ∪ ejecuta; admin: todo).
- El cumplimiento (puntualidad/exactitud, impacto variable, errores) se calcula en vivo — no se persiste.
- Los resultados de salario variable se calculan en vivo desde el cumplimiento; no se guardan.
- Escrituras sensibles protegidas con `@Roles(...)` + guards; los campos marcados `@Exclude()` nunca se serializan hacia afuera.
