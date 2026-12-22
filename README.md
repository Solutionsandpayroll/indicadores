# Sistema de Indicadores — Solutions & Payroll

Plataforma interna de gestión de **entregables** y **salario variable** para el equipo de nómina de Solutions & Payroll. Permite registrar el trabajo mensual por cliente (Plan de Entregables y Exactitud de Cálculos), su seguimiento y aprobación, y calcular automáticamente el impacto en el salario variable de analistas y líderes.

## Funcionalidades principales

- **Entregables** — listado y gestión por período (año/mes), con estados (Asignado → Terminado → Aprobado), cumplimiento calculado, errores internos/de cliente e indicador de impacto en el variable.
- **Mis Clientes** — tablero del período para analistas y líderes: métricas por cliente y acceso directo a su operación.
- **Salario Variable** — configuración de componentes y metas, valores base por empleado, casos especiales, cumplimiento consolidado y resultados de pago calculados en vivo.
- **Catálogo de Entregables** — conceptos por cliente e indicador (creación/edición por líderes y admin).
- **Quejas, Clientes, Grupos, Usuarios, Estatus, Reportes** — módulos de administración y consulta.
- **Guía de Uso** — documentación interna con videos por rol, visible desde la app.

## Roles

| Rol | Puede |
|---|---|
| **Analista** | Ver sus entregables y clientes, registrar resultados, consultar su cumplimiento y resultado de pago |
| **Líder** | Lo anterior para sus clientes asignados + crear/editar/aprobar entregables, gestionar conceptos del catálogo, ver el equipo |
| **Admin** | Todo: usuarios, clientes, grupos, indicadores, quejas, otras variables, configuración del salario |

## Arquitectura

```
backend/          API REST — NestJS + TypeScript (Supabase como PostgreSQL vía supabase-js)
frontend-next/    Web — Next.js (App Router) + TypeScript + Tailwind
migrate/          Scripts Node de migración histórica (validar / importar / utilidades)
scraper/          Scraper (Playwright sobre CDP) de la herramienta legada (ScriptCase)
docs y guías:
  DEPLOYMENT.md            Cómo desplegar (variables, build, migraciones)
  CONTEXTO.md              Contexto del proyecto
  COMANDOS.md              Comandos frecuentes
  MIGRACION_Y_DESPLIEGUE.md / DESPLUEGE_RENDER.md   Historial de decisiones de infra
  PLAN_IMPLEMENTACION.md   Plan de fases
  CUENTAS-USUARIOS.md      Inventario de cuentas (se regenera con migrate/gen-cuentas.js)
  migrate/PROCESO-MIGRACION.md  Proceso mes a mes de la migración de datos
```

## Reglas de negocio (lo importante del dominio)

**Dos indicadores del sistema** — todo el cálculo gira alrededor de ellos:

- **Plan de Entregables** → mide **puntualidad**: cada entregable tiene una fecha de compromiso y una fecha de entrega real; se cumple si se entrega a tiempo.
- **Exactitud de Cálculos** → mide **procesos correctos**: cada entregable compromete una cantidad de procesos (ej: 180 liquidaciones) y se registran los procesados y los errores.

**Estados de un entregable**: `Asignado → Terminado → Aprobado` (+ `Cerrado` administrativo). Solo los **aprobados** computan para el salario variable.

**Errores**: `interno` (causa S&P) y `de cliente`. Regla: al **analista** le descuentan ambos en su exactitud; al **líder** solo los de cliente (su "perspectiva" ignora los internos).

**Impacto variable**: columna que marca si un entregable afecta (`Afecta`) o no (`Sin afectación`) el pago del mes, según incumplimiento/errores.

**Catálogo de conceptos**: cada concepto pertenece a un cliente + indicador. Naming: en Plan el nombre es el entregable tal cual; en Exactitud es `INDICADOR + ENTREGABLE` con sufijo `MENSUAL` o `QUINCENA 1/2`.

**Salario variable**: componentes configurables por rol (peso + meta), valor base por empleado y período, y **casos especiales** (consolidado ponderado de varias cuentas fuente). Los resultados se calculan **en vivo** desde el cumplimiento del período.

**Visibilidad por rol**: el analista ve solo lo que ejecuta; el líder ve lo que lidera/ejecuta y los clientes a los que está asignado (no el portafolio completo de otros líderes); el admin ve todo.

## Modelo de datos (tablas principales)

| Tabla | Qué guarda |
|---|---|
| `usuarios` | Cuentas (rol: Analista/Líder/Admin, bcrypt, flag de contraseña personal) |
| `clientes` / `grupos` | Cartera de clientes y su agrupación |
| `usuario_clientes` | Asignaciones usuario↔cliente (base de la visibilidad) |
| `entregables` | El corazón: período, cliente, líder, responsable, tipo, compromiso y resultado |
| `entregable_tipos` | Catálogo de conceptos por cliente+indicador |
| `indicadores` | Catálogo de indicadores (incluye los 2 del sistema) |
| `entregable_errores` | Errores documentados por entregable (interno/cliente) |
| `entregables_avances` | Seguimientos registrados (fecha/cantidad resultado) |
| `entregables_historial` | Bitácora de cambios de estado |
| `quejas` + `queja_usuarios` | Quejas del período por cliente y usuarios afectados |
| `salario_variable_config` | Componentes del variable por rol (peso/meta) |
| `salario_variable_valores` | Valor base por usuario y año (+ historial) |
| `salario_variable_casos` | Casos especiales consolidados |

## Desarrollo local

Requiere Node.js 20+.

```bash
# Terminal 1 — API (http://localhost:3000/api)
cd backend
npm install
cp .env.example .env        # completar valores de Supabase y JWT
npm run start:dev

# Terminal 2 — Web (http://localhost:3001)
cd frontend-next
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:3000" > .env.local
npm run dev
```

## Base de datos

Supabase (PostgreSQL gestionado). El esquema versionado vive en `backend/supabase/migrations/` (001→014) y se aplica en orden desde el SQL Editor del proyecto. Notas de infraestructura (row limit de PostgREST, RLS) en `DEPLOYMENT.md`.

## Autenticación

JWT propio del backend (`POST /api/auth/login`). Las contraseñas se guardan con bcrypt. El onboarding de empleados usa una contraseña general que el sistema obliga a reemplazar por una personal en el primer ingreso (migraciones 013/014).
