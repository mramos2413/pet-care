// frontend/src/components/ui/Boton.tsx =====================================
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '../ui/cx';

export type VarianteBoton = 'primary' | 'outline' | 'soft' | 'ghost' | 'danger';

export interface PropsBoton extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton;
  tamano?: 'sm' | 'md' | 'lg';
  bloque?: boolean;
  icono?: boolean;
  cargando?: boolean;
  children?: ReactNode;
}

export function Boton({
  variante = 'primary',
  tamano = 'md',
  bloque,
  icono,
  cargando,
  className,
  children,
  disabled,
  type = 'button',
  ...resto
}: PropsBoton) {
  return (
    <button
      type={type}
      className={cx(
        'btn',
        `btn--${variante}`,
        tamano !== 'md' && `btn--${tamano}`,
        bloque && 'btn--block',
        icono && 'btn--icon',
        cargando && 'is-loading',
        className,
      )}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...resto}
    >
      {children}
    </button>
  );
}