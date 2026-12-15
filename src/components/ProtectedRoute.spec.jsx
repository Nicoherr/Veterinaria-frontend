import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';

describe('ProtectedRoute', () => {
  it('redirige al login cuando no existe una sesión', () => {
    render(
      <MemoryRouter initialEntries={['/mascotas']}>
        <Routes>
          <Route
            path="/mascotas"
            element={
              <ProtectedRoute isLoggedIn={false}>
                <p>Contenido privado</p>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<p>Página de login</p>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Página de login')).toBeTruthy();
  });

  it('permite el contenido protegido cuando existe una sesión', () => {
    render(
      <MemoryRouter initialEntries={['/mascotas']}>
        <Routes>
          <Route
            path="/mascotas"
            element={
              <ProtectedRoute isLoggedIn>
                <p>Contenido privado</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Contenido privado')).toBeTruthy();
  });
});
