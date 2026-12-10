// frontend/src/components/ui/Capas.tsx =====================================
import { useEffect, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Boton } from './Boton';
import { Icono } from './Iconos';

function useCapa(
  abierto: boolean,
  onCerrar: () => void,
  ref: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!abierto) return;
    const previo = document.activeElement as HTMLElement | null;
    const alTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    const overflowPrevio = document.body.style.overflow;
    document.addEventListener('keydown', alTeclar);
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => {
      document.removeEventListener('keydown', alTeclar);
      document.body.style.overflow = overflowPrevio;
      previo?.focus?.();
    };
  }, [abierto, onCerrar, ref]);
}

export function Modal({
  abierto,
  onCerrar,
  titulo,
  children,
  pie,
}: {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  children: ReactNode;
  pie?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useCapa(abierto, onCerrar, ref);
  if (!abierto) return null;
  return createPortal(
    <>
      <div className="scrim" onClick={onCerrar} />
      <div className="modal card" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ref}>
        <div className="card__head">
          <h3>{titulo}</h3>
          <Boton variante="ghost" icono onClick={onCerrar} aria-label="Cerrar">
            <Icono nombre="x" />
          </Boton>
        </div>
        <div className="stack">{children}</div>
        {pie && (
          <>
            <hr className="divider" />
            <div className="row" style={{ justifyContent: 'flex-end' }}>{pie}</div>
          </>
        )}
      </div>
    </>,
    document.body,
  );
}

export function Cajon({
  abierto,
  onCerrar,
  titulo,
  children,
}: {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useCapa(abierto, onCerrar, ref);
  if (!abierto) return null;
  return createPortal(
    <>
      <div className="scrim" onClick={onCerrar} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ref}>
        <div
          className="row spread"
          style={{ padding: 'var(--sp-5)', borderBottom: '1px solid var(--line)', position: 'sticky', top: 0, background: 'var(--surface)' }}
        >
          <h3>{titulo}</h3>
          <Boton variante="ghost" icono onClick={onCerrar} aria-label="Cerrar">
            <Icono nombre="x" />
          </Boton>
        </div>
        <div className="stack" style={{ padding: 'var(--sp-5)' }}>{children}</div>
      </aside>
    </>,
    document.body,
  );
}