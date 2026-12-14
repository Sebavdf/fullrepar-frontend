import { formatearPrecioCLP } from '../config';

export const CART_STORAGE_KEY = 'fullrepar_carrito_v1';

/**
 * Normaliza un repuesto para el carrito omitiendo `imagenUrl` (Base64)
 * para no saturar la cuota de localStorage.
 */
export function normalizarItemCarrito(producto) {
  const precioNumerico = Number(producto?.precio);
  return {
    id: producto.id,
    nombre: String(producto.nombre || 'Repuesto'),
    estado: String(producto.estado || ''),
    precio: Number.isFinite(precioNumerico) && precioNumerico >= 0 ? Math.round(precioNumerico) : 0,
  };
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const producto = action.payload;
      if (!producto || producto.id == null) return state;

      const incremento = Math.max(1, Math.floor(Number(action.cantidad) || 1));
      const existente = state.find((item) => item.id === producto.id);

      if (existente) {
        return state.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + incremento }
            : item
        );
      }

      return [...state, { ...normalizarItemCarrito(producto), cantidad: incremento }];
    }

    case 'UPDATE_QUANTITY': {
      const { id, cantidad } = action.payload || {};
      const nuevaCantidad = Math.floor(Number(cantidad));

      if (!Number.isFinite(nuevaCantidad) || nuevaCantidad <= 0) {
        return state.filter((item) => item.id !== id);
      }

      return state.map((item) =>
        item.id === id ? { ...item, cantidad: nuevaCantidad } : item
      );
    }

    case 'REMOVE_ITEM': {
      const id = action.payload;
      return state.filter((item) => item.id !== id);
    }

    case 'CLEAR_CART':
      return [];

    default:
      return state;
  }
}

export function calcularTotalItems(items) {
  return items.reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
}

export function calcularTotalPrecio(items) {
  return items.reduce(
    (acc, item) => acc + (Number(item.precio) || 0) * (Number(item.cantidad) || 0),
    0
  );
}

export function cargarCarritoDesdeStorage(storage) {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!target) return [];

  try {
    const raw = target.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && item.id != null && Number(item.cantidad) > 0)
      .map((item) => ({
        ...normalizarItemCarrito(item),
        cantidad: Math.max(1, Math.floor(Number(item.cantidad))),
      }));
  } catch {
    return [];
  }
}

export function guardarCarritoEnStorage(items, storage) {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!target) return;

  try {
    const limpio = items.map((item) => ({
      ...normalizarItemCarrito(item),
      cantidad: Math.max(1, Math.floor(Number(item.cantidad) || 1)),
    }));
    target.setItem(CART_STORAGE_KEY, JSON.stringify(limpio));
  } catch {
    // Ignorar errores de cuota o modo privado
  }
}

export function generarMensajeWhatsAppCarrito(items) {
  if (!items || items.length === 0) {
    return 'Hola FullRepar, quiero consultar por repuestos disponibles.';
  }

  const lineas = items.map((item) => {
    const subtotal = (Number(item.precio) || 0) * (Number(item.cantidad) || 0);
    const detalleEstado = item.estado ? ` (${item.estado})` : '';
    return `- ${item.cantidad}x ${item.nombre}${detalleEstado} — ${formatearPrecioCLP(subtotal)}`;
  });

  const total = calcularTotalPrecio(items);
  return (
    'Hola FullRepar, quiero solicitar los siguientes repuestos:\n\n' +
    lineas.join('\n') +
    `\n\nTotal estimado: ${formatearPrecioCLP(total)}`
  );
}
