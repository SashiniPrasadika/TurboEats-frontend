import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';

const KEY = 'turboeats_cart';
const EMPTY = { restaurant: null, items: [] };
const CartContext = createContext(null);

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || EMPTY;
  } catch {
    return EMPTY;
  }
};

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(read);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  // Do not leak a cart to the next person on a shared device
  const prevUser = useRef(user?.id);
  useEffect(() => {
    if (prevUser.current && !user) setCart(EMPTY);
    prevUser.current = user?.id;
  }, [user]);

  const clear = useCallback(() => setCart(EMPTY), []);

  /** Returns false when the cart holds items from a different restaurant (caller should confirm & call replaceWith). */
  const canAdd = useCallback((restaurantId) => !cart.restaurant || cart.restaurant.id === restaurantId || cart.items.length === 0, [cart]);

  const add = useCallback((restaurant, item, quantity = 1) => {
    setCart((c) => {
      const base = c.restaurant && c.restaurant.id !== restaurant.id ? EMPTY : c;
      const existing = base.items.find((i) => i.menu_item_id === item.id);
      const items = existing
        ? base.items.map((i) => (i.menu_item_id === item.id ? { ...i, quantity: i.quantity + quantity } : i))
        : [
            ...base.items,
            { menu_item_id: item.id, name: item.name, price: item.price, emoji: item.emoji, image_url: item.image_url, quantity }
          ];
      return {
        restaurant: {
          id: restaurant.id,
          name: restaurant.name,
          delivery_fee: restaurant.delivery_fee,
          min_order: restaurant.min_order,
          cuisine: restaurant.cuisine
        },
        items
      };
    });
  }, []);

  const setQuantity = useCallback(
    (menuItemId, quantity) =>
      setCart((c) => {
        const items =
          quantity <= 0
            ? c.items.filter((i) => i.menu_item_id !== menuItemId)
            : c.items.map((i) => (i.menu_item_id === menuItemId ? { ...i, quantity } : i));
        return items.length ? { ...c, items } : EMPTY;
      }),
    []
  );

  const value = useMemo(() => {
    const count = cart.items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
    const quantityOf = (id) => cart.items.find((i) => i.menu_item_id === id)?.quantity || 0;
    return { ...cart, count, subtotal, quantityOf, add, setQuantity, clear, canAdd };
  }, [cart, add, setQuantity, clear, canAdd]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
};
