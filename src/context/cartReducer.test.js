import { describe, it, expect, beforeEach } from 'vitest';
import {
  CART_STORAGE_KEY,
  calcularTotalItems,
  calcularTotalPrecio,
  cargarCarritoDesdeStorage,
  cartReducer,
  generarMensajeWhatsAppCarrito,
  guardarCarritoEnStorage,
} from './cartReducer';
import { formatearPrecioCLP } from '../config';

const bomba = {
  id: 1,
  nombre: 'Bomba de desagüe universal',
  estado: 'Nuevo',
  precio: 15000,
  imagenUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
};

const placa = {
  id: 2,
  nombre: 'Placa lógica lavadora',
  estado: 'Chequeada en banco',
  precio: 35000,
  imagenUrl: null,
};

describe('cartReducer y utilidades del carrito', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('agrega un producto nuevo e incrementa cantidad si ya existe', () => {
    let state = cartReducer([], { type: 'ADD_ITEM', payload: bomba });
    expect(state).toHaveLength(1);
    expect(state[0]).toEqual({
      id: 1,
      nombre: 'Bomba de desagüe universal',
      estado: 'Nuevo',
      precio: 15000,
      cantidad: 1,
    });
    // Verifica que no almacena imagenUrl Base64 en el estado del carrito
    expect(state[0].imagenUrl).toBeUndefined();

    state = cartReducer(state, { type: 'ADD_ITEM', payload: bomba });
    expect(state).toHaveLength(1);
    expect(state[0].cantidad).toBe(2);
  });

  it('actualiza cantidades, elimina cuando llega a 0 y calcula totales', () => {
    let state = cartReducer([], { type: 'ADD_ITEM', payload: bomba });
    state = cartReducer(state, { type: 'ADD_ITEM', payload: placa });
    state = cartReducer(state, {
      type: 'UPDATE_QUANTITY',
      payload: { id: 1, cantidad: 3 },
    });

    expect(calcularTotalItems(state)).toBe(4);
    expect(calcularTotalPrecio(state)).toBe(3 * 15000 + 35000);

    state = cartReducer(state, {
      type: 'UPDATE_QUANTITY',
      payload: { id: 1, cantidad: 0 },
    });
    expect(state).toHaveLength(1);
    expect(state[0].id).toBe(2);
  });

  it('elimina un ítem específico y vacía el carrito', () => {
    let state = cartReducer([], { type: 'ADD_ITEM', payload: bomba });
    state = cartReducer(state, { type: 'ADD_ITEM', payload: placa });

    state = cartReducer(state, { type: 'REMOVE_ITEM', payload: 1 });
    expect(state.map((i) => i.id)).toEqual([2]);

    state = cartReducer(state, { type: 'CLEAR_CART' });
    expect(state).toEqual([]);
  });

  it('persiste y recupera el carrito en localStorage sin guardar imagenUrl', () => {
    const items = [{ ...bomba, cantidad: 2 }];
    guardarCarritoEnStorage(items);

    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    expect(raw).not.toContain('data:image/jpeg');

    const recuperado = cargarCarritoDesdeStorage();
    expect(recuperado).toEqual([
      {
        id: 1,
        nombre: 'Bomba de desagüe universal',
        estado: 'Nuevo',
        precio: 15000,
        cantidad: 2,
      },
    ]);
  });

  it('tolera JSON corrupto en localStorage retornando carrito vacío', () => {
    window.localStorage.setItem(CART_STORAGE_KEY, '{invalido');
    expect(cargarCarritoDesdeStorage()).toEqual([]);
  });

  it('formatea precios CLP y construye el mensaje de WhatsApp del carrito', () => {
    expect(formatearPrecioCLP(15000)).toBe('$15.000');
    expect(formatearPrecioCLP(0)).toBe('$0');
    expect(formatearPrecioCLP(null)).toBe('$0');

    const mensaje = generarMensajeWhatsAppCarrito([
      { id: 1, nombre: 'Bomba de desagüe universal', estado: 'Nuevo', precio: 15000, cantidad: 2 },
      { id: 2, nombre: 'Placa lógica lavadora', estado: 'Chequeada en banco', precio: 35000, cantidad: 1 },
    ]);

    expect(mensaje).toContain('2x Bomba de desagüe universal (Nuevo) — $30.000');
    expect(mensaje).toContain('1x Placa lógica lavadora (Chequeada en banco) — $35.000');
    expect(mensaje).toContain('Total estimado: $65.000');
  });
});
