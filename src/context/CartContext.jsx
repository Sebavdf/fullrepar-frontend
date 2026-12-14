import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import {
  calcularTotalItems,
  calcularTotalPrecio,
  cargarCarritoDesdeStorage,
  cartReducer,
  guardarCarritoEnStorage,
} from './cartReducer';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, () =>
    cargarCarritoDesdeStorage()
  );
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    guardarCarritoEnStorage(items);
  }, [items]);

  const value = useMemo(() => {
    const totalItems = calcularTotalItems(items);
    const totalPrecio = calcularTotalPrecio(items);

    return {
      items,
      totalItems,
      totalPrecio,
      isOpen,
      abrirCarrito: () => setIsOpen(true),
      cerrarCarrito: () => setIsOpen(false),
      toggleCarrito: () => setIsOpen((prev) => !prev),
      agregarAlCarrito: (producto, cantidad = 1) =>
        dispatch({ type: 'ADD_ITEM', payload: producto, cantidad }),
      actualizarCantidad: (id, cantidad) =>
        dispatch({ type: 'UPDATE_QUANTITY', payload: { id, cantidad } }),
      eliminarDelCarrito: (id) => dispatch({ type: 'REMOVE_ITEM', payload: id }),
      vaciarCarrito: () => dispatch({ type: 'CLEAR_CART' }),
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe utilizarse dentro de un CartProvider');
  }
  return context;
}
