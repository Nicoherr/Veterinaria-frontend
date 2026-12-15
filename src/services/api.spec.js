import { apiFetch, API_BASE_URL } from './api.js';

describe('apiFetch', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adjunta el token almacenado y devuelve el JSON de la API', async () => {
    localStorage.setItem('token', 'token-test');
    const response = {
      ok: true,
      status: 200,
      text: () => Promise.resolve('{"mascotas":[]}'),
    };
    spyOn(window, 'fetch').and.returnValue(Promise.resolve(response));

    const data = await apiFetch('/mascotas');

    expect(window.fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/mascotas`,
      jasmine.objectContaining({
        headers: jasmine.any(Headers),
      })
    );
    const [, options] = window.fetch.calls.mostRecent().args;
    expect(options.headers.get('Authorization')).toBe('Bearer token-test');
    expect(data).toEqual({ mascotas: [] });
  });

  it('agrega Content-Type JSON cuando el cuerpo de la petición es JSON', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: true,
      status: 201,
      text: () => Promise.resolve(''),
    }));

    await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'tutor@vetsm.cl', password: 'secret' }),
    });

    const [, options] = window.fetch.calls.mostRecent().args;
    expect(options.headers.get('Content-Type')).toBe('application/json');
  });

  it('redirige al login de HashRouter preservando la ruta base cuando la API responde 401', async () => {
    localStorage.setItem('token', 'token-test');
    window.location.hash = '#/mascotas';
    spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: false,
      status: 401,
      text: () => Promise.resolve('{"message":"No autorizado"}'),
    }));

    let requestError;
    try {
      await apiFetch('/mascotas');
    } catch (error) {
      requestError = error;
    }

    expect(requestError.message).toBe('No autorizado');
    expect(window.location.hash).toBe('#/login');
    expect(localStorage.getItem('token')).toBeNull();
    window.location.hash = '';
  });

  it('conserva el Content-Type cuando ya fue configurado por el componente', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: true,
      status: 200,
      text: () => Promise.resolve('{"ok":true}'),
    }));

    await apiFetch('/mascotas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/custom+json' },
      body: '{"nombre":"Luna"}',
    });

    const [, options] = window.fetch.calls.mostRecent().args;
    expect(options.headers.get('Content-Type')).toBe('application/custom+json');
  });

  it('mantiene una respuesta de texto cuando no contiene JSON', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: true,
      status: 200,
      text: () => Promise.resolve('Respuesta plana'),
    }));

    const data = await apiFetch('/estado');
    expect(data).toBe('Respuesta plana');
  });

  it('informa una respuesta HTTP 204 sin contenido', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.resolve({
      ok: true,
      status: 204,
      text: () => Promise.resolve('no debe ser leído'),
    }));

    const data = await apiFetch('/mascotas/7', { method: 'DELETE' });
    expect(data).toBeNull();
  });
});
