import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/apiClient.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);

const GUEST_CART_KEY = 'dripprack_guest_cart';

function readGuestCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || 'null');
    if (raw && Array.isArray(raw.items)) return raw;
  } catch {
    // Ignore storage read errors
  }
  return { items: [], estimatedSubtotalCents: 0 };
}

function writeGuestCart(items) {
  const estimatedSubtotalCents = items.reduce((sum, item) => sum + (item.lineTotalCents || 0), 0);
  const next = { items, estimatedSubtotalCents };
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(() => readGuestCart());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(readGuestCart());
      return;
    }

    // Merge guest cart items on login before loading server bag
    const guestCart = readGuestCart();
    if (guestCart.items.length > 0) {
      try {
        localStorage.removeItem(GUEST_CART_KEY);
      } catch {
        // Ignore storage errors
      }
      for (const item of guestCart.items) {
        const pid = item.product?._id || item.productId;
        if (pid) {
          try {
            await api.cart.addItem(pid, item.quantity || 1, item.selectedSize || 'M');
          } catch {
            // Skip unavailable/out-of-stock item cleanly during login sync
          }
        }
      }
    }

    try {
      const res = await api.cart.get();
      setCart(res?.data || null);
    } catch {
      setCart(null);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);
  const toggleDrawer = () => setIsDrawerOpen((prev) => !prev);

  const addItem = async (productId, quantity = 1, selectedSize = 'M', productSnapshot = null) => {
    setIsUpdating(true);
    try {
      if (!isAuthenticated) {
        let prod = productSnapshot;
        if (!prod || typeof prod.priceCents !== 'number') {
          try {
            const pRes = await api.products.getByIdOrSlug(productId);
            prod = pRes?.data || null;
          } catch {
            prod = null;
          }
        }

        const unitPriceCents = prod?.priceCents || 0;
        const guest = readGuestCart();
        const items = [...guest.items];
        const existingIdx = items.findIndex(
          (i) => (i.product?._id || i.productId) === productId && (i.selectedSize || 'M') === selectedSize
        );

        if (existingIdx >= 0) {
          const updatedQty = (items[existingIdx].quantity || 0) + quantity;
          items[existingIdx] = {
            ...items[existingIdx],
            quantity: updatedQty,
            lineTotalCents: (items[existingIdx].unitPriceCents || unitPriceCents) * updatedQty
          };
        } else {
          items.push({
            productId,
            product: {
              _id: productId,
              name: prod?.name || 'DripRack Garment',
              slug: prod?.slug || productId,
              priceCents: unitPriceCents,
              images: prod?.images || []
            },
            quantity,
            selectedSize,
            unitPriceCents,
            lineTotalCents: unitPriceCents * quantity
          });
        }

        const nextCart = writeGuestCart(items);
        setCart(nextCart);
        openDrawer();
        return nextCart;
      }

      const res = await api.cart.addItem(productId, quantity, selectedSize);
      setCart(res?.data || null);
      openDrawer(); // DripRack slide-over interaction
      return res?.data;
    } finally {
      setIsUpdating(false);
    }
  };

  const updateItem = async (productId, quantity) => {
    setIsUpdating(true);
    try {
      if (!isAuthenticated) {
        const guest = readGuestCart();
        const items = guest.items
          .map((item) => {
            if ((item.product?._id || item.productId) !== productId) return item;
            const unit = item.unitPriceCents || item.product?.priceCents || 0;
            return { ...item, quantity, lineTotalCents: unit * quantity };
          })
          .filter((i) => i.quantity > 0);
        const nextCart = writeGuestCart(items);
        setCart(nextCart);
        return nextCart;
      }

      const res = await api.cart.updateItem(productId, quantity);
      setCart(res?.data || null);
      return res?.data;
    } finally {
      setIsUpdating(false);
    }
  };

  const removeItem = async (productId) => {
    setIsUpdating(true);
    try {
      if (!isAuthenticated) {
        const guest = readGuestCart();
        const items = guest.items.filter(
          (item) => (item.product?._id || item.productId) !== productId
        );
        const nextCart = writeGuestCart(items);
        setCart(nextCart);
        return nextCart;
      }

      const res = await api.cart.removeItem(productId);
      setCart(res?.data || null);
      return res?.data;
    } finally {
      setIsUpdating(false);
    }
  };

  const itemCount = (cart?.items || []).reduce((acc, item) => acc + (item.quantity || 0), 0);
  const subtotalCents = cart?.estimatedSubtotalCents ?? cart?.subtotalCents ?? 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        subtotalCents,
        isDrawerOpen,
        isUpdating,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        addItem,
        updateItem,
        removeItem,
        refreshCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

