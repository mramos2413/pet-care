// frontend/src/hooks/useSesion.ts ==========================================
import { useCallback, useState } from 'react';
import { claveStorage } from '../config/env';
import type { Usuario } from '../types/tareas';

const CLAVE_SESION = claveStorage('sesion');

function leerSesion(): Usuario | null {
  try {
    const bruto = localStorage.getItem(CLAVE_SESION);
    if (!bruto) return null;
    const u = JSON.parse(bruto) as Usuario;
    return typeof u?.nombre === 'string' && typeof u?.correo === 'string' ? u : null;
  } catch {
    return null;
  }
}

export function useSesion() {
  const [usuario, setUsuario] = useState<Usuario | null>(leerSesion);

  const entrar = useCallback((u: Usuario, recordar: boolean) => {
    setUsuario(u);
    try {
      if (recordar) localStorage.setItem(CLAVE_SESION, JSON.stringify(u));
      else localStorage.removeItem(CLAVE_SESION);
    } catch {
      /* sesión solo en memoria */
    }
  }, []);

  const salir = useCallback(() => {
    setUsuario(null);
    try {
      localStorage.removeItem(CLAVE_SESION);
    } catch {
      /* nada que limpiar */
    }
  }, []);

  return { usuario, entrar, salir };
}