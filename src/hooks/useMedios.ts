// frontend/src/hooks/useMedios.ts ==========================================
import { useEffect, useState } from 'react';

export function useConsultaMedios(consulta: string): boolean {
  const [coincide, setCoincide] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => {
    const mql = window.matchMedia(consulta);
    const alCambiar = (e: MediaQueryListEvent) => setCoincide(e.matches);
    setCoincide(mql.matches);
    mql.addEventListener('change', alCambiar);
    return () => mql.removeEventListener('change', alCambiar);
  }, [consulta]);
  return coincide;
}

export const useEsMovil = (): boolean => useConsultaMedios('(max-width: 900px)');