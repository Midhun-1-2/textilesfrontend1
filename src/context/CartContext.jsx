import { useMemo, useState } from 'react';
import { CartContext } from './cart-context.js';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  // Color variants of the same product are kept as separate lines, so a line
  // is identified by (id, color) rather than id alone.
  function sameLine(item, id, color) {
    return item.id === id && (item.color ?? null) === (color ?? null);
  }

  function addToCart(product, qty = 1, color = null) {
    setItems((prev) => {
      const existing = prev.find((i) => sameLine(i, product.id, color));
      if (existing) {
        return prev.map((i) => (sameLine(i, product.id, color) ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { ...product, qty, color }];
    });
  }

  function removeFromCart(id, color = null) {
    setItems((prev) => prev.filter((i) => !sameLine(i, id, color)));
  }

  function updateQty(id, qty, color = null) {
    if (qty < 1) return;
    setItems((prev) => prev.map((i) => (sameLine(i, id, color) ? { ...i, qty } : i)));
  }

  const cartCount = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items]);
  const cartTotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [items]
  );

  const value = { items, addToCart, removeFromCart, updateQty, cartCount, cartTotal };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
