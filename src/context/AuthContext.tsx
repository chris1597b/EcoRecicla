import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authService } from "../services/api.js";

export interface User {
  id: number;
  nombre: string;
  correo: string;
  puntos: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (correo: string, password: string) => Promise<boolean>;
  register: (nombre: string, correo: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updatePointsLocal: (puntos: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("recicla_token"));
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await authService.getPerfil();
          if (res.success && res.usuario) {
            setUser(res.usuario);
          } else {
            // Token vencido o inválido
            logout();
          }
        } catch (err) {
          console.error("Error al restaurar sesión:", err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (correo: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.login(correo, password);
      if (data.success && data.token) {
        localStorage.setItem("recicla_token", data.token);
        setToken(data.token);
        setUser(data.usuario);
        setLoading(false);
        return true;
      }
      setError(data.message || "Credenciales incorrectas.");
      setLoading(false);
      return false;
    } catch (err: any) {
      console.error("Error en login context:", err);
      setError(err.response?.data?.message || "Error al conectar con el servidor.");
      setLoading(false);
      return false;
    }
  };

  const register = async (nombre: string, correo: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const data = await authService.registro(nombre, correo, password);
      if (data.success && data.token) {
        localStorage.setItem("recicla_token", data.token);
        setToken(data.token);
        setUser(data.usuario);
        setLoading(false);
        return true;
      }
      setError(data.message || "Error al registrar el usuario.");
      setLoading(false);
      return false;
    } catch (err: any) {
      console.error("Error en registro context:", err);
      setError(err.response?.data?.message || "Error de red o correo ya existente.");
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("recicla_token");
    setToken(null);
    setUser(null);
    setError(null);
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const res = await authService.getPerfil();
      if (res.success && res.usuario) {
        setUser(res.usuario);
      }
    } catch (err) {
      console.error("Error al refrescar usuario:", err);
    }
  };

  const updatePointsLocal = (puntos: number) => {
    if (user) {
      setUser({ ...user, puntos });
    }
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        error,
        login,
        register,
        logout,
        refreshUser,
        updatePointsLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};
