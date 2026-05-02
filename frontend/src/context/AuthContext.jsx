import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";
import { toast } from "react-hot-toast";

const AUTH_TOKEN_KEY = "token";
const AUTH_USER_KEY = "user";
const LEGACY_PENDING_TOKEN_KEY = "pendingVerificationToken";
const LEGACY_PENDING_USER_KEY = "pendingVerificationUser";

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

  const clearActiveSession = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  };

  const clearLegacyVerificationState = () => {
    sessionStorage.removeItem(LEGACY_PENDING_TOKEN_KEY);
    sessionStorage.removeItem(LEGACY_PENDING_USER_KEY);
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      clearLegacyVerificationState();

      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      const userStr = localStorage.getItem(AUTH_USER_KEY);

      if (token && userStr) {
        const storedUserData = JSON.parse(userStr);
        const profileResponse = await authService.getProfile();
        const profileUser = profileResponse?.data;
        const userData = {
          ...storedUserData,
          ...profileUser,
        };

        if (userData?.role !== "admin" && !userData?.isAccountVerified) {
          clearActiveSession();
          setUser(null);
          setIsAuthenticated(false);
          return;
        }

        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      if (error.response?.status === 401) {
        clearActiveSession();
        setUser(null);
        setIsAuthenticated(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, token) => {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
    clearLegacyVerificationState();
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    clearActiveSession();
    clearLegacyVerificationState();
    setUser(null);
    setIsAuthenticated(false);
    window.location.href = "/";
  };

  const updateUser = (updatedUserData) => {
    const newUserData = { ...user, ...updatedUserData };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUserData));
    setUser(newUserData);
  };

  const sendVerificationOtp = async (email) => {
    try {
      const data = await authService.sendVerificationOtp(email);
      if (data.success) {
        toast.success(data.message || "Verification code sent to your email!");
        return true;
      }

      toast.error(data.message || data.error || "Failed to send verification code");
      return false;
    } catch (error) {
      toast.error(error.message || "Error sending verification code");
      return false;
    }
  };

  const verifyEmail = async (email, otp) => {
    try {
      const data = await authService.verifyEmail(email, otp);
      if (data.success && data.user && data.token) {
        login(data.user, data.token);
        toast.success(data.message || "Logged in successfully!");
        return data;
      }

      toast.error(data.message || data.error || "Verification failed");
      return false;
    } catch (error) {
      toast.error(error.message || "Invalid or expired OTP");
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
    verifyEmail,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
