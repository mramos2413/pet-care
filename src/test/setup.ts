// frontend/src/test/setup.ts ===============================================
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

/* matchMedia con listeners reales para poder probar useMedios */
const oyentes = new Map<string, Set<(e: MediaQueryListEvent) => void>>();

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((consulta: string) => ({
    matches: false,
    media: consulta,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: (_tipo: string, cb: (e: MediaQueryListEvent) => void) => {
      if (!oyentes.has(consulta)) oyentes.set(consulta, new Set());
      oyentes.get(consulta)!.add(cb);
    },
    removeEventListener: (_tipo: string, cb: (e: MediaQueryListEvent) => void) => {
      oyentes.get(consulta)?.delete(cb);
    },
    dispatchEvent: vi.fn(),
  })),
});

export function emitirCambioMedios(consulta: string, matches: boolean): void {
  oyentes.get(consulta)?.forEach((cb) => cb({ matches, media: consulta } as MediaQueryListEvent));
}

/* jsdom no trae randomUUID: fallback determinista para ids de prueba */
if (typeof window.crypto.randomUUID !== 'function') {
  Object.defineProperty(window.crypto, 'randomUUID', {
    value: () => `test-${Math.random().toString(16).slice(2)}-${Date.now().toString(16)}`,
  });
}

beforeEach(() => {
  localStorage.clear();
  oyentes.clear();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});