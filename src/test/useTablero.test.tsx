// frontend/src/test/useTablero.test.tsx ====================================
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useTablero } from '../hooks/useTablero';
import { useDatos } from '../hooks/useDatos';

function montar() {
  const datos = renderHook(() => useDatos());
  const tablero = renderHook(() => useTablero({
    tareas: datos.result.current.datos.tareas,
    mascotasPorId: datos.result.current.mascotasPorId,
    reordenar: datos.result.current.reordenarTareas,
  }));
  return { datos, tablero };
}

describe('useTablero', () => {
  it('busca por título, mascota y etiqueta', () => {
    const { tablero } = montar();
    act(() => tablero.result.current.setBusqueda('desparasitación'));
    expect(tablero.result.current.filtradas.length).toBeGreaterThan(0);
    act(() => tablero.result.current.setBusqueda('Luna'));
    expect(tablero.result.current.filtradas.every((t) => t.mascotaId === 'pet-luna')).toBe(true);
    act(() => tablero.result.current.setBusqueda('zzz-inexistente'));
    expect(tablero.result.current.filtradas).toHaveLength(0);
  });

  it('filtra por categoría y estado, y ordena por prioridad', () => {
    const { tablero } = montar();
    act(() => tablero.result.current.setFCategoria('prevencion'));
    expect(tablero.result.current.filtradas.every((t) => t.categoria === 'prevencion')).toBe(true);
    act(() => tablero.result.current.setFCategoria('todas'));
    act(() => tablero.result.current.setFEstado('vencida'));
    expect(tablero.result.current.filtradas.every((t) => t.estado === 'vencida')).toBe(true);
    act(() => tablero.result.current.setFEstado('todos'));
    act(() => tablero.result.current.setOrden('prioridad'));
    const pesos = tablero.result.current.filtradas.map((t) => t.prioridad);
    expect(pesos[0]).toBe('urgente');
  });

  it('guarda, aplica y elimina vistas persistidas', () => {
    const { tablero } = montar();
    act(() => tablero.result.current.setFCategoria('higiene'));
    act(() => tablero.result.current.setOrden('titulo'));
    act(() => { expect(tablero.result.current.guardarVista('Higiene A-Z')).toBe(true); });
    expect(tablero.result.current.guardarVista('x')).toBe(false);
    act(() => tablero.result.current.setFCategoria('todas'));
    const vista = tablero.result.current.vistas[0];
    act(() => tablero.result.current.aplicarVista(vista));
    expect(tablero.result.current.fCategoria).toBe('higiene');
    expect(tablero.result.current.orden).toBe('titulo');
    act(() => tablero.result.current.eliminarVista(vista.id));
    expect(tablero.result.current.vistas).toHaveLength(0);
  });

  it('selección: alternar, todas y limpiar', () => {
    const { tablero } = montar();
    const id = tablero.result.current.filtradas[0].id;
    act(() => tablero.result.current.alternarSeleccion(id));
    expect(tablero.result.current.seleccion.has(id)).toBe(true);
    act(() => tablero.result.current.alternarSeleccion(id));
    expect(tablero.result.current.seleccion.has(id)).toBe(false);
    act(() => tablero.result.current.seleccionarTodas());
    expect(tablero.result.current.seleccion.size).toBe(tablero.result.current.filtradas.length);
    act(() => tablero.result.current.limpiarSeleccion());
    expect(tablero.result.current.seleccion.size).toBe(0);
  });

  it('arrastre solo activo en orden manual', () => {
    const { tablero } = montar();
    const t = tablero.result.current.filtradas[0];
    expect(tablero.result.current.propsArrastre(t, true).draggable).toBe(false);
    act(() => tablero.result.current.setOrden('manual'));
    expect(tablero.result.current.propsArrastre(t, true).draggable).toBe(true);
    expect(tablero.result.current.propsArrastre(t, false).draggable).toBe(false);
  });
});