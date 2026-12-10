// frontend/src/components/ui/Insignia.tsx ==================================
import type { ReactNode } from 'react';
import {
  ETIQUETA_ESTADO_CITA,
  ETIQUETA_ESTADO_TAREA,
  TONO_ESTADO_CITA,
  TONO_ESTADO_TAREA,
} from '../types/tareas';
import type { EstadoCita, EstadoTarea, TonoBadge } from '../types/tareas';
import { cx } from '../ui/cx';

export function Insignia({
  tono = 'neutral',
  punto,
  children,
  className,
}: {
  tono?: TonoBadge;
  punto?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cx('badge', `badge--${tono}`, punto && 'badge--dot', className)}>
      {children}
    </span>
  );
}

export const InsigniaEstadoTarea = ({ estado }: { estado: EstadoTarea }) => (
  <Insignia tono={TONO_ESTADO_TAREA[estado]} punto>
    {ETIQUETA_ESTADO_TAREA[estado]}
  </Insignia>
);

export const InsigniaEstadoCita = ({ estado }: { estado: EstadoCita }) => (
  <Insignia tono={TONO_ESTADO_CITA[estado]} punto>
    {ETIQUETA_ESTADO_CITA[estado]}
  </Insignia>
);