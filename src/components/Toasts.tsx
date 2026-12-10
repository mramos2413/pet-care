// frontend/src/components/ui/Toasts.tsx ====================================
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../ui/cx';
import { Icono } from './Iconos';

export type TonoToast = 'exito' | 'error' | 'aviso' | 'info';

export interface OpcionesToast {
  titulo: string;
  detalle?: string;
  tono?: TonoToast;
  accion?: { etiqueta: string; alEjecutar: () => void };
  duracion?: number;
}

interface ToastInterno extends OpcionesToast {
  id: number;
}

const Contexto = createContext<{ notificar: (o: OpcionesToast) => void } | null>(null);

export function ProveedorToasts({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastInterno[]>([]);
  const seq = useRef(0);
  const temporizadores = useRef<Map<number, number>>(new Map());

  const quitar = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    const tmp = temporizadores.current.get(id);
    if (tmp !== undefined) {
      window.clearTimeout(tmp);
      temporizadores.current.delete(id);
    }
  }, []);

  const notificar = useCallback(
    (o: OpcionesToast) => {
      const id = ++seq.current;
      setToasts((t) => [...t.slice(-3), { ...o, id }]);
      temporizadores.current.set(
        id,
        window.setTimeout(() => quitar(id), o.duracion ?? (o.accion ? 7000 : 4500)),
      );
    },
    [quitar],
  );

  const valor = useMemo(() => ({ notificar }), [notificar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      {createPortal(
        <div className="toast-region" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={cx(
                'toast',
                t.tono === 'exito' && 'toast--success',
                t.tono === 'error' && 'toast--danger',
                t.tono === 'aviso' && 'toast--warn',
              )}
            >
              <div className="stack stack--sm grow">
                <strong>{t.titulo}</strong>
                {t.detalle && <span className="tiny" style={{ opacity: 0.8 }}>{t.detalle}</span>}
                {t.accion && (
                  <button
                    type="button"
                    className="btn btn--sm btn--soft"
                    onClick={() => {
                      t.accion?.alEjecutar();
                      quitar(t.id);
                    }}
                  >
                    {t.accion.etiqueta}
                  </button>
                )}
              </div>
              <button type="button" className="toast__close" aria-label="Cerrar aviso" onClick={() => quitar(t.id)}>
                <Icono nombre="x" tamano={14} />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </Contexto.Provider>
  );
}

export function useToasts() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useToasts requiere <ProveedorToasts> en el árbol.');
  return ctx;
}