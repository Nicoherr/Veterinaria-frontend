import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MisMascotas from './MisMascotas.jsx';

const jsonResponse = (status, data) => ({
  ok: status >= 200 && status < 300,
  status,
  text: () => Promise.resolve(data == null ? '' : JSON.stringify(data)),
});

describe('MisMascotas', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('carga el listado y elimina una mascota propia', async () => {
    const fetchSpy = spyOn(window, 'fetch').and.callFake((url, options = {}) => {
      if (options.method === 'DELETE' && url.endsWith('/mascotas/7')) {
        return Promise.resolve(jsonResponse(204, null));
      }
      return Promise.resolve(jsonResponse(200, [{
        id: 7,
        nombre: 'Luna',
        tipo: 'Gato',
        raza: 'Siamés',
        edad: 3,
        microchip: 'ABC123',
      }]));
    });

    render(
      <MemoryRouter>
        <MisMascotas />
      </MemoryRouter>
    );

    expect(await screen.findByText('Luna')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => {
      expect(fetchSpy.calls.allArgs().some(([, options]) =>
        options?.method === 'DELETE')).toBe(true);
    });
  });

  it('muestra un estado vacío cuando la API no contiene mascotas', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve(jsonResponse(200, [])));

    render(
      <MemoryRouter>
        <MisMascotas />
      </MemoryRouter>
    );

    expect(await screen.findByText('Aún no tienes mascotas registradas.')).toBeTruthy();
  });

  it('muestra el error de carga de la API', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: false,
      status: 500,
      text: () => Promise.resolve('{"message":"No fue posible obtener las mascotas"}'),
    }));

    render(
      <MemoryRouter>
        <MisMascotas />
      </MemoryRouter>
    );

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('No fue posible obtener las mascotas');
  });
});
