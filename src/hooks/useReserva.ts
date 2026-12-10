// frontend/src/hooks/useReserva.ts =========================================
import { useCallback, useMemo, useState } from 'react';
import { env } from '../config/env';
import type {
  Cita, DuracionMin, FechaISO, HoraHHMM, ID, Mascota, MetodoPago, Servicio, Tarea, Veterinario,
} from '../types/tareas';
import { ahoraISO, franjasDelDia, nuevoId, sumarMinutos } from './utilidades';

export interface EstadoReserva {
  paso: number;
  mascotaId?: ID;
  servicioId?: ID;
  veterinarioId?: ID;
  fecha?: FechaISO;
  hora?: HoraHHMM;
  duracion: DuracionMin;
  pago?: MetodoPago;
  recordar: boolean;
}

const INICIAL: EstadoReserva = { paso: 0, duracion: 45, recordar: true };

export function useReserva({
  citas, mascotas, servicios, veterinarios, registrarCita,
}: {
  citas: Cita[];
  mascotas: Mascota[];
  servicios: Servicio[];
  veterinarios: Veterinario[];
  registrarCita: (cita: Cita, tarea: Tarea) => void;
}) {
  const [reserva, setReserva] = useState<EstadoReserva>(INICIAL);
  const [confirmada, setConfirmada] = useState<Cita | null>(null);

  const servicio = reserva.servicioId ? servicios.find((s) => s.id === reserva.servicioId) : undefined;
  const mascota = reserva.mascotaId ? mascotas.find((m) => m.id === reserva.mascotaId) : undefined;
  const veterinario = reserva.veterinarioId ? veterinarios.find((v) => v.id === reserva.veterinarioId) : undefined;

  const franjas = useMemo(
    () => (reserva.fecha && reserva.veterinarioId ? franjasDelDia(reserva.fecha, citas, reserva.veterinarioId) : []),
    [reserva.fecha, reserva.veterinarioId, citas],
  );

  const iniciar = useCallback((opts?: { servicioId?: ID; fecha?: FechaISO; duracion?: DuracionMin }) => {
    setConfirmada(null);
    setReserva({ ...INICIAL, ...opts });
  }, []);

  const elegirMascota = useCallback((id: ID) => setReserva((r) => ({ ...r, mascotaId: id })), []);
  const elegirServicio = useCallback((id: ID) => {
    const s = servicios.find((x) => x.id === id);
    setReserva((r) => ({ ...r, servicioId: id, duracion: s?.duracionMin ?? r.duracion }));
  }, [servicios]);
  const elegirFecha = useCallback((f: FechaISO) => setReserva((r) => ({ ...r, fecha: f, hora: undefined })), []);
  const elegirHora = useCallback((h: HoraHHMM) => setReserva((r) => ({ ...r, hora: h })), []);
  const elegirDuracion = useCallback((d: DuracionMin) => setReserva((r) => ({ ...r, duracion: d })), []);
  const alternarPago = useCallback((m: MetodoPago) => setReserva((r) => ({ ...r, pago: r.pago === m ? undefined : m })), []);
  const fijarRecordar = useCallback((v: boolean) => setReserva((r) => ({ ...r, recordar: v })), []);

  const irAFecha = useCallback(() => {
    if (!servicio) return;
    const vet = veterinarios.find((v) =>
      servicio.categoria === 'estetica' || servicio.categoria === 'higiene' ? v.id === 'vet-andres' : v.id === 'vet-valentina',
    ) ?? veterinarios[0];
    setReserva((r) => ({ ...r, paso: 1, veterinarioId: vet?.id }));
  }, [servicio, veterinarios]);

  const avanzar = useCallback(() => setReserva((r) => ({ ...r, paso: Math.min(2, r.paso + 1) })), []);
  const retroceder = useCallback(() => setReserva((r) => ({ ...r, paso: Math.max(0, r.paso - 1) })), []);

  const puedeAvanzar = reserva.paso === 0
    ? !!reserva.mascotaId && !!reserva.servicioId
    : reserva.paso === 1
      ? !!reserva.fecha && !!reserva.hora
      : true;

  const confirmar = useCallback((): Cita | null => {
    if (!servicio || !mascota || !veterinario || !reserva.fecha || !reserva.hora) return null;
    const cita: Cita = {
      id: nuevoId('cit'),
      codigo: `PC-${Math.floor(1000 + Math.random() * 9000)}`,
      mascotaId: mascota.id,
      servicioId: servicio.id,
      veterinarioId: veterinario.id,
      fecha: reserva.fecha,
      horaInicio: reserva.hora,
      horaFin: sumarMinutos(reserva.hora, reserva.duracion),
      duracionMin: reserva.duracion,
      estado: 'confirmada',
      costoCOP: servicio.precioCOP,
      metodoPago: reserva.pago,
      pagada: !!reserva.pago,
      creadaEn: ahoraISO(),
    };
    const tarea: Tarea = {
      id: nuevoId('tar'),
      mascotaId: mascota.id,
      titulo: `Cita: ${servicio.nombre}`,
      categoria: servicio.categoria,
      estado: 'programada',
      prioridad: 'alta',
      fecha: cita.fecha,
      hora: cita.horaInicio,
      recurrencia: 'unica',
      responsableId: veterinario.id,
      servicioId: servicio.id,
      costoCOP: cita.costoCOP,
      recordatorio: { activo: reserva.recordar, canal: 'correo', minutosAntes: env.recordatorioMin },
      etiquetas: ['cita'],
      creadaEn: ahoraISO(),
      actualizadaEn: ahoraISO(),
    };
    registrarCita(cita, tarea);
    setConfirmada(cita);
    return cita;
  }, [servicio, mascota, veterinario, reserva, registrarCita]);

  const limpiarConfirmacion = useCallback(() => setConfirmada(null), []);

  return {
    reserva, confirmada, servicio, mascota, veterinario, franjas,
    iniciar, elegirMascota, elegirServicio, elegirFecha, elegirHora, elegirDuracion,
    alternarPago, fijarRecordar, irAFecha, avanzar, retroceder, puedeAvanzar,
    confirmar, limpiarConfirmacion,
  };
}