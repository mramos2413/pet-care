// frontend/src/hooks/utilidades.ts =========================================
import type { Cita, FechaISO, HoraHHMM, ID, SlotHorario } from '../types/tareas';

export const ahoraISO = (): string => new Date().toISOString();

export const nuevoId = (prefijo: string): ID =>
  `${prefijo}-${(globalThis.crypto?.randomUUID?.() ?? Math.random().toString(16).slice(2)).replace(/-/g, '').slice(0, 8)}`;

export const sumarMinutos = (hora: HoraHHMM, min: number): HoraHHMM => {
  const [h, m] = hora.split(':').map(Number);
  const total = h * 60 + m + min;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

export const HORAS_BASE: HoraHHMM[] = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

/** Disponibilidad determinista por día + ocupación real de la agenda del profesional. */
export const franjasDelDia = (fecha: FechaISO, citas: Cita[], veterinarioId: ID): SlotHorario[] => {
  const dia = Number(fecha.slice(8));
  return HORAS_BASE.map((hora, i) => {
    const ocupada = citas.some(
      (c) => c.fecha === fecha && c.veterinarioId === veterinarioId && c.estado !== 'cancelada' && c.horaInicio === hora,
    );
    return { hora, disponible: !ocupada && (dia * 3 + i * 5) % 4 !== 0 };
  });
};