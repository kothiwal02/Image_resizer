import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  
  // Guest state session trackers (temporary local storage-based cache)
  const [isGuest, setIsGuest] = useState(localStorage.getItem('isGuest') === 'true');
  const [guestHistory, setGuestHistory] = useState(
    JSON.parse(localStorage.getItem('guestHistory') || '[]')
  );

  // Set default authorization headers if token exists
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
      localStorage.removeItem('isGuest');
      setIsGuest(false);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
    }
  }, [token]);

  // Load user profile if token is present
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const res = await axios.get('/api/auth/profile');
          if (res.data.success) {
            setUser(res.data.data);
          } else {
            // Token invalid on backend
            logout();
          }
        } catch (err) {
          console.error('Failed to authenticate token:', err.response?.data?.message || err.message);
          logout();
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  // Handle register
  const signup = async (name, email, password) => {
    try {
      const res = await axios.post('/api/auth/signup', { name, email, password });
      if (res.data.success) {
        setToken(res.data.data.token);
        setUser({
          _id: res.data.data._id,
          name: res.data.data.name,
          email: res.data.data.email,
        });
        localStorage.removeItem('isGuest');
        setIsGuest(false);
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed'
      };
    }
  };

  // Handle Login
  const login = async (email, password) => {
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      if (res.data.success) {
        setToken(res.data.data.token);
        setUser({
          _id: res.data.data._id,
          name: res.data.data.name,
          email: res.data.data.email,
        });
        localStorage.removeItem('isGuest');
        setIsGuest(false);
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed'
      };
    }
  };

  // Continue as Guest Session
  const continueAsGuest = () => {
    setToken(null);
    setUser(null);
    setIsGuest(true);
    localStorage.setItem('isGuest', 'true');
  };

  // Handle Logout
  const logout = () => {
    setToken(null);
    setUser(null);
    setIsGuest(false);
    localStorage.removeItem('token');
    localStorage.removeItem('isGuest');
    localStorage.removeItem('guestHistory');
    setGuestHistory([]);
  };

  // Guest History utility to save local processed metrics
  const addGuestRecord = (record) => {
    const updatedHistory = [record, ...guestHistory];
    setGuestHistory(updatedHistory);
    localStorage.setItem('guestHistory', JSON.stringify(updatedHistory));
  };

  const clearGuestHistory = () => {
    setGuestHistory([]);
    localStorage.removeItem('guestHistory');
  };

  const deleteGuestRecord = (id) => {
    const updatedHistory = guestHistory.filter((item) => item.imageId !== id);
    setGuestHistory(updatedHistory);
    localStorage.setItem('guestHistory', JSON.stringify(updatedHistory));
  };

  // Combined guest analytics statistics
  const getGuestAnalytics = () => {
    const totalProcessed = guestHistory.length;
    let totalOriginalSize = 0;
    let totalOptimizedSize = 0;
    const formatsMap = {};

    guestHistory.forEach((item) => {
      totalOriginalSize += item.originalSize;
      totalOptimizedSize += item.optimizedSize;
      formatsMap[item.format] = (formatsMap[item.format] || 0) + 1;
    });

    const totalSavedSpace = Math.max(0, totalOriginalSize - totalOptimizedSize);
    const formats = Object.keys(formatsMap).map((key) => ({
      format: key,
      count: formatsMap[key],
    }));

    return {
      totalProcessed,
      totalOriginalSize,
      totalOptimizedSize,
      totalSavedSpace,
      formats,
    };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isGuest,
        guestHistory,
        signup,
        login,
        continueAsGuest,
        logout,
        addGuestRecord,
        deleteGuestRecord,
        clearGuestHistory,
        getGuestAnalytics,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
