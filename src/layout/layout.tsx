// frontend/src/components/layout/Layout.tsx ================================
import { useState } from 'react';
import type { ReactNode } from 'react';
import { env } from '../config/env';
import type { Usuario } from '../types/tareas';
import { Boton } from '../components/Boton';
import { Entrada } from '../components/Campo';
import { cx } from '../ui/cx';
import { Icono } from '../components/Iconos';
import type { NombreIcono } from '../components/Iconos';
import { Insignia } from '../components/Insignia';
import { Avatar } from '../components/Tarjeta';

export type SeccionApp = 'inicio' | 'reservar' | 'calendario' | 'servicios' | 'mascotas';

const NAV: { valor: SeccionApp; etiqueta: string; icono: NombreIcono }[] = [
  { valor: 'inicio', etiqueta: 'Inicio', icono: 'casa' },
  { valor: 'reservar', etiqueta: 'Reservar cita', icono: 'cita' },
  { valor: 'calendario', etiqueta: 'Calendario', icono: 'calendario' },
  { valor: 'servicios', etiqueta: 'Servicios', icono: 'servicios' },
  { valor: 'mascotas', etiqueta: 'Mis mascotas', icono: 'mascota' },
];

export const etiquetaSeccion = (s: SeccionApp): string =>
  NAV.find((n) => n.valor === s)?.etiqueta ?? 'Inicio';

export function BarraLateral({
  seccion,
  onNavegar,
}: {
  seccion: SeccionApp;
  onNavegar: (s: SeccionApp) => void;
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand__mark"><Icono nombre="huella" tamano={20} /></span>
        <span className="grow">
          <span className="brand__name" style={{ display: 'block' }}>Pet-care</span>
          <span className="brand__tag">bienestar animal</span>
        </span>
      </div>
      <span className="side-label">Cuidado</span>
      <nav className="stack stack--sm" aria-label="Secciones">
        {NAV.map((n) => (
          <button
            key={n.valor}
            type="button"
            className={cx('side-item', seccion === n.valor && 'is-active')}
            aria-current={seccion === n.valor ? 'page' : undefined}
            onClick={() => onNavegar(n.valor)}
          >
            <Icono nombre={n.icono} className="side-item__icon" />
            {n.etiqueta}
          </button>
        ))}
      </nav>
      <div className="sidebar__foot stack stack--sm">
        <strong className="small">¿Necesitas ayuda?</strong>
        <span className="tiny">Escríbenos a cuidado@petcare.co y te respondemos el mismo día.</span>
      </div>
      <span className="tiny faint" style={{ padding: '0 12px' }}>v{env.version}</span>
    </aside>
  );
}

export function BarraSuperior({
  seccion,
  usuario,
  busqueda,
  onBusqueda,
  onMenu,
  onNuevaCita,
}: {
  seccion: SeccionApp;
  usuario: Usuario;
  busqueda: string;
  onBusqueda: (v: string) => void;
  onMenu: () => void;
  onNuevaCita: () => void;
}) {
  return (
    <header className="topbar">
      <div className="row">
        <Boton variante="ghost" icono className="only-mobile" aria-label="Abrir menú" onClick={onMenu}>
          <Icono nombre="menu" />
        </Boton>
        <span className="topbar__crumb">
          Pet-care / <strong>{etiquetaSeccion(seccion)}</strong>
        </span>
      </div>
      <div className="row grow" style={{ justifyContent: 'flex-end' }}>
        <div className="grow" style={{ maxWidth: 340 }}>
          <Entrada
            busqueda
            placeholder="Buscar tareas, citas, mascotas…"
            value={busqueda}
            onChange={(e) => onBusqueda(e.target.value)}
            aria-label="Buscar"
          />
        </div>
        <Boton variante="ghost" icono aria-label="Notificaciones">
          <Icono nombre="campana" />
        </Boton>
        <button type="button" className="user-chip">
          <Avatar nombre={usuario.nombre} tamano="sm" />
          <span className="stack" style={{ gap: 0 }}>
            <span className="user-chip__name">{usuario.nombre}</span>
            <span className="user-chip__role">{usuario.rol}</span>
          </span>
        </button>
        <Boton tamano="sm" onClick={onNuevaCita}>
          <Icono nombre="mas" tamano={14} />
          Reservar cita
        </Boton>
      </div>
    </header>
  );
}

export function LayoutApp({
  seccion,
  onNavegar,
  usuario,
  busqueda,
  onBusqueda,
  onNuevaCita,
  children,
}: {
  seccion: SeccionApp;
  onNavegar: (s: SeccionApp) => void;
  usuario: Usuario;
  busqueda: string;
  onBusqueda: (v: string) => void;
  onNuevaCita: () => void;
  children: ReactNode;
}) {
  const [navAbierto, setNavAbierto] = useState(false);
  const navegar = (s: SeccionApp) => {
    setNavAbierto(false);
    onNavegar(s);
  };
  return (
    <div className={cx('app', navAbierto && 'nav-open')}>
      <BarraLateral seccion={seccion} onNavegar={navegar} />
      {navAbierto && <div className="scrim" style={{ zIndex: 29 }} onClick={() => setNavAbierto(false)} />}
      <div style={{ minWidth: 0 }}>
        <BarraSuperior
          seccion={seccion}
          usuario={usuario}
          busqueda={busqueda}
          onBusqueda={onBusqueda}
          onMenu={() => setNavAbierto(true)}
          onNuevaCita={onNuevaCita}
        />
        <main className="main">{children}</main>
      </div>
    </div>
  );
}

export function EncabezadoPagina({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <h1>{titulo}</h1>
        {descripcion && <p className="lead">{descripcion}</p>}
      </div>
      {accion && <div className="row">{accion}</div>}
    </div>
  );
}

export function LayoutAuth({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <section className="auth__brand">
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand__mark"><Icono nombre="huella" tamano={20} /></span>
          <span className="grow">
            <span className="brand__name" style={{ display: 'block' }}>Pet-care</span>
            <span className="brand__tag">bienestar animal</span>
          </span>
        </div>
        <div className="stack">
          <span className="eyebrow">Cuidado veterinario sin estrés</span>
          <h1 className="display">Más momentos juntos. Más bienestar.</h1>
          <p className="lead">
            Agenda, recordatorios e historial de salud de tus mascotas en un solo lugar,
            con el equipo veterinario que ya las conoce.
          </p>
        </div>
        <div className="row row--wrap">
          <Insignia tono="teal" punto>Citas confirmadas</Insignia>
          <Insignia tono="pink" punto>Recordatorios</Insignia>
          <Insignia tono="green" punto>Historial al día</Insignia>
        </div>
        <div style={{ marginTop: 'auto', color: 'var(--cafe-300)', opacity: 0.6 }}>
          <Icono nombre="huella" tamano={120} />
        </div>
      </section>
      <section className="auth__form">
        <div className="auth__box">{children}</div>
      </section>
    </div>
  );
}