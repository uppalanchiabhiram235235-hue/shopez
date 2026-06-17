import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('shopez_token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const storedUser = localStorage.getItem('shopez_user');
        if (storedUser && token) {
          setUser(JSON.parse(storedUser));
        }
      } catch (err) {
        console.error('Failed to parse stored user:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { data } = response.data;
      
      localStorage.setItem('shopez_token', data.token);
      localStorage.setItem('shopez_user', JSON.stringify({
        userId: data.userId,
        username: data.username,
        email: data.email,
        isAdmin: data.isAdmin
      }));
      
      setToken(data.token);
      setUser({
        userId: data.userId,
        username: data.username,
        email: data.email,
        isAdmin: data.isAdmin
      });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Please try again.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (username, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/register', { username, email, password });
      const { data } = response.data;
      
      localStorage.setItem('shopez_token', data.token);
      localStorage.setItem('shopez_user', JSON.stringify({
        userId: data.userId,
        username: data.username,
        email: data.email,
        isAdmin: false // new users are not admins by default
      }));
      
      setToken(data.token);
      setUser({
        userId: data.userId,
        username: data.username,
        email: data.email,
        isAdmin: false
      });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed. Please try again.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const adminLogin = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/admin/login', { email, password });
      const { data } = response.data;
      
      localStorage.setItem('shopez_token', data.token);
      localStorage.setItem('shopez_user', JSON.stringify({
        userId: data.adminId,
        username: data.username,
        email: data.email,
        isAdmin: true,
        role: data.role
      }));
      
      setToken(data.token);
      setUser({
        userId: data.adminId,
        username: data.username,
        email: data.email,
        isAdmin: true,
        role: data.role
      });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || 'Admin login failed.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      // call logout on backend (optional but nice, handles session ending if backend tracked it)
      if (token) {
        await api.post('/auth/logout').catch(() => {});
      }
    } catch (err) {
      console.error('Logout request failed:', err);
    } finally {
      localStorage.removeItem('shopez_token');
      localStorage.removeItem('shopez_user');
      setToken(null);
      setUser(null);
      setError(null);
      setLoading(false);
    }
  };

  const updateProfileState = (updatedData) => {
    if (user) {
      const newUserState = { ...user, ...updatedData };
      localStorage.setItem('shopez_user', JSON.stringify(newUserState));
      setUser(newUserState);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        adminLogin,
        logout,
        updateProfileState,
        isAuthenticated: !!user,
        isAdmin: !!user?.isAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
