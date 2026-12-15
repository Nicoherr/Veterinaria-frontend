import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../hooks/useAuth.jsx';
import NuevaMascota from './NuevaMascota.jsx';

describe('NuevaMascota', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('rechaza campos obligatorios sin llamar al backend', () => {
    const fetchSpy = spyOn(window, 'fetch');

    render(
      <MemoryRouter>
        <AuthProvider>
          <NuevaMascota />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.submit(screen.getByRole('button', { name: 'Guardar y Registrar' }).closest('form'));

    expect(screen.getByText('Por favor completa todos los campos obligatorios.')).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('muestra el mensaje de error devuelto por el backend', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: false,
      status: 400,
      text: () => Promise.resolve('{"message":"Datos de mascota inválidos"}'),
    }));

    render(
      <MemoryRouter>
        <AuthProvider>
          <NuevaMascota />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText('Nombre de la Mascota *'), {
      target: { value: 'Luna', name: 'nombre' },
    });
    fireEvent.change(screen.getByLabelText('Raza *'), {
      target: { value: 'Siamés', name: 'raza' },
    });
    fireEvent.change(screen.getByLabelText('Edad *'), {
      target: { value: '3', name: 'edad' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar y Registrar' }));

    expect(await screen.findByText('Datos de mascota inválidos')).toBeTruthy();
  });

  it('envía la edad como número compatible con el backend', async () => {
    const fetchSpy = spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: true,
      status: 201,
      text: () => Promise.resolve(''),
    }));

    render(
      <MemoryRouter>
        <AuthProvider>
          <NuevaMascota />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText('Nombre de la Mascota *'), {
      target: { value: 'Luna' },
    });
    fireEvent.change(screen.getByLabelText('Raza *'), {
      target: { value: 'Siamés' },
    });
    fireEvent.change(screen.getByLabelText('Edad *'), {
      target: { value: '3' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar y Registrar' }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalled();
      const [, options] = fetchSpy.calls.mostRecent().args;
      expect(JSON.parse(options.body)).toEqual({
        nombre: 'Luna',
        tipo: 'Perro',
        raza: 'Siamés',
        edad: 3,
        microchip: '',
      });
    });
  });
});
