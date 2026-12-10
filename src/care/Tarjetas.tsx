// frontend/src/components/care/Tarjetas.tsx ================================
import { formatoMoneda } from '../utils/formatoMoneda';
import type { Cita, Mascota, Servicio } from '../types/tareas';
import type { CategoriaTarea } from '../types/tareas';
import { ETIQUETA_CATEGORIA } from '../types/tareas';
import { Boton } from '../components/Boton';
import { cx } from '../ui/cx';
import { Icono } from '../components/Iconos';
import type { NombreIcono } from '../components/Iconos';
import { Insignia, InsigniaEstadoCita } from '../components/Insignia';
import { Avatar } from '../components/Tarjeta';
import { capitalizar, edadEnAnios, formatoFechaLarga, formatoMesCorto } from '../components/formato';

export const ICONO_CATEGORIA: Record<CategoriaTarea, NombreIcono> = {
  salud: 'mascota',
  higiene: 'bano',
  estetica: 'servicios',
  prevencion: 'escudo',
  alimentacion: 'comida',
  actividad: 'pelota',
};

export function TarjetaServicio({
  servicio,
  onReservar,
}: {
  servicio: Servicio;
  onReservar: (s: Servicio) => void;
}) {
  return (
    <article className="card card--hover service-card">
      {servicio.imagenUrl ? (
        <div className="service-card__media">
          <img src={servicio.imagenUrl} alt={servicio.nombre} loading="lazy" />
        </div>
      ) : (
        <div
          className="service-card__media"
          style={{
            display: 'grid',
            placeItems: 'center',
            color: 'var(--cafe-400)',
            background: 'linear-gradient(135deg, var(--teal-100), var(--pink-100))',
          }}
        >
          <Icono nombre={ICONO_CATEGORIA[servicio.categoria]} tamano={44} />
        </div>
      )}
      {servicio.destacado && (
        <Insignia tono="pink" className="service-card__tag">Más reservado</Insignia>
      )}
      <div className="service-card__body">
        <div className="row spread">
          <h3>{servicio.nombre}</h3>
          <Insignia tono="neutral">{ETIQUETA_CATEGORIA[servicio.categoria]}</Insignia>
        </div>
        <p className="small muted">{servicio.descripcion}</p>
        <div className="service-card__meta">
          <span className="row" style={{ gap: 5 }}>
            <Icono nombre="reloj" tamano={13} /> {servicio.duracionMin} min
          </span>
          <span className="row" style={{ gap: 5 }}>
            <Icono nombre="check" tamano={13} /> {servicio.incluye.length} incluidos
          </span>
        </div>
        <div className="row spread">
          <span className="service-card__price">{formatoMoneda(servicio.precioCOP)}</span>
        </div>
        <Boton bloque tamano="sm" onClick={() => onReservar(servicio)}>
          Reservar servicio
        </Boton>
      </div>
    </article>
  );
}

export function TarjetaMascota({
  mascota,
  onVerPerfil,
}: {
  mascota: Mascota;
  onVerPerfil: (m: Mascota) => void;
}) {
  const anios = edadEnAnios(mascota.fechaNacimiento);
  return (
    <div className="card card--hover pet-card">
      <Avatar src={mascota.fotoUrl} nombre={mascota.nombre} tamano="lg" tipo="mascota" />
      <div className="grow stack stack--sm">
        <div className="row spread">
          <h3>{mascota.nombre}</h3>
          <Insignia tono="neutral">{mascota.especie}</Insignia>
        </div>
        <span className="tiny muted">
          {mascota.raza} · {anios} {anios === 1 ? 'año' : 'años'} · {mascota.pesoKg} kg
        </span>
      </div>
      <Boton variante="ghost" tamano="sm" onClick={() => onVerPerfil(mascota)}>
        Ver perfil
      </Boton>
    </div>
  );
}

export function ProximaCita({
  cita,
  servicio,
  mascota,
  onDetalle,
}: {
  cita: Cita;
  servicio: Servicio;
  mascota: Mascota;
  onDetalle: (c: Cita) => void;
}) {
  return (
    <article className="card">
      <div className="next-appt">
        <div className="next-appt__date">
          <div className="next-appt__day">{Number(cita.fecha.slice(8))}</div>
          <div className="next-appt__mon">{formatoMesCorto(cita.fecha)}</div>
        </div>
        <div className="grow stack stack--sm">
          <div className="row spread">
            <h3>{servicio.nombre}</h3>
            <InsigniaEstadoCita estado={cita.estado} />
          </div>
          <p className="small muted">
            {mascota.nombre} · {capitalizar(formatoFechaLarga(cita.fecha))} · {cita.horaInicio}–{cita.horaFin}
          </p>
        </div>
        <Boton variante="soft" tamano="sm" onClick={() => onDetalle(cita)}>
          Ver detalle
        </Boton>
      </div>
    </article>
  );
}

export function AccesoRapido({
  icono,
  tono = 'teal',
  titulo,
  detalle,
  onClick,
}: {
  icono: NombreIcono;
  tono?: 'teal' | 'pink' | 'amber';
  titulo: string;
  detalle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="card card--hover quick-card"
      style={{ textAlign: 'left', width: '100%' }}
      onClick={onClick}
    >
      <span className={cx('quick-card__icon', tono !== 'teal' && `quick-card__icon--${tono}`)}>
        <Icono nombre={icono} tamano={20} />
      </span>
      <span className="stack stack--sm">
        <strong className="small">{titulo}</strong>
        <span className="tiny muted">{detalle}</span>
      </span>
    </button>
  );
}