import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/apiClient.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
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

  const addItem = async (productId, quantity = 1) => {
    setIsUpdating(true);
    try {
      const res = await api.cart.addItem(productId, quantity);
      setCart(res?.data || null);
      openDrawer(); // Estudio Niksen slide-over interaction
      return res?.data;
    } finally {
      setIsUpdating(false);
    }
  };

  const updateItem = async (productId, quantity) => {
    setIsUpdating(true);
    try {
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
      const res = await api.cart.removeItem(productId);
      setCart(res?.data || null);
      return res?.data;
    } finally {
      setIsUpdating(false);
    }
  };

  const itemCount = (cart?.items || []).reduce((acc, item) => acc + (item.quantity || 0), 0);
  const subtotalCents = cart?.subtotalCents || 0;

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

