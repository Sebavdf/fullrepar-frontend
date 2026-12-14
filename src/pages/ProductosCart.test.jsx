import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import Navbar from '../components/Navbar';
import CartDrawer from '../components/CartDrawer';
import Productos from './Productos';

const mockRepuestos = [
  {
    id: 10,
    nombre: 'Bomba de desagüe universal',
    estado: 'Nuevo',
    descripcion: 'Compatible con LG y Samsung',
    precio: 15000,
    imagenUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    disponible: true,
  },
  {
    id: 20,
    nombre: 'Presostato digital LG',
    estado: 'Chequeada en banco',
    descripcion: 'Probado en laboratorio',
    precio: 22500,
    imagenUrl: null,
    disponible: true,
  },
];

function renderCatalogoConCarrito() {
  return render(
    <CartProvider>
      <MemoryRouter initialEntries={['/productos']}>
        <Navbar />
        <Productos />
        <CartDrawer />
      </MemoryRouter>
    </CartProvider>
  );
}

describe('Integración Catálogo + Carrito de compras', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockRepuestos,
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('muestra precios e imágenes del catálogo y permite agregar, editar y vaciar el carrito', async () => {
    const user = userEvent.setup();
    renderCatalogoConCarrito();

    // Espera carga de repuestos desde la API mockeada
    expect(await screen.findByText('Bomba de desagüe universal')).toBeInTheDocument();
    expect(screen.getByText('$15.000')).toBeInTheDocument();
    expect(screen.getByText('$22.500')).toBeInTheDocument();

    // Verifica que la imagen Base64 sigue renderizándose intacta
    const imgBomba = screen.getByAltText('Bomba de desagüe universal');
    expect(imgBomba).toHaveAttribute('src', mockRepuestos[0].imagenUrl);

    // Agregar 1 bomba y 1 presostato
    const botonesAgregar = screen.getAllByRole('button', { name: /agregar al carrito/i });
    await user.click(botonesAgregar[0]);
    await user.click(botonesAgregar[1]);

    // Badge en Navbar muestra 2 ítems
    expect(screen.getByTestId('navbar-cart-badge')).toHaveTextContent('2');

    // Abrir el drawer del carrito desde Navbar
    await user.click(screen.getByRole('button', { name: /abrir carrito/i }));
    const dialog = screen.getByRole('dialog', { name: /carrito de compras/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByTestId('cart-total')).toHaveTextContent('$37.500');

    // Incrementar cantidad de la bomba a 2
    await user.click(
      within(dialog).getByRole('button', {
        name: /aumentar cantidad de bomba de desagüe universal/i,
      })
    );
    expect(within(dialog).getByTestId('qty-10')).toHaveTextContent('2');
    expect(within(dialog).getByTestId('cart-total')).toHaveTextContent('$52.500');
    expect(screen.getByTestId('navbar-cart-badge')).toHaveTextContent('3');

    // Link de WhatsApp contiene el detalle y el total
    const linkWa = within(dialog).getByRole('link', {
      name: /finalizar pedido por whatsapp/i,
    });
    expect(linkWa.getAttribute('href')).toContain('https://wa.me/56928168355?text=');
    expect(decodeURIComponent(linkWa.getAttribute('href'))).toContain('Total estimado: $52.500');

    // Vaciar carrito
    await user.click(within(dialog).getByRole('button', { name: /vaciar carrito/i }));
    expect(within(dialog).getByText(/tu carrito está vacío/i)).toBeInTheDocument();
    expect(screen.queryByTestId('navbar-cart-badge')).not.toBeInTheDocument();
  });

  it('persiste el carrito al recargar la aplicación', async () => {
    const user = userEvent.setup();
    const { unmount } = renderCatalogoConCarrito();

    await screen.findByText('Bomba de desagüe universal');
    const botonesAgregar = screen.getAllByRole('button', { name: /agregar al carrito/i });
    await user.click(botonesAgregar[0]);

    expect(screen.getByTestId('navbar-cart-badge')).toHaveTextContent('1');
    unmount();

    // Re-monta como si se recargara la página
    renderCatalogoConCarrito();
    await screen.findByText('Bomba de desagüe universal');
    expect(screen.getByTestId('navbar-cart-badge')).toHaveTextContent('1');
  });

  it('elimina un ítem al disminuir su cantidad a 0 y cierra el drawer con Escape', async () => {
    const user = userEvent.setup();
    renderCatalogoConCarrito();

    await screen.findByText('Bomba de desagüe universal');
    const botonesAgregar = screen.getAllByRole('button', { name: /agregar al carrito/i });
    await user.click(botonesAgregar[0]);
    await user.click(botonesAgregar[1]);

    await user.click(screen.getByRole('button', { name: /abrir carrito/i }));
    const dialog = screen.getByRole('dialog', { name: /carrito de compras/i });

    // Disminuir la bomba de 1 a 0 la elimina del carrito
    await user.click(
      within(dialog).getByRole('button', {
        name: /disminuir cantidad de bomba de desagüe universal/i,
      })
    );

    expect(within(dialog).queryByText('Bomba de desagüe universal')).not.toBeInTheDocument();
    expect(within(dialog).getByText('Presostato digital LG')).toBeInTheDocument();
    expect(within(dialog).getByTestId('cart-total')).toHaveTextContent('$22.500');

    // Presionar Escape cierra el drawer
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /carrito de compras/i })).not.toBeInTheDocument();
  });

  it('muestra precios CLP con $ al inicio protegidos contra traducción y permite ampliar la imagen', async () => {
    const user = userEvent.setup();
    renderCatalogoConCarrito();

    const precioBomba = await screen.findByText('$15.000');
    expect(precioBomba).toHaveAttribute('translate', 'no');
    expect(precioBomba).toHaveClass('notranslate');

    // Al hacer clic en la imagen se abre el modal ampliado
    await user.click(screen.getByAltText('Bomba de desagüe universal'));
    expect(
      screen.getByText(/Bomba de desagüe universal — \(Haz clic afuera para cerrar\)/i)
    ).toBeInTheDocument();

    // Al hacer clic afuera (en el overlay) se cierra el modal
    await user.click(
      screen.getByText(/Bomba de desagüe universal — \(Haz clic afuera para cerrar\)/i)
    );
    expect(
      screen.queryByText(/Bomba de desagüe universal — \(Haz clic afuera para cerrar\)/i)
    ).not.toBeInTheDocument();
  });
});
