import { WHATSAPP_CONFIG } from '../config';
import './CarritoServicios.css';

export default function CarritoServicios({
  servicios,
  mensaje,
  onQuitar,
  onVaciar
}) {
  const enlaceWhatsApp = WHATSAPP_CONFIG.crearLink(mensaje);

  return (
    <aside className="carrito-servicios" aria-labelledby="carrito-titulo">
      <div className="carrito-encabezado">
        <div>
          <h2 id="carrito-titulo">Tu solicitud de servicios</h2>
          <p>Selecciona uno o más servicios para consultar por WhatsApp.</p>
        </div>
        <span className="carrito-contador" aria-live="polite">
          {servicios.length} {servicios.length === 1 ? 'servicio' : 'servicios'}
        </span>
      </div>

      {servicios.length === 0 ? (
        <p className="carrito-vacio">
          Aún no agregas servicios. Puedes seleccionar varios y enviar una sola consulta.
        </p>
      ) : (
        <>
          <ul className="carrito-lista">
            {servicios.map((servicio) => (
              <li key={servicio.id} className="carrito-item">
                <span>{servicio.titulo}</span>
                <button
                  type="button"
                  className="carrito-quitar"
                  onClick={() => onQuitar(servicio.id)}
                  aria-label={`Quitar ${servicio.titulo} del carrito`}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>

          <div className="carrito-acciones">
            <button type="button" className="carrito-vaciar" onClick={onVaciar}>
              Vaciar carrito
            </button>
            <a
              href={enlaceWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="carrito-enviar"
            >
              Solicitar cotización por WhatsApp
            </a>
          </div>
        </>
      )}

      <small className="carrito-nota">
        La solicitud no genera una compra ni un cobro; el presupuesto se coordina directamente.
      </small>
    </aside>
  );
}
