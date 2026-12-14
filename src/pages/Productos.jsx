// 1. NUEVO: Importamos useState (para guardar los datos dinámicos) y useEffect (para pedirlos al cargar la página)
import { useState, useEffect } from 'react';
import { API_BASE_URL, WHATSAPP_CONFIG, formatearPrecioCLP } from '../config';
import { useCart } from '../context/CartContext';
import './productos.css'; // INTACTO: Mantenemos tu misma hoja de estilos

export default function Productos() {
  const [catalogo, setCatalogo] = useState([]);
  const [imagenAmpliada, setImagenAmpliada] = useState(null);
  const { items, agregarAlCarrito, abrirCarrito } = useCart();

  useEffect(() => {
    fetch(`${API_BASE_URL}/repuestos`)
      .then((res) => res.json())
      .then((data) => setCatalogo(Array.isArray(data) ? data : []))
      .catch((err) => console.error('Error cargando catálogo:', err));
  }, []);

  const obtenerCantidadEnCarrito = (id) => {
    const encontrado = items.find((item) => item.id === id);
    return encontrado ? encontrado.cantidad : 0;
  };

  return (
    <section className="page productos-page">
      <div className="page-header">
        <h2>Repuestos Disponibles</h2>
        <p>Repuestos nuevos y componentes recuperados garantizados.</p>
      </div>

      <div className="productos-grid">
        {catalogo.map((prod) => {
          const cantidadEnCarrito = obtenerCantidadEnCarrito(prod.id);

          return (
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
              <div className="producto-precio notranslate" translate="no">
                {formatearPrecioCLP(prod.precio)}
              </div>
              <p>{prod.descripcion}</p>

              <div className="producto-acciones">
                <button
                  type="button"
                  className="btn-primary-small btn-agregar-carrito"
                  onClick={() => agregarAlCarrito(prod)}
                >
                  Agregar al carrito
                </button>

                {cantidadEnCarrito > 0 && (
                  <button
                    type="button"
                    className="btn-ver-en-carrito"
                    onClick={abrirCarrito}
                  >
                    En carrito ({cantidadEnCarrito}) — Ver carrito
                  </button>
                )}

                <a
                  href={WHATSAPP_CONFIG.crearLink(
                    `Hola, me interesa el repuesto: ${prod.nombre} (${formatearPrecioCLP(prod.precio)})`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary-small"
                >
                  Consultar disponibilidad
                </a>
              </div>
            </article>
          );
        })}
      </div>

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