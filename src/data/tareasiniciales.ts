/* frontend/src/data/tareasIniciales.ts ====================================
   PET-CARE · Rama feature/data
   Datos semilla del CRUD front (modo mocks de feature/env).
   R1 Fechas relativas a hoy: el tablero siempre muestra pasado, hoy y futuro.
   R2 Ids estables y prefijados: usr- · vet- · pet- · svc- · tar- · cit- · sal-.
   R3 Solo lo importan store/mocks; los componentes nunca leen este archivo.
   R4 Nadie muta la semilla: se clona con clonarDatosIniciales() antes de usar.
   ========================================================================= */

import type {
  CanalRecordatorio,
  Cita,
  FechaISO,
  HoraHHMM,
  ID,
  InstanteISO,
  Mascota,
  Recordatorio,
  RegistroSalud,
  Servicio,
  Tarea,
  Usuario,
  Veterinario,
} from '../types/tareas';
export const claveFecha = 'fecha'; // clave de localStorage para la fecha del calendario
export type { CanalRecordatorio, Cita, FechaISO, HoraHHMM, ID, InstanteISO, Mascota, Recordatorio, RegistroSalud, Servicio, Tarea, Usuario, Veterinario };




/* ── Utilidades de fecha (sin dependencias, sin saltos de zona) ─────────── */
const formato = (d: Date): FechaISO =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Fecha ISO desplazada N días desde hoy (negativo = pasado). */
const iso = (dias = 0): FechaISO => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return formato(d);
};

/** Instante ISO con la zona del entorno (America/Bogota, -05:00). */
const instante = (dias: number, hora: HoraHHMM): InstanteISO =>
  `${iso(dias)}T${hora}:00-05:00`;

const haceAnios = (anios: number): FechaISO => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - anios);
  return formato(d);
};

const recordatorio = (
  activo = true,
  canal: CanalRecordatorio = 'correo',
): Recordatorio => ({ activo, canal, minutosAntes: 30 });

/* ── Fábricas: timestamps comunes, campos explícitos por registro ───────── */
const tarea = (
  id: ID,
  datos: Omit<Tarea, 'id' | 'creadaEn' | 'actualizadaEn'>,
): Tarea => ({
  id,
  creadaEn: instante(-30, '09:00'),
  actualizadaEn: instante(0, '08:00'),
  ...datos,
});

const cita = (
  id: ID,
  datos: Omit<Cita, 'id' | 'creadaEn'>,
): Cita => ({ id, creadaEn: instante(-2, '16:20'), ...datos });


/* ── Personas ──────────────────────────────────────────────────────────── */
export const usuariosIniciales: Usuario[] = [
  {
    id: 'usr-laura',
    nombre: 'Laura Gómez',
    correo: 'laura.gomez@ejemplo.com',
    telefono: '+57 310 555 0148',
    rol: 'propietario',
  },
  {
    id: 'usr-admin',
    nombre: 'Administración Pet-care',
    correo: 'admin@petcare.co',
    rol: 'admin',
  },
];

export const veterinariosIniciales: Veterinario[] = [
  {
    id: 'vet-valentina',
    nombre: 'Dra. Valentina Ríos',
    especialidad: 'Medicina general',
    registroProfesional: 'MVZ-4821',
  },
  {
    id: 'vet-andres',
    nombre: 'Dr. Andrés Pardo',
    especialidad: 'Dermatología y estética',
    registroProfesional: 'MVZ-5107',
  },
];

/* ── Mascotas ──────────────────────────────────────────────────────────── */
export const mascotasIniciales: Mascota[] = [
  {
    id: 'pet-luna',
    nombre: 'Luna',
    especie: 'perro',
    raza: 'Golden Retriever',
    sexo: 'hembra',
    fechaNacimiento: haceAnios(3),
    pesoKg: 28.4,
    alergias: ['polen'],
    notas: 'Sensible a cambios de dieta; premios sin grano.',
    propietarioId: 'usr-laura',
  },
  {
    id: 'pet-milo',
    nombre: 'Milo',
    especie: 'gato',
    raza: 'Común europeo',
    sexo: 'macho',
    fechaNacimiento: haceAnios(2),
    pesoKg: 4.6,
    alergias: [],
    notas: 'Estrés en transporte: usar transportadora cubierta.',
    propietarioId: 'usr-laura',
  },
];

/* ── Catálogo de servicios (precios del mockup Servicios) ──────────────── */
export const serviciosIniciales: Servicio[] = [
  {
    id: 'svc-chequeo',
    nombre: 'Chequeo médico',
    categoria: 'salud',
    descripcion: 'Examen físico completo, peso, temperatura y plan de prevención.',
    precioCOP: 80000,
    duracionMin: 45,
    incluye: ['Examen físico', 'Control de peso', 'Informe veterinario'],
    destacado: true,
  },
  {
    id: 'svc-bano',
    nombre: 'Baño',
    categoria: 'higiene',
    descripcion: 'Baño con shampoo hipoalergénico, secado y cepillado.',
    precioCOP: 45000,
    duracionMin: 60,
    incluye: ['Shampoo hipoalergénico', 'Secado', 'Cepillado'],
  },
  {
    id: 'svc-peluqueria',
    nombre: 'Peluquería',
    categoria: 'estetica',
    descripcion: 'Corte de pelo según raza, uñas y limpieza de oídos.',
    precioCOP: 60000,
    duracionMin: 60,
    incluye: ['Corte según raza', 'Corte de uñas', 'Limpieza de oídos'],
  },
  {
    id: 'svc-vacuna',
    nombre: 'Vacunación',
    categoria: 'prevencion',
    descripcion: 'Aplicación de biológico con carné y próxima dosis programada.',
    precioCOP: 35000,
    duracionMin: 30,
    incluye: ['Biológico', 'Registro en carné', 'Próxima dosis'],
  },
  {
    id: 'svc-desparasitacion',
    nombre: 'Desparasitación',
    categoria: 'prevencion',
    descripcion: 'Desparasitación interna según peso y calendario preventivo.',
    precioCOP: 25000,
    duracionMin: 30,
    incluye: ['Dosis por peso', 'Registro preventivo'],
  },
];

/* ── Tareas de cuidado: pasado, hoy y futuro en todos los estados ───────── */
export const tareasIniciales: Tarea[] = [
  tarea('tar-001', {
    mascotaId: 'pet-luna',
    titulo: 'Chequeo médico anual',
    descripcion: 'Examen general y ajuste del plan preventivo.',
    categoria: 'salud',
    estado: 'programada',
    prioridad: 'alta',
    fecha: iso(5),
    hora: '10:00',
    recurrencia: 'anual',
    responsableId: 'vet-valentina',
    servicioId: 'svc-chequeo',
    costoCOP: 80000,
    recordatorio: recordatorio(),
    etiquetas: ['anual', 'veterinaria'],
  }),
  tarea('tar-002', {
    mascotaId: 'pet-luna',
    titulo: 'Baño y secado',
    categoria: 'higiene',
    estado: 'pendiente',
    prioridad: 'media',
    fecha: iso(2),
    hora: '09:00',
    recurrencia: 'quincenal',
    servicioId: 'svc-bano',
    costoCOP: 45000,
    recordatorio: recordatorio(),
    etiquetas: ['spa'],
  }),
  tarea('tar-003', {
    mascotaId: 'pet-luna',
    titulo: 'Cepillado de pelo',
    categoria: 'higiene',
    estado: 'pendiente',
    prioridad: 'baja',
    fecha: iso(0),
    hora: '17:30',
    recurrencia: 'semanal',
    responsableId: 'usr-laura',
    recordatorio: recordatorio(false),
    etiquetas: ['casa'],
  }),
  tarea('tar-004', {
    mascotaId: 'pet-luna',
    titulo: 'Refuerzo vacuna polivalente',
    categoria: 'prevencion',
    estado: 'programada',
    prioridad: 'alta',
    fecha: iso(12),
    hora: '11:00',
    recurrencia: 'anual',
    responsableId: 'vet-valentina',
    servicioId: 'svc-vacuna',
    costoCOP: 35000,
    recordatorio: recordatorio(),
    etiquetas: ['carné'],
  }),
  tarea('tar-005', {
    mascotaId: 'pet-luna',
    titulo: 'Desparasitación interna',
    categoria: 'prevencion',
    estado: 'vencida',
    prioridad: 'urgente',
    fecha: iso(-3),
    recurrencia: 'mensual',
    servicioId: 'svc-desparasitacion',
    costoCOP: 25000,
    recordatorio: recordatorio(),
    etiquetas: ['preventivo'],
  }),
  tarea('tar-006', {
    mascotaId: 'pet-luna',
    titulo: 'Caminata larga',
    categoria: 'actividad',
    estado: 'completada',
    prioridad: 'baja',
    fecha: iso(-1),
    hora: '06:30',
    recurrencia: 'diaria',
    responsableId: 'usr-laura',
    recordatorio: recordatorio(false),
    etiquetas: ['casa', 'ejercicio'],
    completadaEn: instante(-1, '07:40'),
  }),
  tarea('tar-007', {
    mascotaId: 'pet-luna',
    titulo: 'Pedido de alimento premium',
    categoria: 'alimentacion',
    estado: 'completada',
    prioridad: 'media',
    fecha: iso(-2),
    recurrencia: 'mensual',
    responsableId: 'usr-laura',
    costoCOP: 165000,
    recordatorio: recordatorio(false),
    etiquetas: ['compras'],
    completadaEn: instante(-2, '12:10'),
  }),
  tarea('tar-008', {
    mascotaId: 'pet-luna',
    titulo: 'Corte de uñas',
    categoria: 'estetica',
    estado: 'pendiente',
    prioridad: 'media',
    fecha: iso(8),
    hora: '15:00',
    recurrencia: 'mensual',
    servicioId: 'svc-peluqueria',
    recordatorio: recordatorio(),
    etiquetas: ['spa'],
  }),
  tarea('tar-009', {
    mascotaId: 'pet-luna',
    titulo: 'Control de peso y dieta',
    categoria: 'salud',
    estado: 'programada',
    prioridad: 'media',
    fecha: iso(20),
    hora: '10:30',
    recurrencia: 'mensual',
    responsableId: 'vet-valentina',
    recordatorio: recordatorio(),
    etiquetas: ['seguimiento'],
  }),
  tarea('tar-010', {
    mascotaId: 'pet-luna',
    titulo: 'Limpieza de oídos',
    categoria: 'higiene',
    estado: 'en_progreso',
    prioridad: 'media',
    fecha: iso(0),
    hora: '18:00',
    recurrencia: 'semanal',
    responsableId: 'usr-laura',
    recordatorio: recordatorio(false),
    etiquetas: ['casa'],
  }),
  tarea('tar-011', {
    mascotaId: 'pet-luna',
    titulo: 'Peluquería completa',
    categoria: 'estetica',
    estado: 'cancelada',
    prioridad: 'baja',
    fecha: iso(-6),
    hora: '15:00',
    recurrencia: 'unica',
    servicioId: 'svc-peluqueria',
    costoCOP: 60000,
    recordatorio: recordatorio(false),
    etiquetas: ['spa'],
  }),
  tarea('tar-012', {
    mascotaId: 'pet-luna',
    titulo: 'Juego y socialización',
    categoria: 'actividad',
    estado: 'pendiente',
    prioridad: 'baja',
    fecha: iso(0),
    hora: '16:00',
    recurrencia: 'diaria',
    responsableId: 'usr-laura',
    recordatorio: recordatorio(false),
    etiquetas: ['casa', 'bienestar'],
  }),
  tarea('tar-013', {
    mascotaId: 'pet-milo',
    titulo: 'Cambio de arena sanitaria',
    categoria: 'higiene',
    estado: 'pendiente',
    prioridad: 'media',
    fecha: iso(0),
    hora: '08:00',
    recurrencia: 'diaria',
    responsableId: 'usr-laura',
    recordatorio: recordatorio(false),
    etiquetas: ['casa'],
  }),
  tarea('tar-014', {
    mascotaId: 'pet-milo',
    titulo: 'Refuerzo triple felina',
    categoria: 'prevencion',
    estado: 'programada',
    prioridad: 'alta',
    fecha: iso(25),
    hora: '09:30',
    recurrencia: 'anual',
    responsableId: 'vet-andres',
    servicioId: 'svc-vacuna',
    costoCOP: 35000,
    recordatorio: recordatorio(),
    etiquetas: ['carné'],
  }),
];

/* ── Citas: la confirmada del mockup + historial coherente ─────────────── */
export const citasIniciales: Cita[] = [
  cita('cit-001', {
    codigo: 'PC-0148',
    mascotaId: 'pet-luna',
    servicioId: 'svc-chequeo',
    veterinarioId: 'vet-valentina',
    fecha: iso(5),
    horaInicio: '10:00',
    horaFin: '10:45',
    duracionMin: 45,
    estado: 'confirmada',
    costoCOP: 80000,
    metodoPago: 'tarjeta',
    pagada: true,
    notas: 'Luna llega en ayunas de 4 horas.',
  }),
  cita('cit-002', {
    codigo: 'PC-0132',
    mascotaId: 'pet-luna',
    servicioId: 'svc-bano',
    veterinarioId: 'vet-andres',
    fecha: iso(-20),
    horaInicio: '09:00',
    horaFin: '10:00',
    duracionMin: 60,
    estado: 'completada',
    costoCOP: 45000,
    metodoPago: 'efectivo',
    pagada: true,
  }),
  cita('cit-003', {
    codigo: 'PC-0151',
    mascotaId: 'pet-luna',
    servicioId: 'svc-vacuna',
    veterinarioId: 'vet-valentina',
    fecha: iso(12),
    horaInicio: '11:00',
    horaFin: '11:30',
    duracionMin: 30,
    estado: 'reservada',
    costoCOP: 35000,
    pagada: false,
  }),
  cita('cit-004', {
    codigo: 'PC-0129',
    mascotaId: 'pet-luna',
    servicioId: 'svc-peluqueria',
    veterinarioId: 'vet-andres',
    fecha: iso(-6),
    horaInicio: '15:00',
    horaFin: '16:00',
    duracionMin: 60,
    estado: 'cancelada',
    costoCOP: 60000,
    pagada: false,
    notas: 'Reprogramar por clima.',
  }),
];

/* ── Historial de salud (perfil de Luna y Milo) ────────────────────────── */
export const saludInicial: RegistroSalud[] = [
  {
    id: 'sal-001',
    mascotaId: 'pet-luna',
    tipo: 'vacuna',
    nombre: 'Rabia (anual)',
    aplicadaEn: iso(-365),
    proximaEn: iso(30),
    veterinarioId: 'vet-valentina',
  },
  {
    id: 'sal-002',
    mascotaId: 'pet-luna',
    tipo: 'vacuna',
    nombre: 'Polivalente (refuerzo)',
    aplicadaEn: iso(-353),
    proximaEn: iso(12),
    veterinarioId: 'vet-valentina',
  },
  {
    id: 'sal-003',
    mascotaId: 'pet-luna',
    tipo: 'desparasitacion',
    nombre: 'Desparasitación interna',
    aplicadaEn: iso(-93),
    proximaEn: iso(-3),
    notas: 'Dosis según peso: 28.4 kg.',
  },
  {
    id: 'sal-004',
    mascotaId: 'pet-luna',
    tipo: 'consulta',
    nombre: 'Control de peso y dieta',
    aplicadaEn: iso(-20),
    veterinarioId: 'vet-valentina',
    notas: 'Peso objetivo 27.5 kg en 3 meses.',
  },
  {
    id: 'sal-005',
    mascotaId: 'pet-milo',
    tipo: 'vacuna',
    nombre: 'Triple felina',
    aplicadaEn: iso(-340),
    proximaEn: iso(25),
    veterinarioId: 'vet-andres',
  },
];

/* ── Agregado y clon para el store ─────────────────────────────────────── */
export interface DatosIniciales {
  usuarios: Usuario[];
  veterinarios: Veterinario[];
  mascotas: Mascota[];
  servicios: Servicio[];
  tareas: Tarea[];
  citas: Cita[];
  salud: RegistroSalud[];
}

export const datosIniciales: DatosIniciales = {
  usuarios: usuariosIniciales,
  veterinarios: veterinariosIniciales,
  mascotas: mascotasIniciales,
  servicios: serviciosIniciales,
  tareas: tareasIniciales,
  citas: citasIniciales,
  salud: saludInicial,
};

/** Copia profunda e independiente: el CRUD muta su copia, nunca la semilla. */
export const clonarDatosIniciales = (): DatosIniciales =>
  structuredClone(datosIniciales);