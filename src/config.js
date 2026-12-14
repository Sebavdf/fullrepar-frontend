// src/config.js
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const WHATSAPP_CONFIG = {
  // Pon aquí tu número real sin espacios ni signos
  numero: '56928168355',
  crearLink: (mensaje) => {
    const texto = encodeURIComponent(
      mensaje || 'Hola, necesito consultar por un servicio técnico.'
    );
    return `https://wa.me/${WHATSAPP_CONFIG.numero}?text=${texto}`;
  },
};

export function formatearPrecioCLP(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero < 0) {
    return '$0';
  }
  const entero = Math.round(numero);
  return `$${entero.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}