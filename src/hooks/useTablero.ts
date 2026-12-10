// frontend/src/hooks/useTablero.ts =========================================
import { useCallback, useMemo, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { claveStorage } from '../config/env';
import { PESO_PRIORIDAD } from '../types/tareas';
import type { CategoriaTarea, EstadoTarea, ID, Mascota, Tarea } from '../types/tareas';
import { useAlmacenamiento } from './useAlmacenamiento';
import { nuevoId } from './utilidades';

export type CampoOrden = 'manual' | 'fecha' | 'prioridad' | 'titulo';
export type VistaTablero = 'lista' | 'tarjetas';

export interface VistaGuardada {
  id: ID;
  nombre: string;
  categoria: CategoriaTarea | 'todas';
  estado: EstadoTarea | 'todos';
  orden: CampoOrden;
  vista: VistaTablero;
}

const esVistas = (v: unknown): v is VistaGuardada[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'object' && x !== null && typeof (x as VistaGuardada).nombre === 'string');

export function useTablero({
  tareas, mascotasPorId, reordenar, vistaInicial = 'lista',
}: {
  tareas: Tarea[];
  mascotasPorId: Map<ID, Mascota>;
  reordenar: (origen: ID, destino: ID) => void;
  vistaInicial?: VistaTablero;
}) {
  const [busqueda, setBusqueda] = useState('');
  const [fCategoria, setFCategoria] = useState<CategoriaTarea | 'todas'>('todas');
  const [fEstado, setFEstado] = useState<EstadoTarea | 'todos'>('todos');
  const [orden, setOrden] = useState<CampoOrden>('fecha');
  const [vista, setVista] = useState<VistaTablero>(vistaInicial);
  const [vistas, setVistas] = useAlmacenamiento<VistaGuardada[]>(claveStorage('vistas'), () => [], esVistas);
  const [seleccion, setSeleccion] = useState<Set<ID>>(new Set());
  const arrastre = useRef<ID | null>(null);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    let lista = tareas.filter((t) => {
      if (fCategoria !== 'todas' && t.categoria !== fCategoria) return false;
      if (fEstado !== 'todos' && t.estado !== fEstado) return false;
      if (!q) return true;
      const mascota = mascotasPorId.get(t.mascotaId)?.nombre ?? '';
      return t.titulo.toLowerCase().includes(q) || mascota.toLowerCase().includes(q) || t.etiquetas.some((e) => e.includes(q));
    });
    if (orden === 'fecha') lista = [...lista].sort((a, b) => `${a.fecha}${a.hora ?? ''}`.localeCompare(`${b.fecha}${b.hora ?? ''}`));
    if (orden === 'prioridad') lista = [...lista].sort((a, b) => PESO_PRIORIDAD[b.prioridad] - PESO_PRIORIDAD[a.prioridad]);
    if (orden === 'titulo') lista = [...lista].sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
    return lista;
  }, [tareas, busqueda, fCategoria, fEstado, orden, mascotasPorId]);

  const alternarSeleccion = useCallback((id: ID) => {
    setSeleccion((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }, []);

  const limpiarSeleccion = useCallback(() => setSeleccion(new Set()), []);
  const seleccionarTodas = useCallback(() => setSeleccion(new Set(filtradas.map((t) => t.id))), [filtradas]);

  const guardarVista = useCallback((nombre: string): boolean => {
    const n = nombre.trim();
    if (n.length < 2) return false;
    setVistas((v) => [...v, { id: nuevoId('vista'), nombre: n, categoria: fCategoria, estado: fEstado, orden, vista }]);
    return true;
  }, [fCategoria, fEstado, orden, vista, setVistas]);

  const aplicarVista = useCallback((v: VistaGuardada) => {
    setFCategoria(v.categoria);
    setFEstado(v.estado);
    setOrden(v.orden);
    setVista(v.vista);
  }, []);

  const eliminarVista = useCallback((id: ID) => setVistas((v) => v.filter((x) => x.id !== id)), [setVistas]);

  const propsArrastre = useCallback((t: Tarea, activo: boolean) => ({
    draggable: activo && orden === 'manual',
    onDragStart: () => { arrastre.current = t.id; },
    onDragEnter: () => {
      if (arrastre.current && arrastre.current !== t.id) reordenar(arrastre.current, t.id);
    },
    onDragOver: (e: DragEvent) => e.preventDefault(),
    onDragEnd: () => { arrastre.current = null; },
  }), [orden, reordenar]);

  return {
    busqueda, setBusqueda, fCategoria, setFCategoria, fEstado, setFEstado, orden, setOrden,
    vista, setVista, vistas, guardarVista, aplicarVista, eliminarVista,
    filtradas, seleccion, alternarSeleccion, limpiarSeleccion, seleccionarTodas, propsArrastre,
  };
}