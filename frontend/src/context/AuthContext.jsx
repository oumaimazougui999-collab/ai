import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";
import axiosInstance from "../utils/axiosInstance";
import { toast } from "react-hot-toast";
const AuthContext = createContext();
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');

      if (token && userStr) {
        const storedUserData = JSON.parse(userStr);
        const profileResponse = await authService.getProfile();
        const profileUser = profileResponse?.data;
        const userData = {
          ...storedUserData,
          ...profileUser,
        };

        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      if (error.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  };
  const login = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));

    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    setIsAuthenticated(false);
    window.location.href = '/'; 
  };

  const updateUser = (updatedUserData) => {
    const newUserData = { ...user, ...updatedUserData };
    localStorage.setItem('user', JSON.stringify(newUserData));
    setUser(newUserData);
  };
  const sendVerificationOtp = async () => {
    try {
      const { data } = await axiosInstance.post('/api/auth/send-verify-otp');
      if (data.success) {
        toast.success(data.message || "OTP sent to your email!");
        return true;
      } else {
        toast.error(data.message || data.error || "Failed to send OTP");
        return false;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.response?.data?.error || "Error sending verification code");
      return false;
    }
  };

  const verifyEmail = async (otp) => {
    try {
      const { data } = await axiosInstance.post('/api/auth/verify-account', { otp });
      if (data.success) {
        toast.success("Email verified successfully!");
        // Update user state to reflect they are now verified
        updateUser({ isAccountVerified: true });
        return true;
      } else {
        toast.error(data.message || data.error || "Verification failed");
        return false;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.response?.data?.error || "Invalid or expired OTP");
      return false;
    }
  };
  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    updateUser,
    checkAuthStatus,
    sendVerificationOtp,
    verifyEmail
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
