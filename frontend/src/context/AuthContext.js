import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/api';

// Create context
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    // Check if user is logged in on mount
    const checkLoginStatus = async () => {
      try {
        // If token exists, fetch user profile
        if (localStorage.getItem('access_token')) {
          const response = await authService.getProfile();
          setCurrentUser(response.data);
        }
      } catch (err) {
        // If error occurs, clear tokens
        console.error('Authentication check failed:', err);
        authService.logout();
      } finally {
        setLoading(false);
      }
    };
    
    checkLoginStatus();
  }, []);
  
  // Register new user
  const register = async (userData) => {
    try {
      setError(null);
      const response = await authService.register(userData);
      if (response.status === 201 || response.status === 200) {
        // After registration, log user in
        await login({ username: userData.username, password: userData.password });
        return true;
      } else {
        setError(response.data || { detail: 'Registration failed' });
        return false;
      }
    } catch (err) {
      // Handle specific error cases with clear messages
      if (err.response?.status === 500) {
        setError({ detail: 'Server error. Please try again later or contact support.' });
      } else {
        setError(err.response?.data || { detail: 'Registration failed. Please check your information and try again.' });
      }
      console.error('Registration error:', err.response?.data || err.message);
      return false;
    }
  };
  
  // Login user
  const login = async (credentials) => {
    try {
      setError(null);
      await authService.login(credentials);
      // Fetch user profile after login
      const response = await authService.getProfile();
      setCurrentUser(response.data);
      return true;
    } catch (err) {
      setError(err.response?.data || { detail: 'Login failed' });
      return false;
    }
  };
  
  // Logout user
  const logout = () => {
    authService.logout();
    setCurrentUser(null);
  };
  
  // Value to be provided by context
  const value = {
    currentUser,
    loading,
    error,
    register,
    login,
    logout,
    isAuthenticated: !!currentUser,
  };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
