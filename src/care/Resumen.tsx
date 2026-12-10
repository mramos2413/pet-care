// frontend/src/components/care/Resumen.tsx =================================
import type { ReactNode } from 'react';
import { formatoMoneda } from '../utils/formatoMoneda';
import type { FechaISO, HoraHHMM, Mascota, Servicio, Veterinario } from '../types/tareas';
import { Boton } from '../components/Boton';
import { Icono } from '../components/Iconos';
import { FilaKv } from '../components/Tarjeta';
import { capitalizar, formatoFechaLarga } from '../components/formato';

export function PanelResumen({
  mascota,
  servicio,
  veterinario,
  fecha,
  horaInicio,
  horaFin,
  duracionMin,
  costoCOP,
  onConfirmar,
  confirmando,
  children,
}: {
  mascota: Mascota;
  servicio: Servicio;
  veterinario: Veterinario;
  fecha: FechaISO;
  horaInicio: HoraHHMM;
  horaFin: HoraHHMM;
  duracionMin: number;
  costoCOP: number;
  onConfirmar: () => void;
  confirmando?: boolean;
  children?: ReactNode;
}) {
  return (
    <aside className="card card--tint summary stack">
      <h3>Resumen de tu reserva</h3>
      <div>
        <FilaKv k="Mascota" v={`${mascota.nombre} · ${mascota.raza}`} />
        <FilaKv k="Servicio" v={servicio.nombre} />
        <FilaKv k="Profesional" v={veterinario.nombre} />
        <FilaKv k="Fecha" v={capitalizar(formatoFechaLarga(fecha))} />
        <FilaKv k="Horario" v={`${horaInicio} – ${horaFin}`} />
        <FilaKv k="Duración" v={`${duracionMin} min`} />
      </div>
      <div className="summary__total">
        <span className="small muted">Total a pagar</span>
        <strong>{formatoMoneda(costoCOP)}</strong>
      </div>
      <p className="tiny faint">Impuestos incluidos. Cancelación gratis hasta 24 h antes.</p>
      {children}
      <Boton bloque cargando={confirmando} onClick={onConfirmar}>
        Confirmar reserva
      </Boton>
    </aside>
  );
}

export function HeroConfirmacion({
  codigo,
  titulo = 'Cita confirmada',
  descripcion = 'Te enviamos el comprobante y los recordatorios por correo.',
}: {
  codigo: string;
  titulo?: string;
  descripcion?: string;
}) {
  return (
    <section className="confirm-hero stack">
      <div className="confirm-check"><Icono nombre="check" tamano={28} /></div>
      <span className="eyebrow">Reserva confirmada</span>
      <h1>{titulo}</h1>
      <p className="lead muted">{descripcion}</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <span className="tiny muted">Código de reserva</span>
        <span className="code">{codigo}</span>
      </div>
    </section>
  );
}