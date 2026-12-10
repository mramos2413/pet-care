// frontend/src/components/formato.ts ====================================
import { env } from '../config/env';
import type { FechaISO } from '../types/tareas';

const utc = (f: FechaISO): Date => new Date(`${f}T00:00:00Z`);

const corta = new Intl.DateTimeFormat(env.locale, {
  day: 'numeric', month: 'short', timeZone: 'UTC',
});
const mesCorto = new Intl.DateTimeFormat(env.locale, { month: 'short', timeZone: 'UTC' });

export const capitalizar = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const formatoFechaLarga = (fecha: any): string => {
  if (!fecha) return 'Fecha no registrada';
  const fechaObjeto = new Date(fecha);
  if (isNaN(fechaObjeto.getTime())) return 'Fecha inválida';
  return new Intl.DateTimeFormat('es-CO', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(fechaObjeto);
};
export const formatoFechaCorta = (f: FechaISO): string => corta.format(utc(f)).replace('.', '');
export const formatoMesCorto = (f: FechaISO): string => capitalizar(mesCorto.format(utc(f)).replace('.', ''));

export const edadEnAnios = (fechaNacimiento: FechaISO): number => {
  const hoy = new Date();
  const nac = utc(fechaNacimiento);
  let edad = hoy.getUTCFullYear() - nac.getUTCFullYear();
  const cumple = new Date(Date.UTC(hoy.getUTCFullYear(), nac.getUTCMonth(), nac.getUTCDate()));
  if (hoy < cumple) edad -= 1;
  return Math.max(edad, 0);
};

