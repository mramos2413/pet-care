// frontend/src/hooks/useAtajos.ts ==========================================
import { useEffect, useRef } from 'react';

/** Atajos globales: `/` buscar · `N` nueva tarea · `R` reservar. Se ignoran al escribir. */
export function useAtajos({
  alBuscar, alNuevaTarea, alReservar,
}: {
  alBuscar?: () => void;
  alNuevaTarea?: () => void;
  alReservar?: () => void;
}) {
  const manejadores = useRef({ alBuscar, alNuevaTarea, alReservar });
  manejadores.current = { alBuscar, alNuevaTarea, alReservar };

  useEffect(() => {
    const alTeclar = (e: KeyboardEvent) => {
      const objetivo = e.target as HTMLElement | null;
      const escribiendo = !!objetivo && (
        objetivo.tagName === 'INPUT' || objetivo.tagName === 'TEXTAREA' ||
        objetivo.tagName === 'SELECT' || objetivo.isContentEditable
      );
      if (escribiendo || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') {
        e.preventDefault();
        document.querySelector<HTMLInputElement>('.input--search')?.focus();
        manejadores.current.alBuscar?.();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        manejadores.current.alNuevaTarea?.();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        manejadores.current.alReservar?.();
      }
    };
    window.addEventListener('keydown', alTeclar);
    return () => window.removeEventListener('keydown', alTeclar);
  }, []);
}