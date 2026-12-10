/* src/types/tareas.ts =====================================================
   PET-CARE · Modelo de dominio (rama feature/types)
   Fuente única de verdad para datos de cuidado: tareas, citas, mascotas,
   servicios, salud y calendario. Catálogos `as const` + uniones derivadas
   (sin enums: compatible con erasableSyntaxOnly / Vite / SWC).
   ========================================================================= */

/* ── Primitivas de dominio ─────────────────────────────────────────────── */
/** Identificador opaco (UUID en producción). */
export type ID = string;
/** Fecha calendario ISO 8601: `YYYY-MM-DD`. */
export type FechaISO = string;
/** Hora en formato 24 h: `HH:mm`. */
export type HoraHHMM = string;
/** Instante completo ISO 8601 con zona: `2026-12-07T14:30:00-05:00`. */
export type InstanteISO = string;
/** Pesos colombianos: entero, sin decimales. */
export type COP = number;

/* ── Catálogos cerrados ────────────────────────────────────────────────── */
export const CATEGORIAS_TAREA = [
  'salud', 'higiene', 'estetica', 'prevencion', 'alimentacion', 'actividad',
] as const;
export type CategoriaTarea = (typeof CATEGORIAS_TAREA)[number];

export const ESTADOS_TAREA = [
  'pendiente', 'programada', 'en_progreso', 'completada', 'cancelada', 'vencida',
] as const;
export type EstadoTarea = (typeof ESTADOS_TAREA)[number];

export const PRIORIDADES_TAREA = ['baja', 'media', 'alta', 'urgente'] as const;
export type PrioridadTarea = (typeof PRIORIDADES_TAREA)[number];

export const RECURRENCIAS = [
  'unica', 'diaria', 'semanal', 'quincenal', 'mensual', 'anual',
] as const;
export type Recurrencia = (typeof RECURRENCIAS)[number];

/** Duraciones ofrecidas en el flujo de reserva (mockup Reservar cita). */
export const DURACIONES_MIN = [30, 45, 60] as const;
export type DuracionMin = (typeof DURACIONES_MIN)[number];

export const ESTADOS_CITA = [
  'reservada', 'confirmada', 'en_curso', 'completada', 'cancelada',
] as const;
export type EstadoCita = (typeof ESTADOS_CITA)[number];

export const METODOS_PAGO = ['efectivo', 'tarjeta', 'transferencia'] as const;
export type MetodoPago = (typeof METODOS_PAGO)[number];

export const CANALES_RECORDATORIO = ['correo', 'push', 'sms'] as const;
export type CanalRecordatorio = (typeof CANALES_RECORDATORIO)[number];

export const ESPECIES = ['perro', 'gato', 'ave', 'otro'] as const;
export type Especie = (typeof ESPECIES)[number];

export const ROLES_USUARIO = ['propietario', 'veterinario', 'admin'] as const;
export type RolUsuario = (typeof ROLES_USUARIO)[number];

export const TIPOS_REGISTRO_SALUD = [
  'vacuna', 'desparasitacion', 'consulta', 'control', 'cirugia',
] as const;
export type TipoRegistroSalud = (typeof TIPOS_REGISTRO_SALUD)[number];

/* ── Entidades núcleo ──────────────────────────────────────────────────── */
export interface Usuario {
  id: ID;
  nombre: string;
  correo: string;
  telefono?: string;
  rol: RolUsuario;
  avatarUrl?: string;
}

export interface SesionUsuario {
  usuario: Usuario;
  token: string;
  expiraEn: InstanteISO;
}

export interface Mascota {
  id: ID;
  nombre: string;
  especie: Especie;
  raza: string;
  sexo: 'macho' | 'hembra';
  fechaNacimiento: FechaISO;
  pesoKg: number;
  fotoUrl?: string;
  alergias: string[];
  notas?: string;
  propietarioId: ID;
}

export interface Veterinario {
  id: ID;
  nombre: string;
  especialidad: string;
  avatarUrl?: string;
  registroProfesional?: string;
}

export interface Servicio {
  id: ID;
  nombre: string;
  categoria: CategoriaTarea;
  descripcion: string;
  precioCOP: COP;
  duracionMin: DuracionMin;
  imagenUrl?: string;
  incluye: string[];
  destacado?: boolean;
}

export interface Recordatorio {
  activo: boolean;
  canal: CanalRecordatorio;
  minutosAntes: number;
}

/** Tarea de cuidado: unidad mínima del tablero y del calendario. */
export interface Tarea {
  id: ID;
  mascotaId: ID;
  titulo: string;
  descripcion?: string;
  categoria: CategoriaTarea;
  estado: EstadoTarea;
  prioridad: PrioridadTarea;
  fecha: FechaISO;
  hora?: HoraHHMM;
  recurrencia: Recurrencia;
  responsableId?: ID;
  servicioId?: ID;
  costoCOP?: COP;
  recordatorio: Recordatorio;
  etiquetas: string[];
  completadaEn?: InstanteISO;
  creadaEn: InstanteISO;
  actualizadaEn: InstanteISO;
}

/** Cita reservada: tarea con franja horaria, profesional y pago. */
export interface Cita {
  id: ID;
  codigo: string;
  mascotaId: ID;
  servicioId: ID;
  veterinarioId: ID;
  fecha: FechaISO;
  horaInicio: HoraHHMM;
  horaFin: HoraHHMM;
  duracionMin: DuracionMin;
  estado: EstadoCita;
  costoCOP: COP;
  metodoPago?: MetodoPago;
  pagada: boolean;
  notas?: string;
  creadaEn: InstanteISO;
}

export interface RegistroSalud {
  id: ID;
  mascotaId: ID;
  tipo: TipoRegistroSalud;
  nombre: string;
  aplicadaEn?: FechaISO;
  proximaEn?: FechaISO;
  veterinarioId?: ID;
  notas?: string;
}

/* ── Calendario y horarios ─────────────────────────────────────────────── */
export interface SlotHorario {
  hora: HoraHHMM;
  disponible: boolean;
}

export interface DiaCalendario {
  fecha: FechaISO;
  enMesActual: boolean;
  esHoy: boolean;
  tieneEventos: boolean;
  seleccionado?: boolean;
}

export interface EventoCalendario {
  id: ID;
  fecha: FechaISO;
  hora?: HoraHHMM;
  tipo: 'cita' | 'tarea';
  titulo: string;
  estado: EstadoCita | EstadoTarea;
  mascotaId: ID;
}

/* ── Vistas unidas (join) para pantallas ───────────────────────────────── */
export interface TareaDetalle extends Tarea {
  mascota: Mascota;
  servicio?: Servicio;
  responsable?: Usuario;
}

export interface CitaDetalle extends Cita {
  mascota: Mascota;
  servicio: Servicio;
  veterinario: Veterinario;
}

export interface ResumenDia {
  fecha: FechaISO;
  pendientes: number;
  completadas: number;
  vencidas: number;
  proximaCita?: CitaDetalle;
}

/* ── Contratos CRUD / API ──────────────────────────────────────────────── */
export type CrearTareaInput = Omit<
  Tarea,
  'id' | 'estado' | 'completadaEn' | 'creadaEn' | 'actualizadaEn'
> & { estado?: EstadoTarea };

export type ActualizarTareaInput = Partial<Omit<Tarea, 'id' | 'creadaEn'>>;

export interface FiltroTareas {
  mascotaId?: ID;
  categoria?: CategoriaTarea;
  estado?: EstadoTarea;
  prioridad?: PrioridadTarea;
  desde?: FechaISO;
  hasta?: FechaISO;
  busqueda?: string;
}

export type CampoOrdenTarea = 'fecha' | 'prioridad' | 'titulo' | 'creadaEn';

export interface OrdenTareas {
  campo: CampoOrdenTarea;
  direccion: 'asc' | 'desc';
}

export interface Pagina<T> {
  items: T[];
  total: number;
  pagina: number;
  porPagina: number;
}

export type RespuestaApi<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; codigo?: string };

export type VistaTareas = 'lista' | 'tarjetas' | 'calendario';

/* ── Puente dominio → UI Kit (tonos de badge definidos en App.css) ──────── */
export type TonoBadge =
  | 'teal' | 'green' | 'pink' | 'warn' | 'danger' | 'info' | 'neutral';

export const TONO_ESTADO_TAREA: Record<EstadoTarea, TonoBadge> = {
  pendiente: 'warn',
  programada: 'info',
  en_progreso: 'teal',
  completada: 'green',
  cancelada: 'neutral',
  vencida: 'danger',
};

export const TONO_ESTADO_CITA: Record<EstadoCita, TonoBadge> = {
  reservada: 'warn',
  confirmada: 'teal',
  en_curso: 'info',
  completada: 'green',
  cancelada: 'neutral',
};

export const ETIQUETA_ESTADO_TAREA: Record<EstadoTarea, string> = {
  pendiente: 'Pendiente',
  programada: 'Programada',
  en_progreso: 'En progreso',
  completada: 'Completada',
  cancelada: 'Cancelada',
  vencida: 'Vencida',
};

export const ETIQUETA_ESTADO_CITA: Record<EstadoCita, string> = {
  reservada: 'Reservada',
  confirmada: 'Confirmada',
  en_curso: 'En curso',
  completada: 'Completada',
  cancelada: 'Cancelada',
};

export const ETIQUETA_CATEGORIA: Record<CategoriaTarea, string> = {
  salud: 'Salud',
  higiene: 'Higiene',
  estetica: 'Estética',
  prevencion: 'Prevención',
  alimentacion: 'Alimentación',
  actividad: 'Actividad',
};

export const ICONO_CATEGORIA: Record<CategoriaTarea, string> = {
  salud: '🩺',
  higiene: '🛁',
  estetica: '✂️',
  prevencion: '💉',
  alimentacion: '🍖',
  actividad: '🎾',
};

export const PESO_PRIORIDAD: Record<PrioridadTarea, number> = {
  baja: 0,
  media: 1,
  alta: 2,
  urgente: 3,
};

/* ── Guardas de tipo y predicados puros ────────────────────────────────── */
const incluye = (lista: readonly string[], v: unknown): v is string =>
  typeof v === 'string' && lista.includes(v);

export const esCategoriaTarea = (v: unknown): v is CategoriaTarea =>
  incluye(CATEGORIAS_TAREA, v);

export const esEstadoTarea = (v: unknown): v is EstadoTarea =>
  incluye(ESTADOS_TAREA, v);

export const esEstadoCita = (v: unknown): v is EstadoCita =>
  incluye(ESTADOS_CITA, v);

export const esPrioridadTarea = (v: unknown): v is PrioridadTarea =>
  incluye(PRIORIDADES_TAREA, v);

export function esTarea(valor: unknown): valor is Tarea {
  if (typeof valor !== 'object' || valor === null) return false;
  const t = valor as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.mascotaId === 'string' &&
    typeof t.titulo === 'string' &&
    typeof t.fecha === 'string' &&
    esCategoriaTarea(t.categoria) &&
    esEstadoTarea(t.estado) &&
    esPrioridadTarea(t.prioridad)
  );
}

export function esCita(valor: unknown): valor is Cita {
  if (typeof valor !== 'object' || valor === null) return false;
  const c = valor as Record<string, unknown>;
  return (
    typeof c.id === 'string' &&
    typeof c.codigo === 'string' &&
    typeof c.mascotaId === 'string' &&
    typeof c.fecha === 'string' &&
    typeof c.horaInicio === 'string' &&
    typeof c.horaFin === 'string' &&
    esEstadoCita(c.estado)
  );
}

/** Una tarea está vencida si su fecha pasó y no llegó a estado terminal. */
export const estaVencida = (
  t: Pick<Tarea, 'fecha' | 'estado'>,
  hoy: FechaISO,
): boolean =>
  t.estado !== 'completada' && t.estado !== 'cancelada' && t.fecha < hoy;

/** Estados que cierran el ciclo de vida de una tarea. */
export const esEstadoTerminal = (e: EstadoTarea): boolean =>
  e === 'completada' || e === 'cancelada';