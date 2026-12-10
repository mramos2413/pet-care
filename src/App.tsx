// frontend/src/App.tsx =====================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import React from 'react';

import {
  AccesoRapido, AreaTexto, Avatar, Boton, Cajon, Calendario, Casilla, EncabezadoPagina,
  Entrada, Estadistica, FilaKv, Franjas, GrupoChips, HeroConfirmacion, Icono, Insignia,
  InsigniaEstadoCita, InsigniaEstadoTarea, LineaTiempo, LayoutApp, LayoutAuth, Modal,
  OpcionSeleccionable, PanelResumen, Pasos, Pestanas, ProveedorToasts, ProximaCita,
  Tarjeta, TarjetaMascota, TarjetaServicio, Vacio, capitalizar, claveFecha,
  edadEnAnios, formatoFechaCorta, formatoFechaLarga,
} from './components';
import type { SeccionApp } from './components';
import { formatoMoneda } from '../src/utils/formatoMoneda';
import {
  ahoraISO, nuevoId, useAtajos, useAvisos, useCalendario, useDatos, useEsMovil,
  useReserva, useSesion, useTablero,
} from './hooks';
import type { CampoOrden } from './hooks';
import {
  CATEGORIAS_TAREA, DURACIONES_MIN, ESTADOS_TAREA, ETIQUETA_CATEGORIA, METODOS_PAGO,
  PRIORIDADES_TAREA, RECURRENCIAS,
} from './types/tareas';
import type {
  CategoriaTarea, Cita, EstadoTarea, ID, Mascota, PrioridadTarea, Recurrencia, Tarea,
  TonoBadge, Usuario,
} from './types/tareas';

const TONO_PRIORIDAD: Record<PrioridadTarea, TonoBadge> = {
  baja: 'neutral', media: 'info', alta: 'warn', urgente: 'danger',
};

/* ── Formularios ────────────────────────────────────────────────────────── */
function FormularioTarea({
  inicial, mascotaPre, mascotas, onGuardar, onCerrar,
}: {
  inicial?: Tarea;
  mascotaPre?: ID;
  mascotas: Mascota[];
  onGuardar: (t: Tarea) => void;
  onCerrar: () => void;
}) {
  const [campos, setCampos] = useState({
    titulo: inicial?.titulo ?? '',
    descripcion: inicial?.descripcion ?? '',
    mascotaId: inicial?.mascotaId ?? mascotaPre ?? mascotas[0]?.id ?? '',
    categoria: (inicial?.categoria ?? 'salud') as CategoriaTarea,
    prioridad: (inicial?.prioridad ?? 'media') as PrioridadTarea,
    fecha: inicial?.fecha ?? claveFecha(new Date()),
    hora: inicial?.hora ?? '',
    recurrencia: (inicial?.recurrencia ?? 'unica') as Recurrencia,
    recordatorio: inicial?.recordatorio.activo ?? true,
  });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const fijar = <K extends keyof typeof campos>(k: K, v: (typeof campos)[K]) => {
    setCampos((c) => ({ ...c, [k]: v }));
    setErrores((e) => ({ ...e, [k]: '' }));
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (campos.titulo.trim().length < 4) errs.titulo = 'Mínimo 4 caracteres.';
    if (!campos.fecha) errs.fecha = 'Elige una fecha.';
    if (!campos.mascotaId) errs.mascotaId = 'Selecciona una mascota.';
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;
    onGuardar({
      id: inicial?.id ?? nuevoId('tar'),
      mascotaId: campos.mascotaId,
      titulo: campos.titulo.trim(),
      descripcion: campos.descripcion.trim() || undefined,
      categoria: campos.categoria,
      estado: inicial?.estado ?? 'pendiente',
      prioridad: campos.prioridad,
      fecha: campos.fecha,
      hora: campos.hora || undefined,
      recurrencia: campos.recurrencia,
      responsableId: inicial?.responsableId,
      servicioId: inicial?.servicioId,
      costoCOP: inicial?.costoCOP,
      recordatorio: {
        activo: campos.recordatorio,
        canal: inicial?.recordatorio.canal ?? 'correo',
       minutosAntes: inicial?.recordatorio.minutosAntes ?? 30,    },
      etiquetas: inicial?.etiquetas ?? [],
      completadaEn: inicial?.completadaEn,
      creadaEn: inicial?.creadaEn ?? ahoraISO(),
      actualizadaEn: ahoraISO(),
    });
  };
  return (
    <form className="stack" onSubmit={enviar} noValidate>
      <Entrada etiqueta="Título" requerido placeholder="Ej.: Refuerzo de vacuna" value={campos.titulo} error={errores.titulo} onChange={(e) => fijar('titulo', e.target.value)} />
      <div className="form-grid">
        <SeleccionMascota valor={campos.mascotaId} mascotas={mascotas} error={errores.mascotaId} onCambio={(v) => fijar('mascotaId', v)} />
        <SeleccionCategoria valor={campos.categoria} onCambio={(v) => fijar('categoria', v)} />
      </div>
      <div className="form-grid">
        <SeleccionPrioridad valor={campos.prioridad} onCambio={(v) => fijar('prioridad', v)} />
        <SeleccionRecurrencia valor={campos.recurrencia} onCambio={(v) => fijar('recurrencia', v)} />
      </div>
      <div className="form-grid">
        <Entrada type="date" etiqueta="Fecha" requerido value={campos.fecha} error={errores.fecha} onChange={(e) => fijar('fecha', e.target.value)} />
        <Entrada type="time" etiqueta="Hora (opcional)" value={campos.hora} onChange={(e) => fijar('hora', e.target.value)} />
      </div>
      <AreaTexto etiqueta="Notas" placeholder="Detalles, síntomas, indicaciones…" value={campos.descripcion} onChange={(e) => fijar('descripcion', e.target.value)} />
      <Casilla checked={campos.recordatorio} onChange={(e) => fijar('recordatorio', e.target.checked)}>
        Recordarme {(30)} min antes por correo
      </Casilla>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <Boton variante="ghost" onClick={onCerrar}>Cancelar</Boton>
        <Boton type="submit">{inicial ? 'Guardar cambios' : 'Crear tarea'}</Boton>
      </div>
    </form>
  );
}

function SeleccionMascota({ valor, mascotas, error, onCambio }: { valor: string; mascotas: Mascota[]; error?: string; onCambio: (v: string) => void }) {
  return (
    <SeleccionEtiqueta etiqueta="Mascota" requerido error={error} valor={valor} onCambio={onCambio}>
      {mascotas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
    </SeleccionEtiqueta>
  );
}
function SeleccionCategoria({ valor, onCambio }: { valor: CategoriaTarea; onCambio: (v: CategoriaTarea) => void }) {
  return (
    <SeleccionEtiqueta etiqueta="Categoría" valor={valor} onCambio={(v) => onCambio(v as CategoriaTarea)}>
      {CATEGORIAS_TAREA.map((c) => <option key={c} value={c}>{ETIQUETA_CATEGORIA[c]}</option>)}
    </SeleccionEtiqueta>
  );
}
function SeleccionPrioridad({ valor, onCambio }: { valor: PrioridadTarea; onCambio: (v: PrioridadTarea) => void }) {
  return (
    <SeleccionEtiqueta etiqueta="Prioridad" valor={valor} onCambio={(v) => onCambio(v as PrioridadTarea)}>
      {PRIORIDADES_TAREA.map((p) => <option key={p} value={p}>{capitalizar(p)}</option>)}
    </SeleccionEtiqueta>
  );
}
function SeleccionRecurrencia({ valor, onCambio }: { valor: Recurrencia; onCambio: (v: Recurrencia) => void }) {
  return (
    <SeleccionEtiqueta etiqueta="Recurrencia" valor={valor} onCambio={(v) => onCambio(v as Recurrencia)}>
      {RECURRENCIAS.map((r) => <option key={r} value={r}>{capitalizar(r)}</option>)}
    </SeleccionEtiqueta>
  );
}
function SeleccionEtiqueta({ etiqueta, requerido, error, valor, onCambio, children }: { etiqueta: string; requerido?: boolean; error?: string; valor: string; onCambio: (v: string) => void; children: React.ReactNode }) {
  return (
    <div className={error ? 'field field--error' : 'field'}>
      <label className="label">{etiqueta}{requerido && <span className="label__req"> *</span>}</label>
      <select className="select" value={valor} onChange={(e) => onCambio(e.target.value)}>{children}</select>
      {error && <span className="hint hint--error" role="alert">{error}</span>}
    </div>
  );
}

function FormularioMascota({ inicial, onGuardar, onCerrar }: { inicial?: Mascota; onGuardar: (m: Mascota) => void; onCerrar: () => void }) {
  const [campos, setCampos] = useState({
    nombre: inicial?.nombre ?? '',
    especie: (inicial?.especie ?? 'perro') as Mascota['especie'],
    raza: inicial?.raza ?? '',
    sexo: (inicial?.sexo ?? 'hembra') as Mascota['sexo'],
    fechaNacimiento: inicial?.fechaNacimiento ?? claveFecha(new Date()),
    pesoKg: inicial ? String(inicial.pesoKg) : '',
  });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const fijar = (k: keyof typeof campos, v: string) => {
    setCampos((c) => ({ ...c, [k]: v }));
    setErrores((e) => ({ ...e, [k]: '' }));
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const peso = Number(campos.pesoKg.replace(',', '.'));
    if (campos.nombre.trim().length < 2) errs.nombre = 'Mínimo 2 caracteres.';
    if (!campos.pesoKg || Number.isNaN(peso) || peso <= 0 || peso > 120) errs.pesoKg = 'Peso entre 0 y 120 kg.';
    if (!campos.fechaNacimiento) errs.fechaNacimiento = 'Fecha requerida.';
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;
    onGuardar({
      id: inicial?.id ?? nuevoId('pet'),
      nombre: campos.nombre.trim(),
      especie: campos.especie,
      raza: campos.raza.trim() || 'Sin raza definida',
      sexo: campos.sexo,
      fechaNacimiento: campos.fechaNacimiento,
      pesoKg: Math.round(peso * 10) / 10,
      fotoUrl: inicial?.fotoUrl,
      alergias: inicial?.alergias ?? [],
      notas: inicial?.notas,
      propietarioId: inicial?.propietarioId ?? 'usr-laura',
    });
  };
  return (
    <form className="stack" onSubmit={enviar} noValidate>
      <Entrada etiqueta="Nombre" requerido value={campos.nombre} error={errores.nombre} onChange={(e) => fijar('nombre', e.target.value)} />
      <div className="form-grid">
        <SeleccionEtiqueta etiqueta="Especie" valor={campos.especie} onCambio={(v) => fijar('especie', v)}>
          <option value="perro">Perro</option><option value="gato">Gato</option>
          <option value="ave">Ave</option><option value="otro">Otro</option>
        </SeleccionEtiqueta>
        <SeleccionEtiqueta etiqueta="Sexo" valor={campos.sexo} onCambio={(v) => fijar('sexo', v)}>
          <option value="hembra">Hembra</option><option value="macho">Macho</option>
        </SeleccionEtiqueta>
      </div>
      <Entrada etiqueta="Raza" value={campos.raza} onChange={(e) => fijar('raza', e.target.value)} />
      <div className="form-grid">
        <Entrada type="date" etiqueta="Nacimiento" requerido value={campos.fechaNacimiento} error={errores.fechaNacimiento} onChange={(e) => fijar('fechaNacimiento', e.target.value)} />
        <Entrada type="number" step="0.1" min="0" max="120" etiqueta="Peso (kg)" requerido value={campos.pesoKg} error={errores.pesoKg} onChange={(e) => fijar('pesoKg', e.target.value)} />
      </div>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <Boton variante="ghost" onClick={onCerrar}>Cancelar</Boton>
        <Boton type="submit">{inicial ? 'Guardar cambios' : 'Registrar mascota'}</Boton>
      </div>
    </form>
  );
}

/* ── Acceso ─────────────────────────────────────────────────────────────── */
function PantallaAcceso({ usuarios, onEntrar }: { usuarios: Usuario[]; onEntrar: (u: Usuario, recordar: boolean) => void }) {
  const [modo, setModo] = useState<'ingreso' | 'registro'>('ingreso');
  const [campos, setCampos] = useState({ nombre: '', correo: '', clave: '', recordar: true });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [cargando, setCargando] = useState(false);
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (modo === 'registro' && campos.nombre.trim().length < 3) errs.nombre = 'Nombre y apellido.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.correo)) errs.correo = 'Correo no válido.';
    if (campos.clave.length < 6) errs.clave = 'Mínimo 6 caracteres.';
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;
    setCargando(true);
    window.setTimeout(() => {
      const existente = usuarios.find((u) => u.correo === campos.correo.trim());
      const usuario: Usuario = existente ?? {
        id: nuevoId('usr'),
        nombre: modo === 'registro' ? campos.nombre.trim() : capitalizar(campos.correo.split('@')[0].replace(/[._-]/g, ' ')),
        correo: campos.correo.trim(),
        rol: 'propietario',
      };
      setCargando(false);
      onEntrar(usuario, campos.recordar);
    }, 600);
  };
  return (
    <LayoutAuth>
      <h2>{modo === 'ingreso' ? 'Qué bueno verte de nuevo' : 'Crea tu cuenta'}</h2>
      <p className="small muted">
        {modo === 'ingreso'
          ? 'Ingresa con tu correo para ver el cuidado de tus mascotas.'
          : 'Un solo lugar para citas, recordatorios e historial de salud.'}
      </p>
      <form className="stack" onSubmit={enviar} noValidate>
        {modo === 'registro' && (
          <Entrada etiqueta="Nombre completo" requerido value={campos.nombre} error={errores.nombre} onChange={(e) => setCampos((c) => ({ ...c, nombre: e.target.value }))} />
        )}
        <Entrada type="email" etiqueta="Correo" requerido placeholder="tucorreo@ejemplo.com" value={campos.correo} error={errores.correo} onChange={(e) => setCampos((c) => ({ ...c, correo: e.target.value }))} />
        <Entrada type="password" etiqueta="Contraseña" requerido placeholder="••••••••" value={campos.clave} error={errores.clave} onChange={(e) => setCampos((c) => ({ ...c, clave: e.target.value }))} />
        <Casilla checked={campos.recordar} onChange={(e) => setCampos((c) => ({ ...c, recordar: e.target.checked }))}>Mantener mi sesión iniciada</Casilla>
        <Boton type="submit" bloque cargando={cargando}>{modo === 'ingreso' ? 'Iniciar sesión' : 'Crear cuenta'}</Boton>
      </form>
      <div className="divider-text">o</div>
      <Boton variante="outline" bloque onClick={() => setModo((m) => (m === 'ingreso' ? 'registro' : 'ingreso'))}>
        {modo === 'ingreso' ? 'Crear una cuenta nueva' : 'Ya tengo cuenta, ingresar'}
      </Boton>
      <p className="tiny faint center">Al continuar aceptas los términos y la política de datos de Pet-care.</p>
    </LayoutAuth>
  );
}

/* ── Raíz ───────────────────────────────────────────────────────────────── */
function Raiz() {
  const avisos = useAvisos();
  const sesion = useSesion();
  const datos = useDatos();
  const esMovil = useEsMovil();
  const tablero = useTablero({
    tareas: datos.datos.tareas,
    mascotasPorId: datos.mascotasPorId,
    reordenar: datos.reordenarTareas,
    vistaInicial: esMovil ? 'lista' : 'tarjetas',
  });
  const calendario = useCalendario({ citas: datos.datos.citas, tareas: datos.datos.tareas });
  const reserva = useReserva({
    citas: datos.datos.citas,
    mascotas: datos.datos.mascotas,
    servicios: datos.datos.servicios,
    veterinarios: datos.datos.veterinarios,
    registrarCita: datos.registrarCita,
  });

  const [seccion, setSeccion] = useState<SeccionApp>('inicio');
  const [tareaAbiertaId, setTareaAbiertaId] = useState<ID | null>(null);
  const [formTarea, setFormTarea] = useState<{ inicial?: Tarea; mascotaPre?: ID } | null>(null);
  const [formMascota, setFormMascota] = useState<{ inicial?: Mascota } | null>(null);
  const [porEliminar, setPorEliminar] = useState<ID[] | null>(null);
  const [citaDetalle, setCitaDetalle] = useState<Cita | null>(null);
  const [perfilId, setPerfilId] = useState<ID | null>(null);
  const [modalVista, setModalVista] = useState(false);
  const [nombreVista, setNombreVista] = useState('');

  useAtajos({
    alNuevaTarea: () => setFormTarea({}),
    alReservar: () => { setSeccion('reservar'); reserva.iniciar(); },
  });

  const completar = (t: Tarea) => {
    const deshacer = datos.alternarCompletada(t.id);
    avisos.exito(t.estado !== 'completada' ? 'Tarea completada' : 'Tarea reabierta', t.titulo, deshacer);
  };
  const eliminar = (ids: ID[]) => {
    const deshacer = datos.eliminarTareas(ids);
    setPorEliminar(null);
    tablero.limpiarSeleccion();
    setTareaAbiertaId(null);
    avisos.aviso(ids.length === 1 ? 'Tarea eliminada' : `${ids.length} tareas eliminadas`, undefined, deshacer);
  };
  const completarMasivo = () => {
    const ids = [...tablero.seleccion];
    const deshacer = datos.completarMasivo(ids);
    tablero.limpiarSeleccion();
    avisos.exito(`${ids.length} tareas completadas`, undefined, deshacer);
  };
  const guardarTarea = (t: Tarea) => {
    const existe = datos.upsertTarea(t);
    setFormTarea(null);
    avisos.exito(existe ? 'Tarea actualizada' : 'Tarea creada', t.titulo);
  };
  const guardarMascota = (m: Mascota) => {
    const existe = datos.upsertMascota(m);
    setFormMascota(null);
    avisos.exito(existe ? 'Mascota actualizada' : 'Mascota registrada', m.nombre);
  };
  const guardarVista = () => {
    if (tablero.guardarVista(nombreVista)) {
      avisos.exito('Vista guardada', nombreVista.trim());
      setModalVista(false);
      setNombreVista('');
    }
  };
  const confirmarReserva = () => {
    const cita = reserva.confirmar();
    if (cita) avisos.exito('Cita confirmada', `Código ${cita.codigo}`);
  };

  if (!sesion.usuario) {
    return (
      <PantallaAcceso
        usuarios={datos.datos.usuarios}
        onEntrar={(u, recordar) => {
          sesion.entrar(u, recordar);
          avisos.exito(`Hola, ${u.nombre.split(' ')[0]}`, 'Tu tablero de cuidado está al día.');
        }}
      />
    );
  }

  const tareaAbierta = tareaAbiertaId ? datos.datos.tareas.find((t) => t.id === tareaAbiertaId) : undefined;
  const mascotaPerfil = perfilId ? datos.datos.mascotas.find((m) => m.id === perfilId) : undefined;
  const tareasHoy = datos.datos.tareas
    .filter((t) => t.fecha === datos.hoy && t.estado !== 'cancelada')
    .sort((a, b) => (a.hora ?? '').localeCompare(b.hora ?? ''));
  const proximaCita = datos.citasFuturas[0];

  const tableroJsx = (
    <Tarjeta className="stack">
      <div className="row spread row--wrap">
        <Pestanas
          etiqueta="Vista del tablero"
          items={[{ valor: 'lista', etiqueta: 'Lista' }, { valor: 'tarjetas', etiqueta: 'Tarjetas' }]}
          valor={tablero.vista}
          onCambio={tablero.setVista}
          // DESPUÉS (Correcto)
          onChange={(v) => setVista(v as VistaTablero)}
          
        />
        <div className="row row--wrap">
          <select className="select" aria-label="Filtrar por estado" style={{ width: 150 }} value={tablero.fEstado} onChange={(e) => tablero.setFEstado(e.target.value as EstadoTarea | 'todos')}>
            <option value="todos">Todos los estados</option>
            {ESTADOS_TAREA.map((e) => <option key={e} value={e}>{capitalizar(e)}</option>)}
          </select>
          <select className="select" aria-label="Ordenar" style={{ width: 150 }} value={tablero.orden} onChange={(e) => tablero.setOrden(e.target.value as CampoOrden)}>
            <option value="manual">Orden manual</option>
            <option value="fecha">Por fecha</option>
            <option value="prioridad">Por prioridad</option>
            <option value="titulo">Por título</option>
          </select>
          <Boton variante="outline" tamano="sm" onClick={tablero.seleccionarTodas}>Seleccionar todas</Boton>
          <Boton variante="outline" tamano="sm" onClick={() => setModalVista(true)}>
            <Icono nombre="filtro" tamano={14} /> Guardar vista
          </Boton>
        </div>
      </div>
      <div className="row row--wrap spread">
        <GrupoChips
          etiqueta="Categorías"
          valor={tablero.fCategoria}
          onCambio={tablero.setFCategoria}
          opciones={[{ valor: 'todas', etiqueta: 'Todas' }, ...CATEGORIAS_TAREA.map((c) => ({ valor: c, etiqueta: ETIQUETA_CATEGORIA[c] }))]}
        />
        {tablero.vistas.length > 0 && (
          <div className="row row--wrap">
            {tablero.vistas.map((v) => (
              <span key={v.id} className="row" style={{ gap: 4 }}>
                <Boton variante="soft" tamano="sm" onClick={() => tablero.aplicarVista(v)}>{v.nombre}</Boton>
                <Boton variante="ghost" icono tamano="sm" aria-label={`Eliminar vista ${v.nombre}`} onClick={() => tablero.eliminarVista(v.id)}>
                  <Icono nombre="x" tamano={12} />
                </Boton>
              </span>
            ))}
          </div>
        )}
      </div>
      {tablero.seleccion.size > 0 && (
        <div className="card card--tint row spread">
          <strong className="small">{tablero.seleccion.size} seleccionadas</strong>
          <div className="row">
            <Boton variante="soft" tamano="sm" onClick={completarMasivo}><Icono nombre="check" tamano={14} /> Completar</Boton>
            <Boton variante="danger" tamano="sm" onClick={() => setPorEliminar([...tablero.seleccion])}><Icono nombre="basura" tamano={14} /> Eliminar</Boton>
            <Boton variante="ghost" tamano="sm" onClick={tablero.limpiarSeleccion}>Limpiar</Boton>
          </div>
        </div>
      )}
      <p className="tiny faint">
        {tablero.orden === 'manual' && tablero.vista === 'lista' && !esMovil
          ? 'Arrastra las filas para reordenar · '
          : ''}
        Atajos: / buscar · N nueva tarea · R reservar
      </p>
      {tablero.filtradas.length === 0 ? (
        <Vacio
          titulo="Sin tareas que coincidan"
          descripcion="Ajusta los filtros o crea una nueva tarea de cuidado."
          accion={<Boton onClick={() => setFormTarea({})}><Icono nombre="mas" tamano={14} /> Nueva tarea</Boton>}
        />
      ) : tablero.vista === 'lista' ? (
        <div className="stack stack--sm">
          {tablero.filtradas.map((t) => (
            <div key={t.id} className="appt-item" {...tablero.propsArrastre(t, !esMovil)}>
              <input type="checkbox" aria-label={`Seleccionar ${t.titulo}`} checked={tablero.seleccion.has(t.id)} onChange={() => tablero.alternarSeleccion(t.id)} style={{ accentColor: 'var(--cafe-500)' }} />
              <span className="appt-item__time">{t.hora ?? '--:--'}</span>
              <button type="button" className="grow" style={{ textAlign: 'left', background: 'none', border: 0, cursor: 'pointer', padding: 0 }} onClick={() => setTareaAbiertaId(t.id)}>
                <span className="row spread">
                  <strong className="small">{t.titulo}</strong>
                  <InsigniaEstadoTarea estado={t.estado} />
                </span>
                <span className="tiny muted" style={{ display: 'block', marginTop: 2 }}>
                  {datos.mascotasPorId.get(t.mascotaId)?.nombre} · {ETIQUETA_CATEGORIA[t.categoria]} · {formatoFechaCorta(t.fecha)}
                </span>
              </button>
              <Insignia tono={TONO_PRIORIDAD[t.prioridad]}>{capitalizar(t.prioridad)}</Insignia>
              <Boton variante="ghost" icono tamano="sm" aria-label={`Editar ${t.titulo}`} onClick={() => setFormTarea({ inicial: t })}><Icono nombre="lapiz" tamano={14} /></Boton>
              <Boton variante="ghost" icono tamano="sm" aria-label={`Eliminar ${t.titulo}`} onClick={() => setPorEliminar([t.id])}><Icono nombre="basura" tamano={14} /></Boton>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid-3">
          {tablero.filtradas.map((t) => (
            <Tarjeta key={t.id} hover className="stack stack--sm">
              <div className="row spread">
                <InsigniaEstadoTarea estado={t.estado} />
                <input type="checkbox" aria-label={`Seleccionar ${t.titulo}`} checked={tablero.seleccion.has(t.id)} onChange={() => tablero.alternarSeleccion(t.id)} style={{ accentColor: 'var(--cafe-500)' }} />
              </div>
              <h3 style={{ fontSize: 15 }}>{t.titulo}</h3>
              <span className="tiny muted">{datos.mascotasPorId.get(t.mascotaId)?.nombre} · {capitalizar(formatoFechaCorta(t.fecha))}</span>
              <div className="row spread">
                <Insignia tono={TONO_PRIORIDAD[t.prioridad]}>{capitalizar(t.prioridad)}</Insignia>
                <Boton variante="soft" tamano="sm" onClick={() => setTareaAbiertaId(t.id)}>Detalle</Boton>
              </div>
            </Tarjeta>
          ))}
        </div>
      )}
    </Tarjeta>
  );

  return (
    <LayoutApp
      seccion={seccion}
      onNavegar={(s) => { setSeccion(s); reserva.limpiarConfirmacion(); }}
      usuario={sesion.usuario}
      busqueda={tablero.busqueda}
      onBusqueda={tablero.setBusqueda}
      onNuevaCita={() => { setSeccion('reservar'); reserva.iniciar(); }}
    >
      {seccion === 'inicio' && (
        <div className="stack stack--lg">
          <EncabezadoPagina
            titulo={`Hola, ${sesion.usuario.nombre.split(' ')[0]}. Qué bueno verte.`}
            descripcion={formatoFechaLarga(datos.hoy)}
            accion={
              <>
                <Boton variante="ghost" tamano="sm" onClick={() => { datos.restablecer(); avisos.info('Datos de ejemplo restablecidos'); }}>
                  <Icono nombre="deshacer" tamano={14} /> Restablecer
                </Boton>
                <Boton variante="ghost" tamano="sm" onClick={() => { sesion.salir(); avisos.info('Sesión cerrada'); }}>
                  <Icono nombre="salir" tamano={14} /> Salir
                </Boton>
                <Boton tamano="sm" onClick={() => setFormTarea({})}><Icono nombre="mas" tamano={14} /> Nueva tarea</Boton>
              </>
            }
          />
          <div className="stat-grid">
            <Estadistica valor={tareasHoy.filter((t) => t.estado === 'pendiente' || t.estado === 'en_progreso').length} etiqueta="Pendientes hoy" />
            <Estadistica valor={datos.citasFuturas.length} etiqueta="Citas próximas" />
            <Estadistica valor={datos.datos.tareas.filter((t) => t.estado === 'completada').length} etiqueta="Completadas" />
            <Estadistica valor={datos.datos.tareas.filter((t) => t.estado === 'vencida').length} etiqueta="Vencidas" />
          </div>
          {proximaCita && datos.serviciosPorId.get(proximaCita.servicioId) && datos.mascotasPorId.get(proximaCita.mascotaId) && (
            <ProximaCita
              cita={proximaCita}
              servicio={datos.serviciosPorId.get(proximaCita.servicioId)!}
              mascota={datos.mascotasPorId.get(proximaCita.mascotaId)!}
              onDetalle={setCitaDetalle}
            />
          )}
          <div className="quick-grid">
            <AccesoRapido icono="cita" tono="teal" titulo="Reservar cita" detalle="Agenda en 3 pasos" onClick={() => { setSeccion('reservar'); reserva.iniciar(); }} />
            <AccesoRapido icono="calendario" tono="pink" titulo="Agenda de la semana" detalle={`${datos.marcas.size} días con actividad`} onClick={() => setSeccion('calendario')} />
            <AccesoRapido icono="mas" tono="amber" titulo="Nueva tarea" detalle="Cuidado en casa" onClick={() => setFormTarea({})} />
          </div>
          <Tarjeta className="stack">
            <div className="card__head">
              <h3>Hoy en casa</h3>
              <span className="tiny muted">{tareasHoy.length} actividades</span>
            </div>
            {tareasHoy.length === 0 ? (
              <p className="small muted">Nada pendiente por hoy. Buen momento para un paseo extra.</p>
            ) : (
              <div className="stack stack--sm">
                {tareasHoy.map((t) => (
                  <div key={t.id} className="appt-item">
                    <input type="checkbox" checked={t.estado === 'completada'} aria-label={`Completar ${t.titulo}`} onChange={() => completar(t)} style={{ accentColor: 'var(--green-500)' }} />
                    <span className="appt-item__time">{t.hora ?? '--:--'}</span>
                    <span className="grow small strong" style={{ textDecoration: t.estado === 'completada' ? 'line-through' : 'none' }}>{t.titulo}</span>
                    <InsigniaEstadoTarea estado={t.estado} />
                  </div>
                ))}
              </div>
            )}
          </Tarjeta>
          <EncabezadoPagina titulo="Tablero de cuidado" descripcion="Filtra, ordena, guarda vistas y gestiona todas las tareas." />
          {tableroJsx}
        </div>
      )}

      {seccion === 'reservar' && (reserva.confirmada ? (
        <div className="stack stack--lg">
          <HeroConfirmacion codigo={reserva.confirmada.codigo} />
          <div className="confirm-grid">
            <Tarjeta className="stack">
              <h3>Resumen de tu cita</h3>
              <FilaKv k="Mascota" v={datos.mascotasPorId.get(reserva.confirmada.mascotaId)?.nombre ?? ''} />
              <FilaKv k="Servicio" v={datos.serviciosPorId.get(reserva.confirmada.servicioId)?.nombre ?? ''} />
              <FilaKv k="Profesional" v={datos.vetsPorId.get(reserva.confirmada.veterinarioId)?.nombre ?? ''} />
              <FilaKv k="Fecha" v={capitalizar(formatoFechaLarga(reserva.confirmada.fecha))} />
              <FilaKv k="Horario" v={`${reserva.confirmada.horaInicio} – ${reserva.confirmada.horaFin}`} />
              <FilaKv k="Pago" v={reserva.confirmada.metodoPago ? capitalizar(reserva.confirmada.metodoPago) : 'Pendiente en sede'} />
            </Tarjeta>
            <div className="stack">
              <Boton bloque onClick={() => { setSeccion('inicio'); reserva.limpiarConfirmacion(); }}>Ir al inicio</Boton>
              <Boton bloque variante="outline" onClick={() => { calendario.irAFecha(reserva.confirmada!.fecha); setSeccion('calendario'); reserva.limpiarConfirmacion(); }}>
                Ver en el calendario
              </Boton>
            </div>
          </div>
        </div>
      ) : (
        <div className="stack stack--lg">
          <EncabezadoPagina titulo="Reserva un momento para tu mascota" descripcion="Tres pasos y listo: mascota, horario y confirmación." />
          <Pasos pasos={['Mascota y servicio', 'Fecha y hora', 'Confirmación']} actual={reserva.reserva.paso} />
          <div className="booking-grid">
            <div className="stack">
              {reserva.reserva.paso === 0 && (
                <>
                  <Tarjeta className="stack">
                    <h3>¿Para quién es la cita?</h3>
                    <div className="grid-2">
                      {datos.datos.mascotas.map((m) => (
                        <OpcionSeleccionable
                          key={m.id}
                          titulo={`${m.nombre} · ${m.raza}`}
                          meta={`${edadEnAnios(m.fechaNacimiento)} años · ${m.pesoKg} kg`}
                          seleccionado={reserva.reserva.mascotaId === m.id}
                          onSeleccion={() => reserva.elegirMascota(m.id)}
                        />
                      ))}
                    </div>
                  </Tarjeta>
                  <Tarjeta className="stack">
                    <h3>Elige el servicio</h3>
                    <div className="grid-3">
                      {datos.datos.servicios.map((s) => (
                        <OpcionSeleccionable
                          key={s.id}
                          titulo={s.nombre}
                          meta={`${formatoMoneda(s.precioCOP)} · ${s.duracionMin} min`}
                          seleccionado={reserva.reserva.servicioId === s.id}
                          onSeleccion={() => reserva.elegirServicio(s.id)}
                        />
                      ))}
                    </div>
                  </Tarjeta>
                  <div className="row" style={{ justifyContent: 'flex-end' }}>
                    <Boton disabled={!reserva.puedeAvanzar} onClick={reserva.irAFecha}>Continuar <Icono nombre="der" tamano={14} /></Boton>
                  </div>
                </>
              )}
              {reserva.reserva.paso === 1 && (
                <>
                  <Calendario
                    mes={calendario.mes}
                    onMes={calendario.setMes}
                    seleccion={reserva.reserva.fecha}
                    minimo={datos.hoy}
                    marcas={datos.marcas}
                    onSeleccion={reserva.elegirFecha}
                  />
                  {reserva.reserva.fecha && reserva.veterinario && (
                    <Tarjeta className="stack">
                      <div className="card__head">
                        <h3>Horarios del {capitalizar(formatoFechaCorta(reserva.reserva.fecha))}</h3>
                        <span className="tiny muted">{reserva.veterinario.nombre}</span>
                      </div>
                      <Franjas franjas={reserva.franjas} seleccion={reserva.reserva.hora} onSeleccion={reserva.elegirHora} />
                      <div>
                        <span className="label">Duración</span>
                        <div className="duration-options" style={{ marginTop: 6 }}>
                          {DURACIONES_MIN.map((d) => (
                            <OpcionSeleccionable key={d} titulo={`${d} min`} seleccionado={reserva.reserva.duracion === d} onSeleccion={() => reserva.elegirDuracion(d)} />
                          ))}
                        </div>
                      </div>
                    </Tarjeta>
                  )}
                  <div className="row spread">
                    <Boton variante="ghost" onClick={reserva.retroceder}><Icono nombre="izq" tamano={14} /> Atrás</Boton>
                    <Boton disabled={!reserva.puedeAvanzar} onClick={reserva.avanzar}>Continuar <Icono nombre="der" tamano={14} /></Boton>
                  </div>
                </>
              )}
              {reserva.reserva.paso === 2 && (
                <>
                  <Tarjeta className="stack">
                    <h3>Método de pago</h3>
                    <div className="pay-methods">
                      {METODOS_PAGO.map((m) => (
                        <OpcionSeleccionable
                          key={m}
                          titulo={<span className="row" style={{ gap: 8 }}><Icono nombre={m === 'tarjeta' ? 'tarjeta' : m === 'efectivo' ? 'efectivo' : 'transferencia'} tamano={16} /> {capitalizar(m)}</span>}
                          seleccionado={reserva.reserva.pago === m}
                          onSeleccion={() => reserva.alternarPago(m)}
                        />
                      ))}
                    </div>
                    <Casilla checked={reserva.reserva.recordar} onChange={(e) => reserva.fijarRecordar(e.target.checked)}>
                      Quiero recordatorios por correo { 30 } min antes
                    </Casilla>
                  </Tarjeta>
                  <div className="row spread">
                    <Boton variante="ghost" onClick={reserva.retroceder}><Icono nombre="izq" tamano={14} /> Atrás</Boton>
                  </div>
                </>
              )}
            </div>
            {reserva.mascota && reserva.servicio && reserva.veterinario && reserva.reserva.fecha && reserva.reserva.hora ? (
              <PanelResumen
                mascota={reserva.mascota}
                servicio={reserva.servicio}
                veterinario={reserva.veterinario}
                fecha={reserva.reserva.fecha}
                horaInicio={reserva.reserva.hora}
                horaFin={sumarHora(reserva.reserva.hora, reserva.reserva.duracion)}
                duracionMin={reserva.reserva.duracion}
                costoCOP={reserva.servicio.precioCOP}
                onConfirmar={confirmarReserva}
              />
            ) : (
              <Tarjeta tinte>
                <p className="small muted">El resumen aparecerá cuando elijas mascota, servicio, fecha y hora.</p>
              </Tarjeta>
            )}
          </div>
        </div>
      ))}

      {seccion === 'calendario' && (
        <div className="stack stack--lg">
          <EncabezadoPagina
            titulo="Calendario de citas"
            descripcion="Un vistazo claro a todo lo que viene para tus mascotas."
            accion={<Boton variante="outline" tamano="sm" onClick={calendario.irHoy}>Ir a hoy</Boton>}
          />
          <div className="calendar-grid">
            <Calendario mes={calendario.mes} onMes={calendario.setMes} seleccion={calendario.diaSel} onSeleccion={calendario.setDiaSel} marcas={calendario.marcas} />
            <Tarjeta className="stack">
              <div className="card__head">
                <h3>{capitalizar(formatoFechaLarga(calendario.diaSel))}</h3>
                <Insignia tono="teal">{calendario.citasDia.length + calendario.tareasDia.length} eventos</Insignia>
              </div>
              {calendario.citasDia.length + calendario.tareasDia.length === 0 ? (
                <p className="small muted">Día libre. Perfecto para juego y descanso.</p>
              ) : (
                <div className="stack stack--sm">
                  {calendario.citasDia.map((c) => (
                    <button key={c.id} type="button" className="appt-item" style={{ cursor: 'pointer', textAlign: 'left' }} onClick={() => setCitaDetalle(c)}>
                      <span className="appt-item__time">{c.horaInicio}</span>
                      <span className="grow small strong">{datos.serviciosPorId.get(c.servicioId)?.nombre}</span>
                      <InsigniaEstadoCita estado={c.estado} />
                    </button>
                  ))}
                  {calendario.tareasDia.map((t) => (
                    <button key={t.id} type="button" className="appt-item" style={{ cursor: 'pointer', textAlign: 'left' }} onClick={() => setTareaAbiertaId(t.id)}>
                      <span className="appt-item__time">{t.hora ?? '--:--'}</span>
                      <span className="grow small strong">{t.titulo}</span>
                      <InsigniaEstadoTarea estado={t.estado} />
                    </button>
                  ))}
                </div>
              )}
              <Boton variante="soft" bloque onClick={() => { reserva.iniciar({ fecha: calendario.diaSel }); setSeccion('reservar'); }}>
                <Icono nombre="cita" tamano={14} /> Reservar este día
              </Boton>
            </Tarjeta>
          </div>
        </div>
      )}

      {seccion === 'servicios' && (
        <div className="stack stack--lg">
          <EncabezadoPagina titulo="Un servicio para cada necesidad" descripcion="Precios claros, profesionales certificados y mucho cariño." />
          <div className="service-grid">
            {datos.datos.servicios
              .filter((s) => !tablero.busqueda.trim() || s.nombre.toLowerCase().includes(tablero.busqueda.trim().toLowerCase()))
              .map((s) => (
                <TarjetaServicio
                  key={s.id}
                  servicio={s}
                  onReservar={(srv) => { reserva.iniciar({ servicioId: srv.id, duracion: srv.duracionMin }); setSeccion('reservar'); }}
                />
              ))}
          </div>
        </div>
      )}

      {seccion === 'mascotas' && (
        <div className="stack stack--lg">
          <EncabezadoPagina
            titulo="Mis mascotas"
            descripcion="Perfil, historial de salud y prevención de cada integrante."
            accion={<Boton tamano="sm" onClick={() => setFormMascota({})}><Icono nombre="mas" tamano={14} /> Nueva mascota</Boton>}
          />
          <div className="stack">
            {datos.datos.mascotas
              .filter((m) => !tablero.busqueda.trim() || m.nombre.toLowerCase().includes(tablero.busqueda.trim().toLowerCase()))
              .map((m) => <TarjetaMascota key={m.id} mascota={m} onVerPerfil={(x) => setPerfilId(x.id)} />)}
          </div>
        </div>
      )}

      <Cajon abierto={!!tareaAbierta} onCerrar={() => setTareaAbiertaId(null)} titulo={tareaAbierta?.titulo ?? ''}>
        {tareaAbierta && (
          <>
            <div className="row spread">
              <InsigniaEstadoTarea estado={tareaAbierta.estado} />
              <Insignia tono={TONO_PRIORIDAD[tareaAbierta.prioridad]}>{capitalizar(tareaAbierta.prioridad)}</Insignia>
            </div>
            <div className="row" style={{ gap: 10 }}>
              <Avatar nombre={datos.mascotasPorId.get(tareaAbierta.mascotaId)?.nombre ?? ''} tamano="md" tipo="mascota" />
              <div className="stack" style={{ gap: 2 }}>
                <strong className="small">{datos.mascotasPorId.get(tareaAbierta.mascotaId)?.nombre}</strong>
                <span className="tiny muted">{ETIQUETA_CATEGORIA[tareaAbierta.categoria]}</span>
              </div>
            </div>
            <div>
              <FilaKv k="Fecha" v={capitalizar(formatoFechaLarga(tareaAbierta.fecha))} />
              <FilaKv k="Hora" v={tareaAbierta.hora ?? 'Todo el día'} />
              <FilaKv k="Recurrencia" v={capitalizar(tareaAbierta.recurrencia)} />
              {tareaAbierta.costoCOP !== undefined && <FilaKv k="Costo" v={formatoMoneda(tareaAbierta.costoCOP)} />}
              <FilaKv k="Recordatorio" v={tareaAbierta.recordatorio.activo ? `${tareaAbierta.recordatorio.minutosAntes} min · ${tareaAbierta.recordatorio.canal}` : 'Apagado'} />
            </div>
            {tareaAbierta.descripcion && <p className="small muted">{tareaAbierta.descripcion}</p>}
            {tareaAbierta.etiquetas.length > 0 && (
              <div className="row row--wrap">{tareaAbierta.etiquetas.map((e) => <Insignia key={e} tono="neutral">#{e}</Insignia>)}</div>
            )}
            <div className="stack stack--sm">
              {tareaAbierta.estado !== 'completada' && tareaAbierta.estado !== 'cancelada' && (
                <Boton bloque onClick={() => { completar(tareaAbierta); setTareaAbiertaId(null); }}>
                  <Icono nombre="check" tamano={14} /> Marcar completada
                </Boton>
              )}
              <Boton bloque variante="soft" onClick={() => { setFormTarea({ inicial: tareaAbierta }); setTareaAbiertaId(null); }}>
                <Icono nombre="lapiz" tamano={14} /> Editar tarea
              </Boton>
              {tareaAbierta.estado !== 'cancelada' && (
                <Boton bloque variante="outline" onClick={() => { const d = datos.cancelarTarea(tareaAbierta.id); setTareaAbiertaId(null); avisos.info('Tarea cancelada', tareaAbierta.titulo, d); }}>
                  Cancelar tarea
                </Boton>
              )}
              <Boton bloque variante="danger" onClick={() => setPorEliminar([tareaAbierta.id])}>
                <Icono nombre="basura" tamano={14} /> Eliminar
              </Boton>
            </div>
          </>
        )}
      </Cajon>

      <Cajon abierto={!!mascotaPerfil} onCerrar={() => setPerfilId(null)} titulo={mascotaPerfil?.nombre ?? ''}>
        {mascotaPerfil && (
          <>
            <div className="row" style={{ gap: 14 }}>
              <Avatar src={mascotaPerfil.fotoUrl} nombre={mascotaPerfil.nombre} tamano="xl" tipo="mascota" />
              <div className="stack" style={{ gap: 4 }}>
                <strong>{mascotaPerfil.nombre} · {mascotaPerfil.raza}</strong>
                <span className="tiny muted">{capitalizar(mascotaPerfil.sexo)} · {edadEnAnios(mascotaPerfil.fechaNacimiento)} años</span>
                <Insignia tono="pink" punto>{mascotaPerfil.especie}</Insignia>
              </div>
            </div>
            <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <Estadistica valor={`${mascotaPerfil.pesoKg} kg`} etiqueta="Peso actual" />
              <Estadistica valor={datos.datos.tareas.filter((t) => t.mascotaId === mascotaPerfil.id && t.estado !== 'completada' && t.estado !== 'cancelada').length} etiqueta="Tareas abiertas" />
              <Estadistica valor={datos.datos.salud.filter((s) => s.mascotaId === mascotaPerfil.id && s.proximaEn).length} etiqueta="Próximas dosis" />
              <Estadistica valor={datos.datos.citas.filter((c) => c.mascotaId === mascotaPerfil.id && c.estado !== 'cancelada').length} etiqueta="Citas" />
            </div>
            {mascotaPerfil.notas && <p className="small muted">{mascotaPerfil.notas}</p>}
            <div>
              <h3 style={{ marginBottom: 12 }}>Historial de salud</h3>
              <LineaTiempo registros={datos.datos.salud.filter((s) => s.mascotaId === mascotaPerfil.id)} veterinarios={datos.datos.veterinarios} />
            </div>
            <div className="stack stack--sm">
              <Boton bloque variante="soft" onClick={() => { setFormTarea({ mascotaPre: mascotaPerfil.id }); setPerfilId(null); }}>
                <Icono nombre="mas" tamano={14} /> Nueva tarea para {mascotaPerfil.nombre}
              </Boton>
              <Boton bloque variante="outline" onClick={() => { setFormMascota({ inicial: mascotaPerfil }); setPerfilId(null); }}>
                <Icono nombre="lapiz" tamano={14} /> Editar perfil
              </Boton>
            </div>
          </>
        )}
      </Cajon>

      <Modal
        abierto={!!citaDetalle}
        onCerrar={() => setCitaDetalle(null)}
        titulo="Detalle de la cita"
        pie={citaDetalle && citaDetalle.estado !== 'cancelada' && citaDetalle.estado !== 'completada' ? (
          <>
            <Boton variante="ghost" onClick={() => setCitaDetalle(null)}>Cerrar</Boton>
            <Boton variante="danger" onClick={() => { const d = datos.cancelarCita(citaDetalle.id); setCitaDetalle(null); avisos.aviso('Cita cancelada', citaDetalle.codigo, d); }}>
              Cancelar cita
            </Boton>
          </>
        ) : undefined}
      >
        {citaDetalle && (
          <>
            <div className="row spread">
              <InsigniaEstadoCita estado={citaDetalle.estado} />
              <span className="code">{citaDetalle.codigo}</span>
            </div>
            <FilaKv k="Mascota" v={datos.mascotasPorId.get(citaDetalle.mascotaId)?.nombre ?? ''} />
            <FilaKv k="Servicio" v={datos.serviciosPorId.get(citaDetalle.servicioId)?.nombre ?? ''} />
            <FilaKv k="Profesional" v={datos.vetsPorId.get(citaDetalle.veterinarioId)?.nombre ?? ''} />
            <FilaKv k="Fecha" v={capitalizar(formatoFechaLarga(citaDetalle.fecha))} />
            <FilaKv k="Horario" v={`${citaDetalle.horaInicio} – ${citaDetalle.horaFin}`} />
            <FilaKv k="Total" v={formatoMoneda(citaDetalle.costoCOP)} />
            {citaDetalle.notas && <p className="small muted">{citaDetalle.notas}</p>}
          </>
        )}
      </Modal>

      <Modal abierto={!!formTarea} onCerrar={() => setFormTarea(null)} titulo={formTarea?.inicial ? 'Editar tarea' : 'Nueva tarea de cuidado'}>
        {formTarea && (
          <FormularioTarea inicial={formTarea.inicial} mascotaPre={formTarea.mascotaPre} mascotas={datos.datos.mascotas} onGuardar={guardarTarea} onCerrar={() => setFormTarea(null)} />
        )}
      </Modal>

      <Modal abierto={!!formMascota} onCerrar={() => setFormMascota(null)} titulo={formMascota?.inicial ? 'Editar mascota' : 'Registrar mascota'}>
        {formMascota && <FormularioMascota inicial={formMascota.inicial} onGuardar={guardarMascota} onCerrar={() => setFormMascota(null)} />}
      </Modal>

      <Modal
        abierto={!!porEliminar}
        onCerrar={() => setPorEliminar(null)}
        titulo={porEliminar && porEliminar.length > 1 ? `Eliminar ${porEliminar.length} tareas` : 'Eliminar tarea'}
        pie={
          <>
            <Boton variante="ghost" onClick={() => setPorEliminar(null)}>Cancelar</Boton>
            <Boton variante="danger" onClick={() => porEliminar && eliminar(porEliminar)}><Icono nombre="basura" tamano={14} /> Eliminar</Boton>
          </>
        }
      >
        <p className="small muted">Esta acción quita las tareas del tablero. Podrás deshacerla desde el aviso durante unos segundos.</p>
      </Modal>

      <Modal
        abierto={modalVista}
        onCerrar={() => setModalVista(false)}
        titulo="Guardar vista del tablero"
        pie={
          <>
            <Boton variante="ghost" onClick={() => setModalVista(false)}>Cancelar</Boton>
            <Boton onClick={guardarVista}>Guardar vista</Boton>
          </>
        }
      >
        <Entrada etiqueta="Nombre de la vista" placeholder="Ej.: Urgentes de Luna" value={nombreVista} onChange={(e) => setNombreVista(e.target.value)} ayuda="Guarda categoría, estado, orden y vista actuales." />
      </Modal>
    </LayoutApp>
  );
}

function sumarHora(hora: string, min: number): string {
  const [h, m] = hora.split(':').map(Number);
  const total = h * 60 + m + min;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export default function App() {
  return (
    <ProveedorToasts>
      <Raiz />
    </ProveedorToasts>
  );
}