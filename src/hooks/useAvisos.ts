// frontend/src/hooks/useAvisos.ts ==========================================
import { useMemo } from 'react';
import { useToasts } from '../components/Toasts';
import type { TonoToast } from '../components/Toasts';

/** Avisos con botón Deshacer cableado al snapshot que devuelve cada acción del store. */
export function useAvisos() {
  const { notificar } = useToasts();
  return useMemo(() => {
    const emitir = (tono: TonoToast, titulo: string, detalle?: string, deshacer?: () => void) =>
      notificar({ tono, titulo, detalle, accion: deshacer ? { etiqueta: 'Deshacer', alEjecutar: deshacer } : undefined });
    return {
      exito: (titulo: string, detalle?: string, deshacer?: () => void) => emitir('exito', titulo, detalle, deshacer),
      info: (titulo: string, detalle?: string, deshacer?: () => void) => emitir('info', titulo, detalle, deshacer),
      aviso: (titulo: string, detalle?: string, deshacer?: () => void) => emitir('aviso', titulo, detalle, deshacer),
      error: (titulo: string, detalle?: string, deshacer?: () => void) => emitir('error', titulo, detalle, deshacer),
    };
  }, [notificar]);
}