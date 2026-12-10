// frontend/src/test/almacenamiento.test.tsx ================================
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAlmacenamiento } from '../hooks/useAlmacenamiento';
import { useSesion } from '../hooks/useSesion';
import { useEsMovil } from '../hooks/useMedios';
import { useAtajos } from '../hooks/useAtajos';
import { emitirCambioMedios } from './setup';
import type { Usuario } from '../types/tareas';

const esNumero = (v: unknown): v is number => typeof v === 'number';

describe('useAlmacenamiento', () => {
  it('persiste, relee y valida al cargar', () => {
    const { result, unmount } = renderHook(() => useAlmacenamiento<number>('k1', () => 7, esNumero));
    act(() => result.current[1](42));
    expect(localStorage.getItem('k1')).toBe('42');
    unmount();
    const { result: relectura } = renderHook(() => useAlmacenamiento<number>('k1', () => 7, esNumero));
    expect(relectura.current[0]).toBe(42);
  });

  it('descarta contenido corrupto y usa la semilla', () => {
    localStorage.setItem('k2', '{"no":"soy un número"}');
    const { result } = renderHook(() => useAlmacenamiento<number>('k2', () => 7, esNumero));
    expect(result.current[0]).toBe(7);
  });

  it('sincroniza entre pestañas con el evento storage', () => {
    const { result } = renderHook(() => useAlmacenamiento<number>('k3', () => 1, esNumero));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'k3', newValue: '99' }));
    });
    expect(result.current[0]).toBe(99);
  });

  it('restablecer vuelve a la semilla', () => {
    const { result } = renderHook(() => useAlmacenamiento<number>('k4', () => 5, esNumero));
    act(() => result.current[1](8));
    act(() => result.current[2]());
    expect(result.current[0]).toBe(5);
  });
});

describe('useSesion', () => {
  const usuario: Usuario = { id: 'usr-1', nombre: 'Laura Gómez', correo: 'laura@ejemplo.com', rol: 'propietario' };

  it('entrar con recordar persiste; salir limpia', () => {
    const { result } = renderHook(() => useSesion());
    act(() => result.current.entrar(usuario, true));
    expect(result.current.usuario?.correo).toBe('laura@ejemplo.com');
    expect(localStorage.getItem('petcare:v1:sesion')).toContain('laura@ejemplo.com');
    act(() => result.current.salir());
    expect(result.current.usuario).toBeNull();
    expect(localStorage.getItem('petcare:v1:sesion')).toBeNull();
  });

  it('entrar sin recordar no persiste', () => {
    const { result } = renderHook(() => useSesion());
    act(() => result.current.entrar(usuario, false));
    expect(result.current.usuario).not.toBeNull();
    expect(localStorage.getItem('petcare:v1:sesion')).toBeNull();
  });
});

describe('useEsMovil y useAtajos', () => {
  it('reacciona al cambio de medio', () => {
    const { result } = renderHook(() => useEsMovil());
    expect(result.current).toBe(false);
    act(() => emitirCambioMedios('(max-width: 900px)', true));
    expect(result.current).toBe(true);
  });

  it('atajos N y R disparan; se ignoran al escribir', () => {
    const alNuevaTarea = vi.fn();
    const alReservar = vi.fn();
    renderHook(() => useAtajos({ alNuevaTarea, alReservar }));
    fireEvent.keyDown(window, { key: 'n' });
    fireEvent.keyDown(window, { key: 'r' });
    expect(alNuevaTarea).toHaveBeenCalledTimes(1);
    expect(alReservar).toHaveBeenCalledTimes(1);
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    fireEvent.keyDown(input, { key: 'n' });
    expect(alNuevaTarea).toHaveBeenCalledTimes(1);
    input.remove();
  });
});

import { vi } from 'vitest';
import { fireEvent } from '@testing-library/react';