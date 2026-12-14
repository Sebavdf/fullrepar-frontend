import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminRepuestos from './AdminRepuestos';

const repuestoExistente = {
  id: 5,
  nombre: 'Patin nivelador Lavadora Mademsa',
  estado: 'Original de desarme',
  descripcion: 'Sirve para varios modelos.',
  precio: 8000,
  imagenUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
  disponible: true,
};

describe('Panel AdminRepuestos (CRUD con JWT y precio)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('token_fullrepar', 'jwt-token-prueba');
    vi.stubGlobal('alert', vi.fn());
    vi.stubGlobal('scrollTo', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('crea un repuesto enviando Bearer JWT y precio numérico en POST', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [repuestoExistente],
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          id: 99,
          nombre: 'Motor de sincronismo Daewoo',
          estado: 'Nuevo',
          descripcion: 'En buen estado',
          precio: 10000,
          imagenUrl: null,
          disponible: true,
        }),
      });

    vi.stubGlobal('fetch', fetchMock);
    render(<AdminRepuestos />);

    expect(await screen.findByText(/Patin nivelador Lavadora Mademsa/i)).toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText(/nombre del repuesto/i),
      'Motor de sincronismo Daewoo'
    );
    await user.type(screen.getByPlaceholderText(/precio en clp/i), '10000');
    await user.type(
      screen.getByPlaceholderText(/descripción técnica/i),
      'En buen estado'
    );
    await user.click(screen.getByRole('button', { name: /guardar en base de datos/i }));

    expect(await screen.findByText(/Motor de sincronismo Daewoo/i)).toBeInTheDocument();
    expect(screen.getByText('$10.000')).toBeInTheDocument();

    const [, postOptions] = fetchMock.mock.calls[1];
    expect(postOptions.method).toBe('POST');
    expect(postOptions.headers.Authorization).toBe('Bearer jwt-token-prueba');
    expect(JSON.parse(postOptions.body)).toMatchObject({
      nombre: 'Motor de sincronismo Daewoo',
      estado: 'Nuevo',
      precio: 10000,
      descripcion: 'En buen estado',
      disponible: true,
    });
  });

  it('edita un repuesto existente actualizando el precio y conservando su imagen Base64', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [repuestoExistente],
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          ...repuestoExistente,
          precio: 9500,
        }),
      });

    vi.stubGlobal('fetch', fetchMock);
    render(<AdminRepuestos />);

    expect(await screen.findByText(/Patin nivelador Lavadora Mademsa/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^editar$/i }));

    const inputPrecio = screen.getByPlaceholderText(/precio en clp/i);
    expect(inputPrecio).toHaveValue(8000);

    await user.clear(inputPrecio);
    await user.type(inputPrecio, '9500');
    await user.click(screen.getByRole('button', { name: /actualizar repuesto/i }));

    expect(await screen.findByText('$9.500')).toBeInTheDocument();

    const [putUrl, putOptions] = fetchMock.mock.calls[1];
    expect(putUrl).toContain('/repuestos/5');
    expect(putOptions.method).toBe('PUT');
    expect(putOptions.headers.Authorization).toBe('Bearer jwt-token-prueba');
    expect(JSON.parse(putOptions.body)).toMatchObject({
      precio: 9500,
      imagenUrl: repuestoExistente.imagenUrl,
    });
  });
});
