import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import AddToCartModal from '../components/AddToCartModal';
import { getId, getStock } from '../utils/format';
import { notify } from '../utils/notify';

const ShopContext = createContext(null);

// userId يجي من AuthContext: كل مستخدم عندو سلة وwishlist وطلبات خاصة بيه
export function ShopProvider({ userId, children }) {
  const [cart, setCart] = useState([]); // [{...product, quantity}]
  const [wishlist, setWishlist] = useState([]); // [product]
  const [orders, setOrders] = useState([]);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(null); // المنتج اللي ننتظرو تأكيد إضافتو

  const storageKey = userId ? `dz_shop_${userId}` : null;

  // تحميل البيانات المحفوظة
  useEffect(() => {
    let cancelled = false;
    setReady(false);

    if (!storageKey) {
      setCart([]);
      setWishlist([]);
      setOrders([]);
      return undefined;
    }

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        const saved = raw ? JSON.parse(raw) : {};
        if (cancelled) return;
        setCart(saved.cart || []);
        setWishlist(saved.wishlist || []);
        setOrders(saved.orders || []);
      } catch (e) {
        console.warn('Shop load failed', e);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  // حفظ تلقائي عند أي تغيير
  useEffect(() => {
    if (!ready || !storageKey) return;
    AsyncStorage.setItem(storageKey, JSON.stringify({ cart, wishlist, orders })).catch((e) =>
      console.warn('Shop save failed', e)
    );
  }, [cart, wishlist, orders, ready, storageKey]);

  // ---------- السلة ----------
  const getCartQuantity = useCallback(
    (id) => cart.find((i) => getId(i) === id)?.quantity || 0,
    [cart]
  );

  // ترجع { ok, message }
  const addToCart = useCallback(
    (product, qty = 1) => {
      const id = getId(product);
      if (!id) return { ok: false, message: 'Invalid product' };

      const stock = getStock(product);
      if (stock !== null && stock <= 0) return { ok: false, message: 'This product is out of stock' };

      const existing = cart.find((i) => getId(i) === id);
      const currentQty = existing ? existing.quantity : 0;
      const wanted = currentQty + qty;
      const finalQty = stock !== null ? Math.min(wanted, stock) : wanted;

      if (existing) {
        setCart((prev) => prev.map((i) => (getId(i) === id ? { ...i, quantity: finalQty, stock: product.stock } : i)));
      } else {
        setCart((prev) => [...prev, { ...product, quantity: finalQty }]);
      }

      if (finalQty < wanted) {
        return { ok: false, message: `Only ${stock} available in stock` };
      }
      return { ok: true, message: `${qty > 1 ? `${qty} × ` : ''}"${product.name}" added to cart 🛒` };
    },
    [cart]
  );

  // فتح نافذة "تختار هذا المنتج؟"
  const requestAddToCart = useCallback(
    (product) => {
      const id = getId(product);
      const stock = getStock(product);
      if (stock !== null) {
        if (stock <= 0) {
          notify('This product is out of stock', 'Cart');
          return;
        }
        if (getCartQuantity(id) >= stock) {
          notify(`You already have all ${stock} available units in your cart`, 'Cart');
          return;
        }
      }
      setPending(product);
    },
    [getCartQuantity]
  );

  const confirmAdd = (qty) => {
    const product = pending;
    setPending(null);
    if (!product) return;
    const { ok, message } = addToCart(product, qty);
    if (ok) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    notify(message, 'Cart');
  };

  const updateQuantity = useCallback((id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (getId(i) !== id) return i;
          const stock = getStock(i);
          let next = i.quantity + delta;
          if (stock !== null) next = Math.min(next, stock);
          return { ...i, quantity: next };
        })
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setCart((prev) => prev.filter((i) => getId(i) !== id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  // ---------- Wishlist ----------
  const toggleWishlist = useCallback((product) => {
    const id = getId(product);
    if (!id) return;
    setWishlist((prev) =>
      prev.some((p) => getId(p) === id) ? prev.filter((p) => getId(p) !== id) : [...prev, product]
    );
  }, []);

  const isWishlisted = useCallback((id) => wishlist.some((p) => getId(p) === id), [wishlist]);

  // ---------- الطلبات ----------
  const addOrder = useCallback((order) => setOrders((prev) => [order, ...prev]), []);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((s, i) => s + Number(i.price || 0) * i.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart, cartCount, cartSubtotal,
      addToCart, requestAddToCart, getCartQuantity,
      updateQuantity, removeFromCart, clearCart,
      wishlist, toggleWishlist, isWishlisted,
      orders, addOrder,
    }),
    [cart, cartCount, cartSubtotal, addToCart, requestAddToCart, getCartQuantity,
     updateQuantity, removeFromCart, clearCart, wishlist, toggleWishlist, isWishlisted, orders, addOrder]
  );

  // أقصى كمية نقدرو نزيدوها = المخزون − اللي في السلة
  const pendingStock = pending ? getStock(pending) : null;
  const pendingInCart = pending ? getCartQuantity(getId(pending)) : 0;
  const pendingMax = pendingStock === null ? 99 : Math.max(pendingStock - pendingInCart, 1);

  return (
    <ShopContext.Provider value={value}>
      {children}
      <AddToCartModal
        visible={!!pending}
        product={pending}
        inCart={pendingInCart}
        maxQty={pendingMax}
        onClose={() => setPending(null)}
        onConfirm={confirmAdd}
      />
    </ShopContext.Provider>
  );
}

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside <ShopProvider>');
  return ctx;
};