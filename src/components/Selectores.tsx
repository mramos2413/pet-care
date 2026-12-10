// frontend/src/components/ui/Selectores.tsx ================================
import type { ReactNode } from 'react';
import { cx } from '../ui/cx';

export function GrupoChips<T extends string>({
  opciones,
  valor,
  onCambio,
  etiqueta,
}: {
  opciones: { valor: T; etiqueta: ReactNode }[];
  valor: T;
  onCambio: (v: T) => void;
  etiqueta?: string;
}) {
  return (
    <div className="chips" role="group" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          className={cx('chip', o.valor === valor && 'is-active')}
          aria-pressed={o.valor === valor}
          onClick={() => onCambio(o.valor)}
        >
          {o.etiqueta}
        </button>
      ))}
    </div>
  );
}

export function Pestanas<T extends string>({
  items,
  valor,
  onCambio,
  etiqueta,
}: {
  items: { valor: T; etiqueta: ReactNode }[];
  valor: T;
  onCambio: (v: T) => void;
  etiqueta?: string;
}) {
  return (
    <div className="tabs" role="tablist" aria-label={etiqueta}>
      {items.map((i) => (
        <button
          key={i.valor}
          type="button"
          role="tab"
          aria-selected={i.valor === valor}
          className={cx('tab', i.valor === valor && 'is-active')}
          onClick={() => onCambio(i.valor)}
        >
          {i.etiqueta}
        </button>
      ))}
    </div>
  );
}

export function OpcionSeleccionable({
  titulo,
  meta,
  seleccionado,
  onSeleccion,
  disabled,
}: {
  titulo: ReactNode;
  meta?: ReactNode;
  seleccionado?: boolean;
  onSeleccion: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={cx('option-card', seleccionado && 'is-selected')}
      aria-pressed={seleccionado}
      disabled={disabled}
      onClick={onSeleccion}
    >
      <span className="option-card__title">{titulo}</span>
      {meta && <span className="option-card__meta">{meta}</span>}
    </button>
  );
}