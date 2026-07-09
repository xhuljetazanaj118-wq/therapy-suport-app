import { createContext, useContext, useState, useEffect } from "react";
import {
  getSession,
  loginUser,
  logoutUser,
  registerUser,
  registerPatientByTherapist,
  requestPasswordReset,
  resetPassword,
} from "@/lib/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getSession());
    setLoading(false);
  }, []);

  const login = (credentials) => {
    const result = loginUser(credentials);
    if (result.user) setUser(result.user);
    return result;
  };

  const register = (data) => {
    const result = registerUser(data);
    if (result.user) {
      loginUser({ email: data.email, password: data.password });
      setUser(getSession());
    }
    return result;
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  const forgotPassword = (email) => requestPasswordReset(email);

  const reset = (data) => resetPassword(data);

  const registerPatient = (data) => {
    if (!user || user.role !== "therapist") {
      return { error: "errors.unauthorized" };
    }
    return registerPatientByTherapist({ ...data, therapistId: user.id });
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
