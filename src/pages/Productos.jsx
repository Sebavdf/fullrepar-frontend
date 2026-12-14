import { useState, useEffect } from 'react';
import './Productos.css';

const NUMERO_WHATSAPP = '56928168355';

export default function Productos() {
  const [catalogo, setCatalogo] = useState([]);
  const [imagenAmpliada, setImagenAmpliada] = useState(null);
  const [carrito, setCarrito] = useState([]);

  useEffect(() => {
    fetch('http://localhost:8080/api/repuestos')
      .then((res) => res.json())
      .then((data) => setCatalogo(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Error cargando catálogo:', err));
  }, []);

  const formatearCLP = (valor) =>
    new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(valor || 0);

  const agregarAlCarrito = (prod) => {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === prod.id);
      if (existente) {
        return prev.map((item) =>
          item.id === prod.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prev, { ...prod, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad + delta } : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const eliminarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const vaciarCarrito = () => setCarrito([]);

  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPagar = carrito.reduce(
    (acc, item) => acc + (item.precio || 0) * item.cantidad,
    0
  );

  const pedirCarritoPorWhatsApp = () => {
    if (carrito.length === 0) return;

    const detalle = carrito
      .map(
        (item) =>
          `- ${item.cantidad}x ${item.nombre} (${formatearCLP(item.precio)} c/u) = ${formatearCLP(
            (item.precio || 0) * item.cantidad
          )}`
      )
      .join('\n');

    const mensaje =
      `Hola FullRepar, quiero solicitar los siguientes repuestos:\n\n` +
      `${detalle}\n\n` +
      `Total estimado: ${formatearCLP(totalPagar)}`;

    window.open(
      `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section className="page">
      <h2>Repuestos Disponibles</h2>
      <p>Repuestos nuevos y componentes recuperados garantizados.</p>

      {/* 1. Grilla con tu inventario real de Oracle XE */}
      <div className="productos-grid">
        {catalogo.map((prod) => (
          <article key={prod.id} className="producto-card">
            {prod.imagenUrl && (
              <img
                src={prod.imagenUrl}
                alt={prod.nombre}
                title="Haz clic para ampliar"
                onClick={() => setImagenAmpliada(prod)}
                style={{
                  width: '100%',
                  height: '180px',
                  objectFit: 'contain',
                  backgroundColor: '#0b1324',
                  padding: '0.4rem',
                  borderRadius: '8px',
                  marginBottom: '0.8rem',
                  cursor: 'zoom-in',
                }}
              />
            )}

            <span className="badge-estado">{prod.estado}</span>
            <h3>{prod.nombre}</h3>
            <p>{prod.descripcion}</p>

            <p
              style={{
                fontSize: '1.15rem',
                fontWeight: 'bold',
                color: '#38bdf8',
                margin: '0.5rem 0 0.8rem',
              }}
            >
              {formatearCLP(prod.precio)}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn-primary-small"
                onClick={() => agregarAlCarrito(prod)}
              >
                Agregar al carrito
              </button>

              <a
                href={`https://wa.me/${NUMERO_WHATSAPP}?text=Hola,%20me%20interesa%20el%20repuesto:%20${encodeURIComponent(
                  prod.nombre
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-small"
                style={{ textAlign: 'center', opacity: 0.9 }}
              >
                Consultar disponibilidad
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* 2. Carrito de Compras debajo del catálogo */}
      <aside
        aria-label="Carrito de compras"
        style={{
          border: '1px solid #1e3a8a',
          backgroundColor: '#0b1324',
          color: '#f8fafc',
          borderRadius: '10px',
          padding: '1.2rem',
          marginTop: '2rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <h3 style={{ margin: 0 }}>Carrito de Repuestos ({totalUnidades})</h3>
          <strong data-testid="total-carrito" style={{ fontSize: '1.15rem', color: '#38bdf8' }}>
            Total: {formatearCLP(totalPagar)}
          </strong>
        </div>

        {carrito.length === 0 ? (
          <p style={{ marginTop: '0.6rem', marginBottom: 0, color: '#cbd5e1' }}>
            Tu carrito está vacío. Selecciona repuestos del catálogo para sumar su valor.
          </p>
        ) : (
          <>
            <ul style={{ listStyle: 'none', padding: 0, margin: '1rem 0' }}>
              {carrito.map((item) => (
                <li
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.6rem',
                    padding: '0.55rem 0',
                    borderBottom: '1px solid #1e293b',
                  }}
                >
                  <div>
                    <strong>{item.nombre}</strong>
                    <div style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
                      {formatearCLP(item.precio)} x {item.cantidad} ={' '}
                      <strong>{formatearCLP((item.precio || 0) * item.cantidad)}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <button
                      type="button"
                      aria-label={`Disminuir ${item.nombre}`}
                      onClick={() => cambiarCantidad(item.id, -1)}
                      style={{ padding: '0.2rem 0.6rem', cursor: 'pointer' }}
                    >
                      -
                    </button>
                    <span>{item.cantidad}</span>
                    <button
                      type="button"
                      aria-label={`Aumentar ${item.nombre}`}
                      onClick={() => cambiarCantidad(item.id, 1)}
                      style={{ padding: '0.2rem 0.6rem', cursor: 'pointer' }}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${item.nombre}`}
                      onClick={() => eliminarDelCarrito(item.id)}
                      style={{
                        padding: '0.2rem 0.6rem',
                        marginLeft: '0.4rem',
                        backgroundColor: '#dc2626',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary-small"
                onClick={pedirCarritoPorWhatsApp}
              >
                Solicitar pedido por WhatsApp
              </button>
              <button
                type="button"
                onClick={vaciarCarrito}
                style={{
                  padding: '0.45rem 0.9rem',
                  backgroundColor: 'transparent',
                  color: '#f87171',
                  border: '1px solid #f87171',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                Vaciar carrito
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Modal / Visor para ampliar la imagen */}
      {imagenAmpliada && (
        <div
          onClick={() => setImagenAmpliada(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '1rem',
            cursor: 'zoom-out',
          }}
        >
          <img
            src={imagenAmpliada.imagenUrl}
            alt={imagenAmpliada.nombre}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90vw',
              maxHeight: '80vh',
              borderRadius: '10px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
              cursor: 'default',
            }}
          />
          <p style={{ color: '#fff', marginTop: '0.8rem', fontWeight: 'bold' }}>
            {imagenAmpliada.nombre} — (Haz clic afuera para cerrar)
          </p>
        </div>
      )}
    </section>
  );
}