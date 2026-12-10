// frontend/src/components/ui/Estados.tsx ===================================
import type { ReactNode } from 'react';
import { cx } from '../ui/cx';
import { Icono } from './Iconos';

export function Vacio({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty__icon"><Icono nombre="huella" tamano={24} /></div>
      <h3>{titulo}</h3>
      {descripcion && <p className="small muted" style={{ marginTop: 6 }}>{descripcion}</p>}
      {accion && <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>{accion}</div>}
    </div>
  );
}

export function Esqueleto({
  alto = 16,
  ancho = '100%',
  className,
}: {
  alto?: number | string;
  ancho?: number | string;
  className?: string;
}) {
  return <div className={cx('skeleton', className)} style={{ height: alto, width: ancho }} aria-hidden="true" />;
}