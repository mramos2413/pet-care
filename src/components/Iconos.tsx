// frontend/src/components/ui/Iconos.tsx ====================================
import type { ReactNode } from 'react';

export type NombreIcono =
  | 'casa' | 'calendario' | 'cita' | 'huella' | 'servicios' | 'mascota'
  | 'buscar' | 'campana' | 'menu' | 'x' | 'check' | 'izq' | 'der' | 'mas'
  | 'lapiz' | 'basura' | 'reloj' | 'usuario' | 'salir' | 'filtro' | 'deshacer'
  | 'tarjeta' | 'efectivo' | 'transferencia' | 'bano' | 'escudo' | 'comida' | 'pelota';

const TRAZOS: Record<NombreIcono, ReactNode> = {
  casa: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>,
  calendario: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  cita: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M12 13v6M9 16h6" /></>,
  huella: <><circle cx="6.5" cy="9" r="1.8" /><circle cx="11" cy="6.5" r="1.8" /><circle cx="16.5" cy="8" r="1.8" /><path d="M12 12c-3 0-6 2.6-6 5.1 0 1.7 1.3 2.9 3 2.9 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.7 0 3-1.2 3-2.9 0-2.5-3-5.1-6-5.1z" /></>,
  servicios: <><circle cx="6" cy="6" r="2.6" /><circle cx="6" cy="18" r="2.6" /><path d="M8.3 7.6L20 18M8.3 16.4L20 6" /></>,
  mascota: <path d="M12 20s-7-4.4-9-9c-1.3-3 1-7 4.5-7 2 0 3.5 1 4.5 2.5C13 5 14.5 4 16.5 4 20 4 22.3 8 21 11c-2 4.6-9 9-9 9z" />,
  buscar: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  campana: <><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" /><path d="M10 19a2 2 0 0 0 4 0" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 13l4 4L19 7" />,
  izq: <path d="M14 6l-6 6 6 6" />,
  der: <path d="M10 6l6 6-6 6" />,
  mas: <path d="M12 5v14M5 12h14" />,
  lapiz: <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" />,
  basura: <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" />,
  reloj: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></>,
  usuario: <><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 5-5 8-5s6.5 1 8 5" /></>,
  salir: <path d="M9 4H5v16h4M14 8l4 4-4 4M18 12H9" />,
  filtro: <path d="M4 5h16l-6 7v6l-4 2v-8L4 5z" />,
  deshacer: <path d="M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3" />,
  tarjeta: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18" /></>,
  efectivo: <><rect x="3" y="7" width="18" height="10" rx="2" /><circle cx="12" cy="12" r="3" /></>,
  transferencia: <path d="M4 8h13l-3-3M20 16H7l3 3" />,
  bano: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
  escudo: <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z" />,
  comida: <><path d="M4 12h16a8 8 0 0 1-16 0z" /><path d="M9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4" /></>,
  pelota: <><circle cx="12" cy="12" r="9" /><path d="M5 5c4 3 10 3 14 0M5 19c4-3 10-3 14 0" /></>,
};

export function Icono({
  nombre,
  tamano = 18,
  className,
}: {
  nombre: NombreIcono;
  tamano?: number;
  className?: string;
}) {
  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {TRAZOS[nombre]}
    </svg>
  );
}