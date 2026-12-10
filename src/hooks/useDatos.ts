// frontend/src/hooks/useDatos.ts ===========================================
import { useCallback, useMemo } from 'react';
import { claveStorage } from '../config/env';
import { clonarDatosIniciales } from '../data/tareasiniciales';
import type { DatosIniciales } from '../data/tareasiniciales';
import { claveFecha } from '../ui/Calendario';
import { esCita, esTarea } from '../types/tareas';
import type { Cita, ID, Mascota, Tarea } from '../types/tareas';
import { useAlmacenamiento } from './useAlmacenamiento';
import { ahoraISO } from './utilidades';

const esDatos = (v: unknown): v is DatosIniciales => {
  if (typeof v !== 'object' || v === null) return false;
  const d = v as Record<string, unknown>;
  return (
    Array.isArray(d.tareas) && d.tareas.every(esTarea) &&
    Array.isArray(d.citas) && d.citas.every(esCita) &&
    Array.isArray(d.mascotas) && Array.isArray(d.servicios) &&
    Array.isArray(d.usuarios) && Array.isArray(d.veterinarios) && Array.isArray(d.salud)
  );
};

export type Deshacer = () => void;

/** Fuente única de verdad del CRUD: optimista, persistida y con deshacer por acción. */
export function useDatos() {
  const [datos, setDatos, restablecer] = useAlmacenamiento<DatosIniciales>(
    claveStorage('datos'), clonarDatosIniciales, esDatos,
  );

  const mascotasPorId = useMemo(() => new Map(datos.mascotas.map((m) => [m.id, m])), [datos.mascotas]);
  const serviciosPorId = useMemo(() => new Map(datos.servicios.map((s) => [s.id, s])), [datos.servicios]);
  const vetsPorId = useMemo(() => new Map(datos.veterinarios.map((v) => [v.id, v])), [datos.veterinarios]);

  const upsertTarea = useCallback((t: Tarea): boolean => {
    const existe = datos.tareas.some((x) => x.id === t.id);
    setDatos((p) => ({ ...p, tareas: existe ? p.tareas.map((x) => (x.id === t.id ? t : x)) : [t, ...p.tareas] }));
    return existe;
  }, [datos.tareas, setDatos]);

  const upsertMascota = useCallback((m: Mascota): boolean => {
    const existe = datos.mascotas.some((x) => x.id === m.id);
    setDatos((p) => ({ ...p, mascotas: existe ? p.mascotas.map((x) => (x.id === m.id ? m : x)) : [...p.mascotas, m] }));
    return existe;
  }, [datos.mascotas, setDatos]);

  const eliminarTareas = useCallback((ids: ID[]): Deshacer => {
    const pares = datos.tareas.map((t, i) => [i, t] as const).filter(([, t]) => ids.includes(t.id));
    setDatos((p) => ({ ...p, tareas: p.tareas.filter((t) => !ids.includes(t.id)) }));
    return () => setDatos((p) => {
      const arr = [...p.tareas];
      pares.forEach(([i, t]) => {
        if (!arr.some((x) => x.id === t.id)) arr.splice(Math.min(i, arr.length), 0, t);
      });
      return { ...p, tareas: arr };
    });
  }, [datos.tareas, setDatos]);

  const alternarCompletada = useCallback((id: ID): Deshacer => {
    const previa = datos.tareas.find((t) => t.id === id);
    if (!previa) return () => undefined;
    const completada = previa.estado !== 'completada';
    setDatos((p) => ({
      ...p,
      tareas: p.tareas.map((t) => t.id === id
        ? { ...t, estado: completada ? 'completada' : 'pendiente', completadaEn: completada ? ahoraISO() : undefined, actualizadaEn: ahoraISO() }
        : t),
    }));
    return () => setDatos((p) => ({
      ...p,
      tareas: p.tareas.map((t) => t.id === id ? { ...t, estado: previa.estado, completadaEn: previa.completadaEn, actualizadaEn: ahoraISO() } : t),
    }));
  }, [datos.tareas, setDatos]);

  const completarMasivo = useCallback((ids: ID[]): Deshacer => {
    const previos = datos.tareas.filter((t) => ids.includes(t.id)).map((t) => ({ id: t.id, estado: t.estado, completadaEn: t.completadaEn }));
    setDatos((p) => ({
      ...p,
      tareas: p.tareas.map((t) => ids.includes(t.id) ? { ...t, estado: 'completada', completadaEn: ahoraISO(), actualizadaEn: ahoraISO() } : t),
    }));
    return () => setDatos((p) => ({
      ...p,
      tareas: p.tareas.map((t) => {
        const prev = previos.find((x) => x.id === t.id);
        return prev ? { ...t, estado: prev.estado, completadaEn: prev.completadaEn, actualizadaEn: ahoraISO() } : t;
      }),
    }));
  }, [datos.tareas, setDatos]);

  const cancelarTarea = useCallback((id: ID): Deshacer => {
    const previa = datos.tareas.find((t) => t.id === id);
    if (!previa) return () => undefined;
    setDatos((p) => ({ ...p, tareas: p.tareas.map((t) => t.id === id ? { ...t, estado: 'cancelada', actualizadaEn: ahoraISO() } : t) }));
    return () => setDatos((p) => ({ ...p, tareas: p.tareas.map((t) => t.id === id ? { ...t, estado: previa.estado, actualizadaEn: ahoraISO() } : t) }));
  }, [datos.tareas, setDatos]);

  const cancelarCita = useCallback((id: ID): Deshacer => {
    const previa = datos.citas.find((c) => c.id === id);
    if (!previa) return () => undefined;
    setDatos((p) => ({ ...p, citas: p.citas.map((c) => c.id === id ? { ...c, estado: 'cancelada' } : c) }));
    return () => setDatos((p) => ({ ...p, citas: p.citas.map((c) => c.id === id ? { ...c, estado: previa.estado } : c) }));
  }, [datos.citas, setDatos]);

  const reordenarTareas = useCallback((idOrigen: ID, idDestino: ID) => {
    setDatos((p) => {
      const arr = [...p.tareas];
      const io = arr.findIndex((t) => t.id === idOrigen);
      const idd = arr.findIndex((t) => t.id === idDestino);
      if (io < 0 || idd < 0 || io === idd) return p;
      const [mov] = arr.splice(io, 1);
      arr.splice(idd, 0, mov);
      return { ...p, tareas: arr };
    });
  }, [setDatos]);

  const registrarCita = useCallback((cita: Cita, tarea: Tarea) => {
    setDatos((p) => ({ ...p, citas: [cita, ...p.citas], tareas: [tarea, ...p.tareas] }));
  }, [setDatos]);

  const hoy = claveFecha(new Date());

  const citasFuturas = useMemo(
    () => datos.citas
      .filter((c) => (c.estado === 'confirmada' || c.estado === 'reservada') && c.fecha >= hoy)
      .sort((a, b) => `${a.fecha}${a.horaInicio}`.localeCompare(`${b.fecha}${b.horaInicio}`)),
    [datos.citas, hoy],
  );

  const marcas = useMemo(() => {
    const set = new Set<string>();
    datos.citas.forEach((c) => { if (c.estado !== 'cancelada') set.add(c.fecha); });
    datos.tareas.forEach((t) => { if (t.estado !== 'cancelada') set.add(t.fecha); });
    return set;
  }, [datos.citas, datos.tareas]);

  return {
    datos, setDatos, restablecer,
    mascotasPorId, serviciosPorId, vetsPorId,
    upsertTarea, upsertMascota, eliminarTareas, alternarCompletada, completarMasivo,
    cancelarTarea, cancelarCita, reordenarTareas, registrarCita,
    citasFuturas, marcas, hoy,
  };
}