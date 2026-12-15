import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { useAuth, AuthProvider } from './useAuth.jsx';

describe('Pruebas del Custom Hook useAuth', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('debe cambiar a autenticado al llamar a login y guardar la sesión', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.login({ email: 'admin@vetsm.cl', nombre: 'Admin' }, 'token-test');
    });

    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.user.email).toBe('admin@vetsm.cl');
    expect(localStorage.getItem('token')).toBe('token-test');
    expect(JSON.parse(localStorage.getItem('usuario')).email).toBe('admin@vetsm.cl');
  });

  it('debe restaurar la sesión guardada después de montar el proveedor', () => {
    localStorage.setItem('token', 'token-test');
    localStorage.setItem('usuario', JSON.stringify({ email: 'tutor@vetsm.cl' }));

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.isLoggedIn).toBe(true);
    expect(result.current.user.email).toBe('tutor@vetsm.cl');
  });

  it('debe alternar el modo oscuro correctamente', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.toggleDarkMode();
    });

    expect(result.current.darkMode).toBe(true);
  });

  it('debe cerrar sesión y borrar los datos almacenados', () => {
    localStorage.setItem('token', 'token-test');
    localStorage.setItem('usuario', JSON.stringify({ email: 'tutor@vetsm.cl' }));

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.logout();
    });

    expect(result.current.isLoggedIn).toBe(false);
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('usuario')).toBeNull();
  });

  it('debe rechazar datos de usuario almacenados inválidos', () => {
    localStorage.setItem('token', 'token-test');
    localStorage.setItem('usuario', '{dato-invalido');

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.isLoggedIn).toBe(false);
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });
});