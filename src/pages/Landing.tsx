import React from "react";
import { useNavigate } from "react-router-dom";
import { Leaf, QrCode, ArrowRight, UserCheck, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext.js";

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/10">
              <Leaf className="h-5.5 w-5.5" />
            </div>
            <div>
              <span className="font-display text-lg font-black tracking-tight text-slate-900">
                EcoRecicla
              </span>
              <span className="ml-1.5 rounded-full bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                PRO
              </span>
            </div>
          </div>
          <div className="text-xs font-mono text-gray-500 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1">
            Sistema de Reciclaje Inteligente
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 md:py-24">
        <div className="w-full max-w-5xl space-y-12">
          {/* Hero Heading */}
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 uppercase tracking-wider"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              Ecosistema Interactivo
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="font-display text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight"
            >
              Portal de Reciclaje y Simulación
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="font-sans text-base text-gray-500 max-w-xl mx-auto"
            >
              Selecciona una opción para comenzar. Puedes simular el tacho inteligente en una pantalla externa y usar tu celular para escanear el código QR.
            </motion.p>
          </div>

          {/* Two Interactive Options Grid */}
          <div className="grid gap-8 md:grid-cols-2">
            {/* Opción 1: Generador de QR del Tacho */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              whileHover={{ y: -4 }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-gray-100 bg-white p-8 shadow-lg hover:shadow-xl hover:border-emerald-200 transition-all cursor-pointer"
              onClick={() => navigate("/tacho")}
            >
              <div className="space-y-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm transition group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white">
                  <QrCode className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
                    Tacho Inteligente (Generar QR)
                    <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                      SIMULADOR
                    </span>
                  </h3>
                  <p className="font-sans text-sm text-gray-500 leading-relaxed">
                    Genera códigos QR dinámicos únicos de 5 puntos en tiempo real. Abre esta opción en tu computadora o tableta para luego escanear el código usando la cámara de tu celular.
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-gray-50 pt-6 flex items-center justify-between text-emerald-600 font-sans text-sm font-bold">
                <span>Ir al Simulador de Tacho</span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </motion.div>

            {/* Opción 2: App EcoRecicla Acceso */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              whileHover={{ y: -4 }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-gray-100 bg-white p-8 shadow-lg hover:shadow-xl hover:border-indigo-200 transition-all cursor-pointer"
              onClick={() => navigate(isAuthenticated ? "/dashboard" : "/login")}
            >
              <div className="space-y-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm transition group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white">
                  <UserCheck className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
                    EcoRecicla App (Ingresar)
                    <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-[9px] font-bold text-indigo-700">
                      MI APP
                    </span>
                  </h3>
                  <p className="font-sans text-sm text-gray-500 leading-relaxed">
                    Inicia sesión o regístrate en EcoRecicla. Desde aquí podrás usar la cámara de tu dispositivo para escanear los códigos QR generados por el tacho y acumular valiosos puntos de reciclaje.
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-gray-50 pt-6 flex items-center justify-between text-indigo-600 font-sans text-sm font-bold">
                <span>{isAuthenticated ? "Ver mi Panel (Dashboard)" : "Iniciar Sesión / Registrarse"}</span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-6 text-center text-xs text-gray-400 font-sans">
        EcoRecicla &copy; {new Date().getFullYear()} &middot; Diseñado para una economía circular limpia.
      </footer>
    </div>
  );
};
