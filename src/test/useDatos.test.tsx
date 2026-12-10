// frontend/src/test/useDatos.test.tsx ======================================
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDatos } from '../hooks/useDatos';
import { clonarDatosIniciales } from '../data/tareasiniciales';
import type { Tarea } from '../types/tareas';

const nuevaTarea = (id: string, extra?: Partial<Tarea>): Tarea => ({
  ...clonarDatosIniciales().tareas[0],
  id,
  titulo: `Tarea ${id}`,
  ...extra,
});

describe('useDatos · CRUD optimista con deshacer', () => {
  it('crear y editar tareas', () => {
    const { result } = renderHook(() => useDatos());
    const total = result.current.datos.tareas.length;
    act(() => { result.current.upsertTarea(nuevaTarea('tar-n1')); });
    expect(result.current.datos.tareas).toHaveLength(total + 1);
    act(() => { result.current.upsertTarea(nuevaTarea('tar-n1', { titulo: 'Editada' })); });
    expect(result.current.datos.tareas).toHaveLength(total + 1);
    expect(result.current.datos.tareas.find((t) => t.id === 'tar-n1')?.titulo).toBe('Editada');
  });

 it('eliminar devuelve deshacer que restaura la posición', () => {
  const { result } = renderHook(() => useDatos());
  const objetivo = result.current.datos.tareas[2];
  
  // ✅ Declaración flexible: acepta cualquier función
  let deshacer: () => void = () => {};
  
  act(() => { 
    deshacer = result.current.eliminarTareas([objetivo.id]); 
  });
  
  expect(result.current.datos.tareas.some((t) => t.id === objetivo.id)).toBe(false);
  
  act(() => deshacer());
  
  expect(result.current.datos.tareas[2].id).toBe(objetivo.id);
});

 it('eliminar devuelve deshacer que restaura la posición', () => {
  const { result } = renderHook(() => useDatos());
  const objetivo = result.current.datos.tareas[2];
  
  // ✅ Declaración flexible: acepta cualquier función
  let deshacer: () => void = () => {};
  
  act(() => { 
    deshacer = result.current.eliminarTareas([objetivo.id]); 
  });
  
  expect(result.current.datos.tareas.some((t) => t.id === objetivo.id)).toBe(false);
  
  act(() => deshacer());
  
  expect(result.current.datos.tareas[2].id).toBe(objetivo.id);
});
  });

 it('eliminar devuelve deshacer que restaura la posición', () => {
  const { result } = renderHook(() => useDatos());
  const objetivo = result.current.datos.tareas[2];
  
  // ✅ Declaración flexible: acepta cualquier función
  let deshacer: () => void = () => {};
  
  act(() => { 
    deshacer = result.current.eliminarTareas([objetivo.id]); 
  });
  
  expect(result.current.datos.tareas.some((t) => t.id === objetivo.id)).toBe(false);
  
  act(() => deshacer());
  
  expect(result.current.datos.tareas[2].id).toBe(objetivo.id);
});

  it('reordenar mueve la tarea al destino', () => {
    const { result } = renderHook(() => useDatos());
    const [a, , c] = result.current.datos.tareas;
    act(() => result.current.reordenarTareas(a.id, c.id));
    const idxA = result.current.datos.tareas.findIndex((t) => t.id === a.id);
    const idxC = result.current.datos.tareas.findIndex((t) => t.id === c.id);
    expect(idxA).toBeGreaterThan(idxC);
  });

  it('registrarCita añade cita y tarea vinculada', () => {
    const { result } = renderHook(() => useDatos());
    const base = clonarDatosIniciales();
    const cita = { ...base.citas[0], id: 'cit-n9', codigo: 'PC-7777' };
    const tarea = nuevaTarea('tar-n9', { titulo: 'Cita: Chequeo médico' });
    act(() => result.current.registrarCita(cita, tarea));
    expect(result.current.datos.citas[0].id).toBe('cit-n9');
    expect(result.current.datos.tareas[0].id).toBe('tar-n9');
    expect(result.current.citasFuturas.some((c) => c.id === 'cit-n9')).toBe(true);
    expect(result.current.marcas.has(cita.fecha)).toBe(true);
  });

 it('eliminar devuelve deshacer que restaura la posición', () => {
  const { result } = renderHook(() => useDatos());
  const objetivo = result.current.datos.tareas[2];
  
  // ✅ Declaración flexible: acepta cualquier función
  let deshacer: () => void = () => {};
  
  act(() => { 
    deshacer = result.current.eliminarTareas([objetivo.id]); 
  });
  
  expect(result.current.datos.tareas.some((t) => t.id === objetivo.id)).toBe(false);
  
  act(() => deshacer());
  
  expect(result.current.datos.tareas[2].id).toBe(objetivo.id);
});


  it('persiste entre montajes y restablece la semilla', () => {
    const { result, unmount } = renderHook(() => useDatos());
    act(() => { result.current.upsertTarea(nuevaTarea('tar-persist')); });
    unmount();
    const { result: segundo } = renderHook(() => useDatos());
    expect(segundo.current.datos.tareas.some((t) => t.id === 'tar-persist')).toBe(true);
    act(() => segundo.current.restablecer());
    expect(segundo.current.datos.tareas.some((t) => t.id === 'tar-persist')).toBe(false);
  })