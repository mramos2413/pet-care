// frontend/src/test/dominio.test.ts ========================================
import { describe, expect, it } from 'vitest';
import { clonarDatosIniciales, datosIniciales } from '../data/tareasiniciales';
import {
  esCita, esEstadoTerminal, esTarea, estaVencida,
  ETIQUETA_ESTADO_TAREA, TONO_ESTADO_CITA, TONO_ESTADO_TAREA,
} from '../types/tareas';
import { franjasDelDia, nuevoId, sumarMinutos } from '../hooks/utilidades';

describe('utilidades de dominio', () => {
  it('suma minutos cruzando la hora', () => {
    expect(sumarMinutos('10:45', 30)).toBe('11:15');
    expect(sumarMinutos('23:50', 20)).toBe('00:10');
  });

  it('genera ids con prefijo y sin colisiones', () => {
    const ids = new Set(Array.from({ length: 200 }, () => nuevoId('tar')));
    expect(ids.size).toBe(200);
    expect([...ids][0]).toMatch(/^tar-/);
  });

  it('franjas: deterministas, con ocupación real del profesional', () => {
    const fecha = '2026-12-10';
    const a = franjasDelDia(fecha, [], 'vet-valentina');
    const b = franjasDelDia(fecha, [], 'vet-valentina');
    expect(a).toEqual(b);
    expect(a.some((f) => !f.disponible)).toBe(true);
    expect(a.some((f) => f.disponible)).toBe(true);
    const ocupada = franjasDelDia(fecha, [{
      id: 'cit-x', codigo: 'PC-9999', mascotaId: 'pet-luna', servicioId: 'svc-chequeo',
      veterinarioId: 'vet-valentina', fecha, horaInicio: '08:00', horaFin: '08:45',
      duracionMin: 45, estado: 'confirmada', costoCOP: 80000, pagada: true,
      creadaEn: '2026-12-01T10:00:00Z',
    }], 'vet-valentina');
    expect(ocupada.find((f) => f.hora === '08:00')?.disponible).toBe(false);
  });
});

describe('guardas y reglas de estado', () => {
  it('esTarea / esCita aceptan la semilla y rechazan basura', () => {
    expect(datosIniciales.tareas.every(esTarea)).toBe(true);
    expect(datosIniciales.citas.every(esCita)).toBe(true);
    expect(esTarea({ id: 'x' })).toBe(false);
    expect(esCita(null)).toBe(false);
    expect(esTarea({ ...datosIniciales.tareas[0], categoria: 'inventada' })).toBe(false);
  });

  it('estaVencida y estados terminales', () => {
    expect(estaVencida({ fecha: '2026-12-01', estado: 'pendiente' }, '2026-12-07')).toBe(true);
    expect(estaVencida({ fecha: '2026-12-01', estado: 'completada' }, '2026-12-07')).toBe(false);
    expect(estaVencida({ fecha: '2026-12-09', estado: 'pendiente' }, '2026-12-07')).toBe(false);
    expect(esEstadoTerminal('cancelada')).toBe(true);
    expect(esEstadoTerminal('en_progreso')).toBe(false);
  });

  it('todo estado tiene etiqueta y tono en el UI Kit', () => {
    (Object.keys(TONO_ESTADO_TAREA) as (keyof typeof TONO_ESTADO_TAREA)[]).forEach((e) => {
      expect(ETIQUETA_ESTADO_TAREA[e].length).toBeGreaterThan(0);
      expect(TONO_ESTADO_TAREA[e]).toMatch(/teal|green|pink|warn|danger|info|neutral/);
    });
    expect(Object.keys(TONO_ESTADO_CITA)).toHaveLength(5);
  });
});

describe('semilla', () => {
  it('es íntegra y referencialmente coherente', () => {
    const d = datosIniciales;
    const mascotas = new Set(d.mascotas.map((m) => m.id));
    const servicios = new Set(d.servicios.map((s) => s.id));
    const vets = new Set(d.veterinarios.map((v) => v.id));
    d.tareas.forEach((t) => expect(mascotas.has(t.mascotaId)).toBe(true));
    d.citas.forEach((c) => {
      expect(mascotas.has(c.mascotaId)).toBe(true);
      expect(servicios.has(c.servicioId)).toBe(true);
      expect(vets.has(c.veterinarioId)).toBe(true);
      expect(c.horaFin > c.horaInicio).toBe(true);
    });
  });

  it('clonarDatosIniciales devuelve copia profunda independiente', () => {
    const copia = clonarDatosIniciales();
    copia.tareas[0].titulo = 'mutado';
    expect(datosIniciales.tareas[0].titulo).not.toBe('mutado');
  });
});