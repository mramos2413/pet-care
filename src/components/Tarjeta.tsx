// frontend/src/components/ui/Tarjeta.tsx ===================================
import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../ui/cx';

export function Tarjeta({
  tinte,
  plana,
  hover,
  className,
  children,
  ...resto
}: HTMLAttributes<HTMLDivElement> & { tinte?: boolean; plana?: boolean; hover?: boolean }) {
  return (
    <div
      className={cx('card', tinte && 'card--tint', plana && 'card--flat', hover && 'card--hover', className)}
      {...resto}
    >
      {children}
    </div>
  );
}

export const FilaKv = ({ k, v }: { k: ReactNode; v: ReactNode }) => (
  <div className="kv">
    <span className="kv__k">{k}</span>
    <span className="kv__v">{v}</span>
  </div>
);

export const Estadistica = ({ valor, etiqueta }: { valor: ReactNode; etiqueta: string }) => (
  <div className="stat">
    <div className="stat__value">{valor}</div>
    <div className="stat__label">{etiqueta}</div>
  </div>
);

export function Avatar({
  src,
  nombre,
  tamano = 'md',
  tipo = 'humano',
}: {
  src?: string;
  nombre: string;
  tamano?: 'sm' | 'md' | 'lg' | 'xl';
  tipo?: 'mascota' | 'humano';
}) {
  const clase = cx('avatar', `avatar--${tamano}`, tipo === 'mascota' ? 'avatar--pet' : 'avatar--human');
  if (src) return <img src={src} alt={nombre} className={clase} loading="lazy" />;
  const iniciales = nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p.charAt(0))
    .join('')
    .toUpperCase();
  return (
    <span
      className={clase}
      role="img"
      aria-label={nombre}
      style={{
        display: 'grid',
        placeItems: 'center',
        fontWeight: 700,
        fontSize: tamano === 'xl' ? 26 : tamano === 'lg' ? 18 : 12,
        background: tipo === 'mascota' ? 'var(--pink-100)' : 'var(--teal-100)',
        color: tipo === 'mascota' ? 'var(--pink-700)' : 'var(--teal-700)',
      }}
    >
      {iniciales}
    </span>
  );
}