// frontend/src/components/ui/Calendario.tsx ================================
import { useMemo } from 'react';
import type { DiaCalendario, FechaISO, HoraHHMM, SlotHorario } from '../types/tareas';
import { Boton } from './Boton';
import { cx } from '../ui/cx';
import { Icono } from './Iconos';
import { capitalizar, formatoFechaLarga } from './formato';

const CABECERAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const SIN_MARCAS: ReadonlySet<FechaISO> = new Set();

export const claveFecha = (d: Date): FechaISO =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function construirMes(
  mes: Date,
  hoy: FechaISO,
  marcas: ReadonlySet<FechaISO>,
  seleccion?: FechaISO,
): DiaCalendario[] {
  const primero = new Date(mes.getFullYear(), mes.getMonth(), 1);
  const offset = (primero.getDay() + 6) % 7;
  const inicio = new Date(primero);
  inicio.setDate(1 - offset);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    const fecha = claveFecha(d);
    return {
      fecha,
      enMesActual: d.getMonth() === mes.getMonth(),
      esHoy: fecha === hoy,
      tieneEventos: marcas.has(fecha),
      seleccionado: fecha === seleccion,
    };
  });
}

export function Calendario({
  mes,
  onMes,
  seleccion,
  onSeleccion,
  marcas = SIN_MARCAS,
  minimo,
}: {
  mes: Date;
  onMes: (m: Date) => void;
  seleccion?: FechaISO;
  onSeleccion: (f: FechaISO) => void;
  marcas?: ReadonlySet<FechaISO>;
  minimo?: FechaISO;
}) {

// 1. Crear "hoy" a medianoche (sin horas que bloqueen)
const hoyFecha = new Date();
hoyFecha.setHours(0, 0, 0, 0);

// 2. Convertir a texto con GUIONES: "2026-12-11"
const hoyISO = `${hoyFecha.getFullYear()}-${String(hoyFecha.getMonth() + 1).padStart(2, '0')}-${String(hoyFecha.getDate()).padStart(2, '0')}`;

// 3. Pasar el texto correcto a construirMes
const dias = useMemo(
  () => construirMes(mes, hoyISO, marcas, seleccion),
  [mes, hoyISO, marcas, seleccion],
);
  const titulo = capitalizar(
    new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(mes),
  );
  return (
    <div className="card">
      <div className="cal-toolbar">
        <Boton variante="ghost" icono aria-label="Mes anterior" onClick={() => onMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))}>
          <Icono nombre="izq" />
        </Boton>
        <h3>{titulo}</h3>
        <Boton variante="ghost" icono aria-label="Mes siguiente" onClick={() => onMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))}>
          <Icono nombre="der" />
        </Boton>
      </div>
      <div className="cal">
        {CABECERAS.map((c) => (
          <span key={c} className="cal-head">{c}</span>
        ))}
        {dias.map((d) => {
          const bloqueado = !!minimo && d.fecha < minimo;
          return (
            <button
              key={d.fecha}
              type="button"
              className={cx(
                'cal-day',
                !d.enMesActual && 'is-outside',
                d.esHoy && 'is-today',
                d.seleccionado && 'is-selected',
                bloqueado && 'is-disabled',
              )}
              disabled={bloqueado}
              aria-pressed={d.seleccionado}
              aria-label={formatoFechaLarga(d.fecha)}
              onClick={() => onSeleccion(d.fecha)}
            >
              {Number(d.fecha.slice(8))}
              {d.tieneEventos && <span className="cal-day__dot" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Franjas({
  franjas,
  seleccion,
  onSeleccion,
}: {
  franjas: SlotHorario[];
  seleccion?: HoraHHMM;
  onSeleccion: (h: HoraHHMM) => void;
}) {
  return (
    <div className="slots" role="group" aria-label="Horarios disponibles">
      {franjas.map((f) => (
        <button
          key={f.hora}
          type="button"
          className={cx('slot', f.hora === seleccion && 'is-selected')}
          disabled={!f.disponible}
          aria-pressed={f.hora === seleccion}
          onClick={() => onSeleccion(f.hora)}
        >
          {f.hora}
        </button>
      ))}
    </div>
  );
}