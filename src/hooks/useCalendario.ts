// frontend/src/hooks/useCalendario.ts ======================================
import { useCallback, useMemo, useState } from 'react';
import { claveFecha } from '../ui/Calendario';
import type { Cita, FechaISO, Tarea } from '../types/tareas';

export function useCalendario({ citas, tareas }: { citas: Cita[]; tareas: Tarea[] }) {
  const [mes, setMes] = useState<Date>(() => new Date());
  const [diaSel, setDiaSel] = useState<FechaISO>(() => claveFecha(new Date()));

  const marcas = useMemo(() => {
    const set = new Set<FechaISO>();
    citas.forEach((c) => { if (c.estado !== 'cancelada') set.add(c.fecha); });
    tareas.forEach((t) => { if (t.estado !== 'cancelada') set.add(t.fecha); });
    return set;
  }, [citas, tareas]);

  const citasDia = useMemo(
    () => citas.filter((c) => c.fecha === diaSel && c.estado !== 'cancelada').sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)),
    [citas, diaSel],
  );
  const tareasDia = useMemo(
    () => tareas.filter((t) => t.fecha === diaSel && t.estado !== 'cancelada').sort((a, b) => (a.hora ?? '').localeCompare(b.hora ?? '')),
    [tareas, diaSel],
  );

  const irMes = useCallback((delta: number) => setMes((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1)), []);
  const irHoy = useCallback(() => {
    const d = new Date();
    setMes(new Date(d.getFullYear(), d.getMonth(), 1));
    setDiaSel(claveFecha(d));
  }, []);
  const irAFecha = useCallback((f: FechaISO) => {
    setDiaSel(f);
    setMes(new Date(Number(f.slice(0, 4)), Number(f.slice(5, 7)) - 1, 1));
  }, []);

  return { mes, setMes, diaSel, setDiaSel, marcas, citasDia, tareasDia, irMes, irHoy, irAFecha };
}