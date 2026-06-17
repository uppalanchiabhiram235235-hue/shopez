import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState({ products: [], totalItems: 0, totalAmount: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Automatically fetch cart when user changes (logs in/out)
  useEffect(() => {
    if (user && !user.isAdmin) {
      fetchCart();
    } else {
      setCart({ products: [], totalItems: 0, totalAmount: 0 });
    }
  }, [user]);

  const fetchCart = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/cart');
      setCart(response.data.data);
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError(err.response?.data?.error || 'Failed to fetch cart.');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1, size = null) => {
    if (!user) {
      setError('Please log in to add items to your cart.');
      return { success: false, requireLogin: true };
    }
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/cart/add', { productId, quantity, size });
      setCart(response.data.data);
      return { success: true, message: response.data.message };
    } catch (err) {
      console.error('Error adding to cart:', err);
      const msg = err.response?.data?.error || 'Failed to add item to cart.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId, size = null) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/cart/remove/${productId}`, { params: { size } });
      // Refresh cart details
      await fetchCart();
      return { success: true };
    } catch (err) {
      console.error('Error removing from cart:', err);
      const msg = err.response?.data?.error || 'Failed to remove item.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity, size = null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put(`/cart/update/${productId}`, { quantity, size });
      setCart(response.data.data);
      return { success: true };
    } catch (err) {
      console.error('Error updating quantity:', err);
      const msg = err.response?.data?.error || 'Failed to update quantity.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.delete('/cart/clear');
      setCart({ products: [], totalItems: 0, totalAmount: 0 });
      return { success: true };
    } catch (err) {
      console.error('Error clearing cart:', err);
      const msg = err.response?.data?.error || 'Failed to clear cart.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        fetchCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems: cart.totalItems || 0,
        totalAmount: cart.totalAmount || 0,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
