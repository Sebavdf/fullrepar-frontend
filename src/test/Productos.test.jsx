import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Productos from '../pages/Productos';

const repuestosMock = [
  {
    id: 1,
    nombre: 'Bomba de desagüe universal',
    estado: 'Nuevo',
    descripcion: 'Compatible con LG, Samsung y Daewoo.',
    precio: 14990,
    imagenUrl: 'https://ejemplo.com/bomba.jpg',
  },
  {
    id: 2,
    nombre: 'Placa lógica lavadora',
    estado: 'Chequeada en banco',
    descripcion: 'Probada al 100% con voltajes estables.',
    precio: 38000,
    imagenUrl: null,
  },
];

describe('Catálogo y Carrito de Compras - Productos.jsx (10 Tests)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(repuestosMock),
      })
    );
  });

  it('1. Renderiza el título de la página y el carrito inicia vacío en $0', async () => {
    render(<Productos />);

    expect(await screen.findByText('Repuestos Disponibles')).toBeInTheDocument();
    expect(screen.getByText(/Carrito de Repuestos \(0\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('total-carrito')).toHaveTextContent('$0');
  });

  it('2. Muestra los repuestos recibidos desde el backend con su precio formateado', async () => {
    render(<Productos />);

    expect(await screen.findByText('Bomba de desagüe universal')).toBeInTheDocument();
    expect(screen.getByText('Placa lógica lavadora')).toBeInTheDocument();
    expect(screen.getByText('$14.990')).toBeInTheDocument();
    expect(screen.getByText('$38.000')).toBeInTheDocument();
  });

  it('3. Agrega un repuesto al carrito y actualiza contador y total', async () => {
    const user = userEvent.setup();
    render(<Productos />);

    const botonesAgregar = await screen.findAllByRole('button', {
      name: /agregar al carrito/i,
    });
    await user.click(botonesAgregar[0]);

    expect(screen.getByText(/Carrito de Repuestos \(1\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('total-carrito')).toHaveTextContent('$14.990');
  });

  it('4. Suma dos repuestos distintos y calcula el total combinado', async () => {
    const user = userEvent.setup();
    render(<Productos />);

    const botonesAgregar = await screen.findAllByRole('button', {
      name: /agregar al carrito/i,
    });
    await user.click(botonesAgregar[0]); // $14.990
    await user.click(botonesAgregar[1]); // $38.000

    expect(screen.getByText(/Carrito de Repuestos \(2\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('total-carrito')).toHaveTextContent('$52.990');
  });

  it('5. Aumenta la cantidad con el botón + dentro del carrito', async () => {
    const user = userEvent.setup();
    render(<Productos />);

    const botonesAgregar = await screen.findAllByRole('button', {
      name: /agregar al carrito/i,
    });
    await user.click(botonesAgregar[0]);

    const btnAumentar = screen.getByRole('button', {
      name: /aumentar bomba de desagüe universal/i,
    });
    await user.click(btnAumentar);

    expect(screen.getByText(/Carrito de Repuestos \(2\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('total-carrito')).toHaveTextContent('$29.980');
  });

  it('6. Disminuye la cantidad con el botón - y elimina el ítem al llegar a 0', async () => {
    const user = userEvent.setup();
    render(<Productos />);

    const botonesAgregar = await screen.findAllByRole('button', {
      name: /agregar al carrito/i,
    });
    await user.click(botonesAgregar[0]);

    const btnDisminuir = screen.getByRole('button', {
      name: /disminuir bomba de desagüe universal/i,
    });
    await user.click(btnDisminuir);

    expect(screen.getByText(/Carrito de Repuestos \(0\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('total-carrito')).toHaveTextContent('$0');
    expect(screen.getByText(/tu carrito está vacío/i)).toBeInTheDocument();
  });

  it('7. Elimina un producto específico con el botón Quitar', async () => {
    const user = userEvent.setup();
    render(<Productos />);

    const botonesAgregar = await screen.findAllByRole('button', {
      name: /agregar al carrito/i,
    });
    await user.click(botonesAgregar[0]);
    await user.click(botonesAgregar[1]);

    const btnQuitar = screen.getByRole('button', {
      name: /eliminar bomba de desagüe universal/i,
    });
    await user.click(btnQuitar);

    const carritoAside = screen.getByRole('complementary', { name: /carrito de compras/i });
    expect(within(carritoAside).queryByText('Bomba de desagüe universal')).not.toBeInTheDocument();
    expect(within(carritoAside).getByText('Placa lógica lavadora')).toBeInTheDocument();
    expect(screen.getByTestId('total-carrito')).toHaveTextContent('$38.000');
  });

  it('8. Vacía el carrito por completo al presionar Vaciar carrito', async () => {
    const user = userEvent.setup();
    render(<Productos />);

    const botonesAgregar = await screen.findAllByRole('button', {
      name: /agregar al carrito/i,
    });
    await user.click(botonesAgregar[0]);
    await user.click(botonesAgregar[1]);

    await user.click(screen.getByRole('button', { name: /vaciar carrito/i }));

    expect(screen.getByText(/Carrito de Repuestos \(0\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('total-carrito')).toHaveTextContent('$0');
  });

  it('9. Abre WhatsApp con el detalle del carrito y el total estimado al pedir', async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    render(<Productos />);

    const botonesAgregar = await screen.findAllByRole('button', {
      name: /agregar al carrito/i,
    });
    await user.click(botonesAgregar[0]);

    await user.click(screen.getByRole('button', { name: /solicitar pedido por whatsapp/i }));

    expect(openSpy).toHaveBeenCalledTimes(1);
    const urlLlamada = openSpy.mock.calls[0][0];
    expect(urlLlamada).toContain('https://wa.me/56928168355?text=');
    expect(decodeURIComponent(urlLlamada)).toContain('Bomba de desagüe universal');
    expect(decodeURIComponent(urlLlamada)).toContain('$14.990');
  });

  it('10. Amplía la imagen del repuesto al hacer clic y la cierra al hacer clic afuera', async () => {
    const user = userEvent.setup();
    render(<Productos />);

    const imagenCard = await screen.findByAltText('Bomba de desagüe universal');
    await user.click(imagenCard);

    const textoModal = screen.getByText(/Haz clic afuera para cerrar/i);
    expect(textoModal).toBeInTheDocument();

    await user.click(textoModal.parentElement);
    expect(screen.queryByText(/Haz clic afuera para cerrar/i)).not.toBeInTheDocument();
  });
});