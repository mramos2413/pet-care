// frontend/src/hooks/useAlmacenamiento.ts ==================================
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Estado persistido en localStorage con validación al leer, escritura segura
 * y sincronización entre pestañas (evento `storage`).
 */
export function useAlmacenamiento<T>(
  clave: string,
  semilla: () => T,
  validar?: (v: unknown) => v is T,
) {
  const semillaRef = useRef(semilla);
  semillaRef.current = semilla;
  const validarRef = useRef(validar);
  validarRef.current = validar;

  const [valor, setValor] = useState<T>(() => {
    try {
      const bruto = localStorage.getItem(clave);
      if (bruto !== null) {
        const parsed: unknown = JSON.parse(bruto);
        if (!validarRef.current || validarRef.current(parsed)) return parsed as T;
      }
    } catch {
      /* almacenamiento corrupto o no disponible: semilla limpia */
    }
    return semillaRef.current();
  });

  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      /* cuota llena o modo privado: la app sigue en memoria */
    }
  }, [clave, valor]);

  useEffect(() => {
    const alCambiar = (e: StorageEvent) => {
      if (e.key !== clave || e.newValue === null) return;
      try {
        const parsed: unknown = JSON.parse(e.newValue);
        if (!validarRef.current || validarRef.current(parsed)) setValor(parsed as T);
      } catch {
        /* ignorar escritura ajena inválida */
      }
    };
    window.addEventListener('storage', alCambiar);
    return () => window.removeEventListener('storage', alCambiar);
  }, [clave]);

  const restablecer = useCallback(() => setValor(semillaRef.current()), []);

  return [valor, setValor, restablecer] as const;
}