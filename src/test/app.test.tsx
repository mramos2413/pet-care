// frontend/src/test/app.test.tsx ===========================================
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

async function entrar() {
  const usuario = userEvent.setup();
  render(<App />);
  await usuario.type(screen.getByLabelText(/Correo/), 'laura.gomez@ejemplo.com');
  await usuario.type(screen.getByLabelText(/Contraseña/), 'secret123');
  await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
  await screen.findByRole('heading', { name: /Hola, Laura/ }, { timeout: 3000 });
  return usuario;
}

describe('App · flujo principal end-to-end', () => {
  it('login → crear tarea → buscar → eliminar → deshacer', async () => {
    const usuario = await entrar();

    await usuario.click(screen.getAllByRole('button', { name: /Nueva tarea/ })[0]);
    const modal = await screen.findByRole('dialog', { name: 'Nueva tarea de cuidado' });
    await usuario.type(within(modal).getByLabelText(/Título/), 'Paseo de prueba QA');
    await usuario.click(within(modal).getByRole('button', { name: 'Crear tarea' }));
    expect(await screen.findByText('Tarea creada')).toBeInTheDocument();

    await usuario.type(screen.getByLabelText('Buscar'), 'Paseo de prueba QA');
    expect(await screen.findByRole('heading', { name: 'Paseo de prueba QA' })).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Detalle' }));
    const cajon = await screen.findByRole('dialog', { name: 'Paseo de prueba QA' });
    await usuario.click(within(cajon).getByRole('button', { name: /Eliminar/ }));
    const confirmacion = await screen.findByRole('dialog', { name: 'Eliminar tarea' });
    await usuario.click(within(confirmacion).getByRole('button', { name: /Eliminar/ }));
    expect(await screen.findByText('Tarea eliminada')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Paseo de prueba QA' })).not.toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(await screen.findByRole('heading', { name: 'Paseo de prueba QA' })).toBeInTheDocument();
  }, 20000);

  it('reserva completa: mascota → servicio → fecha → hora → confirmación', async () => {
    const usuario = await entrar();

    await usuario.click(screen.getAllByRole('button', { name: /Reservar cita/ })[0]);
    await usuario.click(await screen.findByRole('button', { name: /Luna · Golden Retriever/ }));
    await usuario.click(screen.getByRole('button', { name: /Chequeo médico/ }));
    await usuario.click(screen.getByRole('button', { name: /Continuar/ }));

    const dia = document.querySelector<HTMLButtonElement>('.cal-day:not(.is-disabled):not(.is-outside)');
    expect(dia).not.toBeNull();
    fireEvent.click(dia!);
    const franja = await screen.findByRole('button', { name: '08:00' }).catch(() => null);
    const slot = franja && !franja.hasAttribute('disabled')
      ? franja
      : document.querySelector<HTMLButtonElement>('.slot:not(:disabled)');
    expect(slot).not.toBeNull();
    fireEvent.click(slot!);
    await usuario.click(screen.getByRole('button', { name: /Continuar/ }));

    await usuario.click(await screen.findByRole('button', { name: 'Confirmar reserva' }));
    expect(await screen.findByRole('heading', { name: 'Cita confirmada' })).toBeInTheDocument();
    expect(screen.getByText(/PC-\d{4}/)).toBeInTheDocument();
  }, 20000);

  it('validación inline del acceso y del formulario de tarea', async () => {
    const usuario = userEvent.setup();
    render(<App />);
    await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByText('Correo no válido.')).toBeInTheDocument();
    expect(screen.getByText('Mínimo 6 caracteres.')).toBeInTheDocument();

    await usuario.type(screen.getByLabelText(/Correo/), 'laura.gomez@ejemplo.com');
    await usuario.type(screen.getByLabelText(/Contraseña/), 'secret123');
    await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await screen.findByRole('heading', { name: /Hola, Laura/ }, { timeout: 3000 });

    await usuario.click(screen.getAllByRole('button', { name: /Nueva tarea/ })[0]);
    const modal = await screen.findByRole('dialog', { name: 'Nueva tarea de cuidado' });
    await usuario.click(within(modal).getByRole('button', { name: 'Crear tarea' }));
    expect(await within(modal).findByText('Mínimo 4 caracteres.')).toBeInTheDocument();
  }, 20000);
});