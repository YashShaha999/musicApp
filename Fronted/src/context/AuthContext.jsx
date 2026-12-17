import { createContext, useState, useContext, useEffect } from "react";
import API from "../api/axios";

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

function decodeJWT(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonString = atob(base64);
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Failed to decode JWT:", error);
    return null;
  }
}

function readInitialUser() {
  try {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    }
  } catch {
    localStorage.removeItem("user");
  }

  try {
    const cookies = document.cookie ? document.cookie.split("; ") : [];
    const tokenCookie = cookies.find((row) => row.startsWith("token="));
    if (tokenCookie) {
      const token = tokenCookie.split("=")[1];
      const decoded = decodeJWT(token);
      if (decoded?.id) {
        const u = {
          id: decoded.id,
          role: decoded.role,
          username: decoded.username || "User",
        };
        localStorage.setItem("user", JSON.stringify(u));
        return u;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readInitialUser);
  const loading = false;

  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  const extractError = (error, fallback) => {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (!error.response) {
      return "Unable to reach server. Make sure the backend is running.";
    }
    return fallback;
  };

  const register = async (userData) => {
    try {
      const response = await API.post("/auth/register", userData);
      if (response.data.user) {
        setUser(response.data.user);
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: extractError(error, "Registration failed"),
      };
    }
  };

  const login = async (credentials) => {
    try {
      const response = await API.post("/auth/login", credentials);
      if (response.data.user) {
        setUser(response.data.user);
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: extractError(error, "Login failed"),
      };
    }
  };

  const logout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
    return { success: true };
  };

  const deleteAccount = async () => {
    try {
      const response = await API.delete("/auth/me");
      setUser(null);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: extractError(error, "Failed to delete account"),
      };
    }
  };

  const value = {
    user,
    setUser,
    loading,
    register,
    login,
    logout,
    deleteAccount,
    isAuthenticated: !!user,
    isArtist: user?.role === "artist",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
