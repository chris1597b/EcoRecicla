import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { Leaf, User, Mail, Lock, ArrowRight, AlertCircle, RefreshCw, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";

export const Register: React.FC = () => {
  const [nombre, setNombre] = useState<string>("");
  const [correo, setCorreo] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const { register, error, loading } = useAuth();
  const navigate = useNavigate();
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!nombre.trim() || !correo.trim() || !password.trim()) {
      setLocalError("Por favor completa todos los campos.");
      return;
    }

    if (password.length < 6) {
      setLocalError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    const success = await register(nombre, correo, password);
    if (success) {
      navigate("/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md space-y-6 rounded-2xl border border-gray-100 bg-white p-8 shadow-xl"
      >
        {/* Botón de Retroceso al Portal */}
        <div className="flex justify-start">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-gray-500 hover:text-slate-800 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al Portal
          </Link>
        </div>

        {/* Logo e Identidad */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-md">
            <Leaf className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-gray-900 tracking-tight">
            Crea tu cuenta
          </h2>
          <p className="mt-1.5 font-sans text-sm text-gray-500">
            Regístrate para empezar a ganar recompensas por cuidar el medio ambiente.
          </p>
        </div>

        {/* Mensajes de Error */}
        {(error || localError) && (
          <div className="flex items-start gap-2.5 rounded-xl bg-red-50 p-3.5 text-xs text-red-800 border border-red-100">
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-500" />
            <span className="font-sans font-medium">{localError || error}</span>
          </div>
        )}

        {/* Formulario */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label className="font-sans text-xs font-semibold text-gray-600">
              Nombre completo
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Juan Pérez"
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 font-sans text-sm placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-sans text-xs font-semibold text-gray-600">
              Correo electrónico
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="usuario@ejemplo.com"
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 font-sans text-sm placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-sans text-xs font-semibold text-gray-600">
              Contraseña
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 font-sans text-sm placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-sans text-sm font-medium text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/10 active:scale-[0.99] disabled:opacity-50 transition duration-150"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Registrando...
              </>
            ) : (
              <>
                Registrarse
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Invitación a Loguearse */}
        <div className="text-center font-sans text-sm text-gray-500 border-t border-gray-100 pt-5">
          ¿Ya tienes una cuenta?{" "}
          <Link
            to="/login"
            className="font-medium text-emerald-600 hover:text-emerald-700 hover:underline transition"
          >
            Inicia sesión aquí
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
