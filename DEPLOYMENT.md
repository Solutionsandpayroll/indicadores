# Despliegue — Sistema de Indicadores

Aplicación de dos componentes con base de datos en Supabase (PostgreSQL gestionado):

| Componente | Tecnología | Puerto de desarrollo | Puerto de producción sugerido |
|---|---|---|---|
| Backend (API) | NestJS + TypeScript | 3000 | 3003 (detrás de nginx) |
| Frontend (web) | Next.js + TypeScript | 3001 | 3000 u otro (detrás de nginx) |
| Base de datos | Supabase (Postgres) | — | remoto (no se despliega) |

Requisitos: **Node.js 20+** (probado con 22) y npm en el servidor.

---

## 1. Variables de entorno

### Backend (`backend/.env`)

Copiar de `backend/.env.example`:

| Variable | Obligatoria | Descripción |
|---|---|---|
| `PORT` | No (def. 3000) | Puerto donde Nest expone la API (queda en `http://host:PORT/api`) |
| `FRONTEND_URL` | Sí en producción | Origen permitido por CORS: URL pública del frontend, **sin** `/api` |
| `SUPABASE_URL` | Sí | URL del proyecto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí | Clave service_role (secreta — solo backend) |
| `JWT_SECRET` | Sí | Secreto para firmar tokens (`openssl rand -hex 32`) |
| `JWT_EXPIRES_IN` | No (def. 8h) | Vigencia del token |

### Frontend (`frontend-next/.env.local` en build)

Copiar de `frontend-next/.env.example`:

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL base del backend **sin** `/api` al final (el cliente añade el prefijo). Ej: `https://indicadores.solutionsandpayroll.com` |

> ⚠️ `NEXT_PUBLIC_*` queda embebida en el JS del navegador: nunca poner secretos ahí.
> ⚠️ `NEXT_PUBLIC_API_URL` se lee en **build time**: si cambia, hay que volver a ejecutar `next build`.

---

## 2. Backend

```bash
cd backend
npm install
npm run build          # genera dist/
node dist/main         # o: npm run start:prod
```

- La API queda disponible en `http://localhost:${PORT}/api` (prefijo global `api`).
- Smoke test: `curl http://localhost:3003/api/auth/login -X POST -H "Content-Type: application/json" -d '{"usuario":"x","contrasena":"y"}'` (debe responder 401, no conectar-rechazar).
- Se recomienda un gestor de procesos (pm2, systemd) para mantenerlo vivo.

## 3. Frontend

```bash
cd frontend-next
npm install
npm run build          # next build (usa NEXT_PUBLIC_API_URL del .env.local)
npm run start          # next start (por defecto puerto 3000; ver nota)
```

- Para cambiar el puerto de `next start`: `npm run start -- -p 3000` o variable `PORT`.
- Se recomienda igualmente pm2/systemd + nginx haciendo de proxy.

## 4. Base de datos (migraciones)

Las migraciones SQL viven en `backend/supabase/migrations/` y **deben aplicarse en orden** contra el proyecto Supabase (SQL Editor del dashboard, o `psql`):

```
001_initial_schema
002_entregables_seguimiento
002b_entregable_tipos
003_entregable_tipos_seed
003_salario_variable
004_entregables_avances
004_usuario_clientes
005_quejas
006_nuevo_modelo_indicadores
007_resultados_metrica
008_entregable_errores
009_fix_trigger_historial
010_fase3_valor_anual_casos
011_entregable_codigo
012_ampliar_nombres_tipo
013_password_personal
014_onboarding_passwords
```

Notas de infraestructura Supabase:

- **Row limit**: el proyecto usa PostgREST con `pgrst.db_max_rows` elevado (100000). Si se crea un proyecto Supabase nuevo, aplicar:
  ```sql
  ALTER ROLE authenticator SET pgrst.db_max_rows = 100000;
  NOTIFY pgrst, 'reload config';
  ```
- El backend usa la **service_role key**, que bypasea RLS; las tablas están protegidas con RLS habilitado sin políticas (acceso directo desde el navegador denegado).
- 014 deja a todos los empleados (menos `admin`) en modo "primer ingreso": entran con la contraseña general y la app les fuerza a crear una personal.

## 5. Checklist de despliegue

1. [ ] Crear/copiar `.env` del backend y `.env.local` del frontend.
2. [ ] Aplicar migraciones 001→014 en Supabase (y el row limit si es un proyecto nuevo).
3. [ ] `npm install && npm run build && node dist/main` en backend (bajo pm2/systemd).
4. [ ] `npm install && npm run build && npm run start` en frontend (bajo pm2/systemd).
5. [ ] Nginx: `indicadores.dominio.com → frontend`, y proxy inverso del backend con ruta `/api` (asegurar que `FRONTEND_URL` coincida con el dominio real).
6. [ ] Verificar login admin, listado de entregables y el flujo de primer ingreso de un empleado.
