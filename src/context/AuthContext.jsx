import { createContext, useContext, useState, useEffect } from "react";
import { api, setToken, clearToken, getToken } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      const result = await api.me();
      if (result.user) {
        setUser(result.user);
      } else {
        clearToken();
      }
      setLoading(false);
    }
    loadSession();
  }, []);

  const login = async (credentials) => {
    const result = await api.login(credentials);
    if (result.user && result.token) {
      setToken(result.token);
      setUser(result.user);
    }
    return result;
  };

  const register = async (data) => {
    const result = await api.register(data);
    if (result.user && result.token) {
      setToken(result.token);
      setUser(result.user);
    }
    return result;
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  const forgotPassword = async (email) => api.forgotPassword(email);

  const reset = async (data) => api.resetPassword(data);

  const registerPatient = async (data) => {
    if (!user || user.role !== "therapist") {
      return { error: "errors.unauthorized" };
    }
    return api.registerPatient(data);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, registerPatient, logout, forgotPassword, reset }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
