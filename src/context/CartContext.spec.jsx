import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { CartProvider, useCart } from './CartContext.jsx';

describe('CartContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('agrega, incrementa, disminuye y elimina productos', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addToCart({ id: 1, nombre: 'Consulta', precio: 25000 });
      result.current.addToCart({ id: 1, nombre: 'Consulta', precio: 25000 });
    });

    expect(result.current.cart[0].cantidad).toBe(2);
    expect(result.current.totalItems).toBe(2);
    expect(result.current.totalPrecio).toBe(50000);

    act(() => {
      result.current.updateCantidad(1, 1);
    });
    expect(result.current.cart[0].cantidad).toBe(1);

    act(() => {
      result.current.updateCantidad(1, 0);
    });
    expect(result.current.cart).toEqual([]);
  });

  it('restaura el carrito válido y elimina un producto por ID', () => {
    localStorage.setItem('vetsm_cart', JSON.stringify([
      { id: 2, nombre: 'Vacuna', precio: 18000, cantidad: 1 },
    ]));

    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.removeFromCart(2);
    });

    expect(result.current.cart).toEqual([]);
    expect(result.current.totalItems).toBe(0);
  });

  it('ignora JSON de carrito inválido', () => {
    localStorage.setItem('vetsm_cart', '{valor-invalido');

    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    expect(result.current.cart).toEqual([]);
  });

  it('limpia el carrito completo', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addToCart({ id: 3, nombre: 'Radiografía', precio: 40000 });
      result.current.clearCart();
    });

    expect(result.current.cart).toEqual([]);
  });
});
