// frontend/src/test/componentes.test.tsx ===================================
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Boton } from '../components/Boton';
import { Entrada } from '../components/Campo';
import { InsigniaEstadoTarea } from '../components/Insignia';
import { Calendario, Franjas } from '../components/Calendario';
import { Modal } from '../components/Capas';
import { ProveedorToasts, useToasts } from '../components/Toasts';
import { Vacio } from '../components/Estados';

describe('primitivas UI', () => {
  it('Boton: variantes, carga y bloqueo', async () => {
    const alClick = vi.fn();
    const { rerender } = render(<Boton onClick={alClick}>Guardar</Boton>);
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(alClick).toHaveBeenCalledTimes(1);
    rerender(<Boton cargando onClick={alClick}>Guardar</Boton>);
    const cargando = screen.getByRole('button', { name: 'Guardar' });
    expect(cargando).toBeDisabled();
    expect(cargando).toHaveAttribute('aria-busy', 'true');
    expect(cargando.className).toContain('is-loading');
  });

  it('Entrada: etiqueta asociada y error anunciado', () => {
    render(<Entrada etiqueta="Correo" error="Correo no válido" value="" onChange={() => undefined} />);
    const campo = screen.getByLabelText('Correo');
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Correo no válido');
  });

  it('Insignia de estado traduce el dominio al UI Kit', () => {
    render(<InsigniaEstadoTarea estado="vencida" />);
    expect(screen.getByText('Vencida').className).toContain('badge--danger');
  });

  it('Calendario: 42 celdas, selección y mínimo respetado', async () => {
    const alSeleccionar = vi.fn();
    render(
      <Calendario
        mes={new Date(2026, 11, 1)}
        onMes={() => undefined}
        onSeleccion={alSeleccionar}
        minimo="2026-12-07"
        seleccion="2026-12-10"
      />,
    );
    const celdas = document.querySelectorAll('.cal-day');
    expect(celdas).toHaveLength(42);
    expect(document.querySelector('.cal-day.is-selected')).not.toBeNull();
    expect(document.querySelector('.cal-day.is-disabled')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /jueves, 10 de diciembre de 2026/i }));
    expect(alSeleccionar).toHaveBeenCalledWith('2026-12-10');
  });

  it('Franjas: ocupadas deshabilitadas y selección marcada', async () => {
    const alSeleccionar = vi.fn();
    render(
      <Franjas
        franjas={[{ hora: '08:00', disponible: true }, { hora: '09:00', disponible: false }]}
        seleccion="08:00"
        onSeleccion={alSeleccionar}
      />,
    );
    expect(screen.getByRole('button', { name: '09:00' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '08:00' }));
    expect(alSeleccionar).toHaveBeenCalledWith('08:00');
    expect(screen.getByRole('button', { name: '08:00' }).className).toContain('is-selected');
  });

  it('Vacio ofrece acción real', async () => {
    const alClick = vi.fn();
    render(<Vacio titulo="Sin tareas" accion={<Boton onClick={alClick}>Crear</Boton>} />);
    await userEvent.click(screen.getByRole('button', { name: 'Crear' }));
    expect(alClick).toHaveBeenCalled();
  });
});

describe('capas y avisos', () => {
  it('Modal: portal, Escape y cierre por scrim', async () => {
    const alCerrar = vi.fn();
    render(
      <Modal abierto onCerrar={alCerrar} titulo="Confirmar">
        <p>contenido</p>
      </Modal>,
    );
    const dialogo = screen.getByRole('dialog', { name: 'Confirmar' });
    expect(dialogo.parentElement).toBe(document.body);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(alCerrar).toHaveBeenCalledTimes(1);
    fireEvent.click(document.querySelector('.scrim')!);
    expect(alCerrar).toHaveBeenCalledTimes(2);
  });

  it('Toasts: notifica, ejecuta la acción y se autodestruye', async () => {
    const alDeshacer = vi.fn();
    function Lanzador() {
      const { notificar } = useToasts();
      return (
        <Boton onClick={() => notificar({ titulo: 'Tarea eliminada', tono: 'aviso', accion: { etiqueta: 'Deshacer', alEjecutar: alDeshacer }, duracion: 500 })}>
          lanzar
        </Boton>
      );
    }
    render(<ProveedorToasts><Lanzador /></ProveedorToasts>);
    await userEvent.click(screen.getByRole('button', { name: 'lanzar' }));
    expect(await screen.findByText('Tarea eliminada')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(alDeshacer).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Tarea eliminada')).not.toBeInTheDocument();
  });

  it('useToasts fuera del proveedor falla con mensaje claro', () => {
    function Huerfano() {
      useToasts();
      return null;
    }
    expect(() => render(<Huerfano />)).toThrow(/ProveedorToasts/);
  });
});

describe('Calendario · navegación de mes', () => {
  it('los botones de mes informan el cambio', async () => {
    const alMes = vi.fn();
    render(<Calendario mes={new Date(2026, 11, 1)} onMes={alMes} onSeleccion={() => undefined} />);
    await userEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));
    expect(alMes).toHaveBeenCalledWith(new Date(2026, 10, 1));
    await userEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }));
    expect(alMes).toHaveBeenCalledWith(new Date(2027, 0, 1));
  });
});

export { within };