import { useState } from 'react';
import './Servicios.css';
import CarritoServicios from '../components/CarritoServicios';

function TarjetaServicio({ item, agregado, onToggleCarrito }) {
  const [desplegado, setDesplegado] = useState(false);

  return (
    <article className="tarjeta-servicio">
      {/* Contenedor interactivo tipo acordeón */}
      <div
        className={`imagen-wrapper ${desplegado ? 'imagen-desplegada' : ''}`}
        onClick={() => setDesplegado(!desplegado)}
        title="Haz clic para ampliar o reducir la imagen"
      >
        <img
          src={item.imagen}
          alt={item.titulo}
          loading="lazy"
          onError={(e) => {
            e.target.src =
              'https://via.placeholder.com/400x240?text=Servicio+' +
              encodeURIComponent(item.etiqueta);
          }}
        />
        <span className="badge-categoria">{item.etiqueta}</span>
        <span className="badge-acordeon">
          {desplegado ? '▲ Reducir foto' : '▼ Ampliar foto'}
        </span>
      </div>

      {/* Ficha descriptiva orientada a la necesidad del cliente */}
      <div className="tarjeta-contenido">
        <h3>{item.titulo}</h3>
        <p className="descripcion-servicio">{item.descripcion}</p>

        <div className="bloque-fallas">
          <span className="titulo-fallas">Fallas frecuentes:</span>
          <ul>
            {item.fallasComunes.map((falla, idx) => (
              <li key={idx}>✓ {falla}</li>
            ))}
          </ul>
        </div>

        <div className="bloque-marcas">
          <small>
            <strong>Marcas:</strong> {item.marcas}
          </small>
        </div>

        <div className="tarjeta-acciones">
          <button
            type="button"
            className={`btn-cotizar-servicio ${agregado ? 'servicio-agregado' : ''}`}
            onClick={() => onToggleCarrito(item)}
          >
            {agregado ? 'Quitar del carrito' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Servicios() {
  const [carrito, setCarrito] = useState([]);

  const servicios = [
    {
      id: 'lavado',
      titulo: 'Servicio Técnico Lavadoras y Secadoras',
      descripcion:
        'Reparación mecánica y electrónica en terreno. Diagnóstico certero para fallas de desagüe, centrifugado y ruidos molestos.',
      imagen: '/img/lavadoraCatalogo.png',
      etiqueta: 'Línea Lavado',
      fallasComunes: [
        'No bota el agua o no centrifuga',
        'Ruido excesivo o cambio de rodamientos',
        'Código de error en panel digital',
        'No ingresa agua o no corta el llenado'
      ],
      marcas: 'Samsung, LG, Mabe, Daewoo, Mademsa, Fensa'
    },
    {
      id: 'refrigeracion',
      titulo: 'Refrigeradores y Sistemas No Frost',
      descripcion:
        'Diagnóstico completo y reemplazo de componentes de descongelamiento y distribución de frío (No se carga gas).',
      imagen: '/img/refriMuestra.png',
      etiqueta: 'Línea Frío',
      fallasComunes: [
        'Congela arriba pero no enfría abajo',
        'Bloqueo severo de hielo en el freezer',
        'Pérdida de refrigerante o fuga en cañería',
        'Motor no arranca o corta por térmico',
        'Agua en mantenedor'
      ],
      marcas: 'Samsung, LG, Bosch, Mabe, General Electric, Daewoo'
    },
    {
      id: 'cocina-gas',
      titulo: 'Hornos y Calefont',
      descripcion:
        'Mantenimiento preventivo y correctivo de gas y temperatura. Detección de fugas, calibración de llama y encendido electrónico.',
      imagen: '/img/hornoMuestra.png',
      etiqueta: 'Gas y Cocción',
      fallasComunes: [
        'Calefont no enciende o se apaga al ducharse',
        'Horno no mantiene encendida la llama',
        'Chispas o bujías de encendido no activan',
        'Olor a gas o llama amarilla con hollín',
        'Calefont calienta poco o no mantiene temperatura estable'
      ],
      marcas: 'Junkers, Splendid, Neckar, Mademsa, Trotter, Sindelen'
    },
    {
      id: 'electronica',
      titulo: 'Reparación de Placas Electrónicas',
      descripcion:
        'Laboratorio propio de diagnóstico a nivel de componente. Reemplazo de piezas quemadas en banco para evitar compras de placas nuevas.',
      imagen: '/img/placaMuestra.png',
      etiqueta: 'Electrónica Aplicada',
      fallasComunes: [
        'Tarjeta no enciende (fuente conmutada quemada)',
        'TRIAC en cortocircuito activando válvulas directas',
        'Placa Inverter con error IPM de motor',
        'Pistas cortadas por sulfato o alza de voltaje'
      ],
      marcas: 'Tarjetas universales, inverter y convencionales'
    }
  ];

  const alternarServicio = (servicio) => {
    setCarrito((actual) =>
      actual.some((item) => item.id === servicio.id)
        ? actual.filter((item) => item.id !== servicio.id)
        : [...actual, servicio]
    );
  };

  const quitarServicio = (servicioId) => {
    setCarrito((actual) => actual.filter((item) => item.id !== servicioId));
  };

  const vaciarCarrito = () => setCarrito([]);

  const mensajeCarrito = [
    'Hola, quisiera cotizar o agendar estos servicios:',
    ...carrito.map((item) => `- ${item.titulo}`),
    '',
    'Quedo atento/a a la coordinación y al presupuesto.'
  ].join('\n');

  return (
    <section className="page-servicios-container">
      <header className="servicios-header">
        <span className="subtitulo-seccion">Especialidades Técnicas</span>
        <h1>Nuestros Servicios de Reparación</h1>
        <p>
          Atención técnica garantizada a domicilio en La Florida, La Granja y comunas aledañas.
        </p>
      </header>

      <CarritoServicios
        servicios={carrito}
        mensaje={mensajeCarrito}
        onQuitar={quitarServicio}
        onVaciar={vaciarCarrito}
      />

      <div className="grilla-servicios">
        {servicios.map((item) => (
          <TarjetaServicio
            key={item.id}
            item={item}
            agregado={carrito.some((servicio) => servicio.id === item.id)}
            onToggleCarrito={alternarServicio}
          />
        ))}
      </div>
    </section>
  );
}