'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  BookOpen, Video, CircleDot, DollarSign, AlertTriangle, ClipboardCheck, Tags, PlayCircle,
  PenSquare, CheckCircle2, Building2,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { easeOut } from '@/lib/easing'

/** Videos de YouTube (analista / líder). Admin ve ambos. */
const VIDEO_ANALISTA = 'pkJ2_JQe9gU'
const VIDEO_LIDER = 'h4bA0W7ua3k'

function VideoCard({ videoId, titulo, descripcion }: { videoId: string; titulo: string; descripcion: string }) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
      <div className="aspect-video w-full">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}`}
          title={titulo}
          className="w-full h-full"
          style={{ border: 0 }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <div className="p-4">
        <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-ink)' }}>
          <PlayCircle size={15} style={{ color: 'var(--color-primary)' }} /> {titulo}
        </h3>
        <p className="text-xs mt-1" style={{ color: 'var(--color-ink-muted)' }}>{descripcion}</p>
      </div>
    </div>
  )
}

function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap"
      style={{ backgroundColor: `${color}22`, color }}>
      {children}
    </span>
  )
}

function Seccion({ icon: Icon, titulo, children }: {
  icon: React.ElementType; titulo: string; children: React.ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, ease: easeOut }}
      className="rounded-2xl p-6"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
    >
      <h2 className="text-base font-bold flex items-center gap-2.5 mb-4" style={{ color: 'var(--color-ink)', letterSpacing: '-0.02em' }}>
        <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--color-primary-muted)', color: 'var(--color-primary)' }}>
          <Icon size={16} />
        </span>
        {titulo}
      </h2>
      <div className="space-y-3 text-[13px] leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
        {children}
      </div>
    </motion.section>
  )
}

function FilaExplicacion({ badge, texto }: { badge: React.ReactNode; texto: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-1.5" style={{ borderBottom: '1px solid var(--color-border)' }}>
      <span className="w-36 shrink-0 pt-0.5">{badge}</span>
      <span>{texto}</span>
    </div>
  )
}

export default function GuiaPage() {
  const { usuario } = useAuth()
  const rol = usuario?.rol
  const esAdmin = rol === 'Admin'
  const esLider = rol === 'Lider'
  const esAnalista = rol === 'Analista'

  // Al abrir la guía, el banner de la Home deja de mostrarse
  useEffect(() => { localStorage.setItem('guia_vista', '1') }, [])

  return (
    <div className="max-w-6xl space-y-5">
      <div className="mb-2">
        <h1 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: 'var(--color-ink)', letterSpacing: '-0.04em' }}>
          <BookOpen size={22} style={{ color: 'var(--color-primary)' }} /> Guía de uso
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
          Todo lo que necesitas saber para usar la plataforma, según tu rol ({rol}).
        </p>
      </div>

      {/* ── Videos ── */}
      <Seccion icon={Video} titulo="Videos de introducción">
        <p className="mb-2">Mirá el video correspondiente a tu rol: muestra el flujo completo de trabajo en la plataforma.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(esAnalista || esAdmin) && (
            <VideoCard videoId={VIDEO_ANALISTA} titulo="Para Analistas"
              descripcion="Cómo ver tus entregables, registrar resultados y consultar tu cumplimiento." />
          )}
          {(esLider || esAdmin) && (
            <VideoCard videoId={VIDEO_LIDER} titulo="Para Líderes"
              descripcion="Cómo gestionar tus clientes, registrar seguimientos, aprobar y crear conceptos." />
          )}
        </div>
      </Seccion>

      {/* ── Estados ── */}
      <Seccion icon={CircleDot} titulo="Estados de un entregable">
        <p>Cada entregable del mes avanza por estos estados. El flujo normal es: <strong style={{ color: 'var(--color-ink)' }}>Asignado → Terminado → Aprobado</strong>.</p>
        <FilaExplicacion
          badge={<Badge color="oklch(70% 0.16 65)">Asignado</Badge>}
          texto="El líder creó el entregable con su fecha o cantidad de compromiso. Todavía no tiene resultado registrado: está pendiente." />
        <FilaExplicacion
          badge={<Badge color="oklch(48% 0.13 240)">Terminado</Badge>}
          texto="El analista registró el resultado (fecha de entrega real o cantidad procesada). Falta que el líder lo revise." />
        <FilaExplicacion
          badge={<Badge color="oklch(56% 0.18 145)">Aprobado</Badge>}
          texto="El líder verificó y aprobó el resultado. Solo los entregables aprobados computan para el salario variable del mes." />
        <FilaExplicacion
          badge={<Badge color="oklch(60% 0.02 252)">Cerrado</Badge>}
          texto="Estado administrativo para períodos ya finalizados. No se usa en el día a día." />
      </Seccion>

      {/* ── Registrar trabajo (analista) ── */}
      {(esAnalista || esAdmin) && (
        <Seccion icon={PenSquare} titulo="Cómo registras tu trabajo (Analista)">
          <p>Cuando terminas un entregable del mes, registrás el resultado desde <strong style={{ color: 'var(--color-ink)' }}>Entregables → botón de seguimiento</strong> de esa fila:</p>
          <p>• <strong style={{ color: 'var(--color-ink)' }}>Plan de Entregables:</strong> indicá la <strong style={{ color: 'var(--color-ink)' }}>fecha de entrega real</strong>. Si es posterior a la fecha de compromiso, el sistema lo marca como entregado con retraso.</p>
          <p>• <strong style={{ color: 'var(--color-ink)' }}>Exactitud de Cálculos:</strong> indicá la <strong style={{ color: 'var(--color-ink)' }}>cantidad procesada</strong> (ej: 180 empleados liquidados sobre 180 comprometidos).</p>
          <p>• Podés agregar comentarios para explicar demoras o novedades del mes.</p>
          <p>Al guardar, el entregable pasa de <Badge color="oklch(70% 0.16 65)">Asignado</Badge> a <Badge color="oklch(48% 0.13 240)">Terminado</Badge> y queda a la espera de que tu líder lo revise y apruebe.</p>
        </Seccion>
      )}

      {/* ── Aprobar (líder) ── */}
      {(esLider || esAdmin) && (
        <Seccion icon={CheckCircle2} titulo="Cómo apruebas el trabajo de tu equipo (Líder)">
          <p>Revisá los entregables <Badge color="oklch(48% 0.13 240)">Terminados</Badge> del período (los encontrás rápido filtrando por ese estatus, o desde <strong style={{ color: 'var(--color-ink)' }}>Mis Clientes → Gestionar</strong>):</p>
          <p>• Abrí el seguimiento del entregable y verificá el resultado contra lo que reporta el cliente.</p>
          <p>• Si hay errores, <strong style={{ color: 'var(--color-ink)' }}>regístralos</strong> (interno o de cliente) antes de aprobar — de eso depende la exactitud del mes.</p>
          <p>• Marcá <strong style={{ color: 'var(--color-ink)' }}>Aprobado</strong>: el entregable pasa a <Badge color="oklch(56% 0.18 145)">Aprobado</Badge> y recién ahí computa para el salario variable del analista.</p>
          <p>• Si el resultado está mal, podés corregirlo o devolverlo a pendiente hasta resolverlo con el analista.</p>
        </Seccion>
      )}

      {/* ── Mis Clientes ── */}
      {(esAnalista || esLider) && (
        <Seccion icon={Building2} titulo="El módulo Mis Clientes">
          <p>Es tu tablero del período: seleccioná <strong style={{ color: 'var(--color-ink)' }}>año y mes</strong> arriba y verás una tarjeta por cliente con puntualidad, exactitud, pendientes y quejas.</p>
          <p>• <strong style={{ color: 'var(--color-ink)' }}>Cliente atenuado ("Sin entregables en este período"):</strong> estás asignado a ese cliente, pero en ese mes no hay nada tuyo — normal si el liderazgo o la operación pasaron a otra persona. No es un error.</p>
          <p>• Al entrar a un cliente ves el detalle de sus entregables del período y el botón <strong style={{ color: 'var(--color-ink)' }}>Gestionar</strong>, que te lleva a Entregables ya filtrado por ese cliente y período.</p>
          <p>• Como líder, tu vista considera solo los entregables que <strong style={{ color: 'var(--color-ink)' }}>tú lideras o ejecutas</strong>; los de otros líderes del mismo cliente no cuentan en tus números.</p>
        </Seccion>
      )}

      {/* ── Impacto variable ── */}
      <Seccion icon={DollarSign} titulo='¿Qué significa "Impacto variable"?'>
        <p>En la lista de Entregables, cada fila indica si su resultado afecta o no el salario variable del mes:</p>
        <FilaExplicacion
          badge={<Badge color="oklch(56% 0.18 145)">Sin afectación</Badge>}
          texto="El entregable se cumplió correctamente: no resta en tu cálculo de salario variable." />
        <FilaExplicacion
          badge={<Badge color="oklch(52% 0.22 15)">Afecta</Badge>}
          texto="Este entregable sí impacta el variable del mes: se entregó fuera de la fecha comprometida, quedó pendiente, o tiene errores registrados que bajan el cumplimiento o la exactitud." />
        <FilaExplicacion
          badge={<Badge color="oklch(70% 0.16 65)">Pendiente</Badge>}
          texto="Aún no tiene resultado definitivo, así que todavía no se puede determinar su impacto." />
      </Seccion>

      {/* ── Errores ── */}
      <Seccion icon={AlertTriangle} titulo="Errores internos vs. errores de cliente">
        <p>Cuando un entregable se registra como terminado, el líder (o quien gestiona) puede documentar los errores encontrados. Hay dos tipos, y no penalizan igual:</p>
        <FilaExplicacion
          badge={<Badge color="oklch(52% 0.22 15)">Error interno</Badge>}
          texto={<>Causado por el equipo de Solutions &amp; Payroll (proceso nuestro). Descuenta en la exactitud del <strong style={{ color: 'var(--color-ink)' }}>analista</strong>; no afecta al líder.</>} />
        <FilaExplicacion
          badge={<Badge color="oklch(70% 0.16 65)">Error de cliente</Badge>}
          texto={<>Causado por información errónea o tardía del cliente. Descuenta en la exactitud del <strong style={{ color: 'var(--color-ink)' }}>analista y también del líder</strong> (es el único que penaliza la perspectiva del líder).</>} />
        <p className="text-xs" style={{ color: 'var(--color-ink-subtle)' }}>
          Regla práctica: un analista paga errores internos + de cliente; un líder solo los de cliente.
        </p>
      </Seccion>

      {/* ── Salario variable ── */}
      <Seccion icon={ClipboardCheck} titulo="Salario Variable (para Analistas y Líderes)">
        <p>El módulo Salario Variable tiene dos pestañas clave:</p>
        <FilaExplicacion
          badge={<Badge color="var(--color-primary)">Cumplimiento</Badge>}
          texto={
            esAnalista
              ? 'Tu desempeño del mes por cliente: puntualidad (Plan de Entregables) y exactitud (Exactitud de Cálculos), con su meta y si la cumpliste o no.'
              : 'Como líder ves el consolidado de tus clientes y el detalle por analista: quién cumple la meta de puntualidad/exactitud y dónde están los errores.'
          } />
        <FilaExplicacion
          badge={<Badge color="var(--color-primary)">Resultados</Badge>}
          texto="Tu card del período: los componentes del variable ganados (cada uno con su peso y su meta) y el valor final a pagar. Se calcula en vivo con los entregables aprobados del período." />
        <p className="text-xs" style={{ color: 'var(--color-ink-subtle)' }}>
          Importante: solo entran al cálculo los entregables del período con estado Aprobado.
        </p>
      </Seccion>

      {/* ── Catálogo (líderes/admin) ── */}
      {(esLider || esAdmin) && (
        <Seccion icon={Tags} titulo="Crear conceptos (Catálogo de Entregables)">
          <p>Los <strong style={{ color: 'var(--color-ink)' }}>líderes y administradores</strong> gestionan los conceptos disponibles al crear entregables, en el módulo <strong style={{ color: 'var(--color-ink)' }}>Catálogo Entregables</strong>:</p>
          <p>• Cada concepto pertenece a un <strong style={{ color: 'var(--color-ink)' }}>cliente + indicador</strong> (Plan de Entregables o Exactitud de Cálculos). No se pueden crear conceptos sueltos sin cliente.</p>
          <p>• <strong style={{ color: 'var(--color-ink)' }}>Plan de Entregables:</strong> el nombre del concepto es el entregable tal cual (ej: "PRENOMINA 1 QUINCENA").</p>
          <p>• <strong style={{ color: 'var(--color-ink)' }}>Exactitud de Cálculos:</strong> el nombre combina el indicador con la frecuencia (ej: "LIQUIDACIÓN NÓMINA MENSUAL", "… QUINCENA 1/2").</p>
          <p>• La opción <strong style={{ color: 'var(--color-ink)' }}>Mostrar</strong> controla si aparece al crear entregables; desactivarla oculta el concepto sin borrar su histórico.</p>
          <p>• Los analistas solo ven y usan los conceptos, no los crean ni editan.</p>
        </Seccion>
      )}

      <p className="text-center text-xs pb-4" style={{ color: 'var(--color-ink-subtle)' }}>
        ¿Dudas que no estén aquí? Escríbele al administrador del sistema.
      </p>
    </div>
  )
}
