import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { generarMensajeWhatsAppCarrito } from '../context/cartReducer';
import { WHATSAPP_CONFIG, formatearPrecioCLP } from '../config';
import './CartDrawer.css';

export default function CartDrawer() {
  const {
    items,
    totalItems,
    totalPrecio,
    isOpen,
    cerrarCarrito,
    actualizarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return undefined;

    const manejarTecla = (e) => {
      if (e.key === 'Escape') {
        cerrarCarrito();
      }
    };

    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [isOpen, cerrarCarrito]);

  if (!isOpen) {
    return null;
  }

  const linkWhatsApp = WHATSAPP_CONFIG.crearLink(generarMensajeWhatsAppCarrito(items));

  return (
    <div className="cart-overlay" onClick={cerrarCarrito} data-testid="cart-overlay">
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-drawer-header">
          <h3>Carrito de Repuestos ({totalItems})</h3>
          <button
            type="button"
            className="cart-close-btn"
            aria-label="Cerrar carrito"
            onClick={cerrarCarrito}
          >
            ✕
          </button>
        </div>

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <p>Tu carrito está vacío.</p>
              <Link to="/productos" className="btn-primary-small" onClick={cerrarCarrito}>
                Ver catálogo de repuestos
              </Link>
            </div>
          ) : (
            <ul className="cart-items-list">
              {items.map((item) => (
                <li key={item.id} className="cart-item">
                  <div className="cart-item-info">
                    <strong>{item.nombre}</strong>
                    {item.estado && <span className="cart-item-estado">{item.estado}</span>}
                    <span className="cart-item-unit notranslate" translate="no">
                      {formatearPrecioCLP(item.precio)} c/u
                    </span>
                  </div>

                  <div className="cart-item-controls">
                    <div className="cart-qty-group">
                      <button
                        type="button"
                        className="cart-qty-btn"
                        aria-label={`Disminuir cantidad de ${item.nombre}`}
                        onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                      >
                        −
                      </button>
                      <span className="cart-qty-value" data-testid={`qty-${item.id}`}>
                        {item.cantidad}
                      </span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        aria-label={`Aumentar cantidad de ${item.nombre}`}
                        onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                      >
                        +
                      </button>
                    </div>

                    <span className="cart-item-subtotal notranslate" translate="no">
                      {formatearPrecioCLP(item.precio * item.cantidad)}
                    </span>

                    <button
                      type="button"
                      className="cart-remove-btn"
                      aria-label={`Eliminar ${item.nombre} del carrito`}
                      onClick={() => eliminarDelCarrito(item.id)}
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-total-row">
              <span>Total estimado</span>
              <strong className="notranslate" translate="no" data-testid="cart-total">
                {formatearPrecioCLP(totalPrecio)}
              </strong>
            </div>

            <a
              href={linkWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="cart-whatsapp-btn"
            >
              Finalizar pedido por WhatsApp
            </a>

            <button
              type="button"
              className="cart-clear-btn"
              onClick={vaciarCarrito}
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
