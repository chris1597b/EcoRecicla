import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { scanService } from "../services/api.js";
import { QrScannerComponent } from "../components/QrScannerComponent.js";
import {
  Leaf,
  LogOut,
  QrCode,
  History,
  Gift,
  Award,
  CheckCircle,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
  X,
  RefreshCw,
  Ticket,
  ArrowLeft,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import QRCode from "qrcode";
import confetti from "canvas-confetti";

interface ScanHistoryItem {
  id: number;
  usuario_id: number;
  qr_id: number;
  codigo_qr: string;
  puntos: number;
  fecha: string;
}

interface CanjeHistoryItem {
  id: number;
  usuario_id: number;
  recompensa_nombre: string;
  puntos_restados: number;
  fecha: string;
}

interface TicketCanje {
  recompensaNombre: string;
  costo: number;
  codigoTicket: string;
  fecha: string;
  dataUrl: string;
}

export const Dashboard: React.FC = () => {
  const { user, logout, updatePointsLocal } = useAuth();
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [historial, setHistorial] = useState<ScanHistoryItem[]>([]);
  const [canjes, setCanjes] = useState<CanjeHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);
  const [ticketCanje, setTicketCanje] = useState<TicketCanje | null>(null);

  // Estados para alertas/notificaciones
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Lista de recompensas disponibles
  const recompensas = [
    {
      id: "pomac",
      nombre: "Entrada Bosque de Pómac",
      costo: 30,
      descripcion: "Pase libre para explorar la biodiversidad del Santuario Histórico Bosque de Pómac en Lambayeque.",
      categoria: "Ecoturismo",
    },
    {
      id: "bolsa",
      nombre: "Bolsa de Tela Reutilizable",
      costo: 10,
      descripcion: "Bolsa ecológica de alta calidad fabricada con algodón orgánico para tus compras diarias.",
      categoria: "Accesorios",
    },
    {
      id: "semillas",
      nombre: "Kit de Semillas Orgánicas",
      costo: 15,
      descripcion: "Variedad de semillas de hortalizas listas para sembrar y cultivar tu propio mini biohuerto familiar.",
      categoria: "Hogar",
    },
    {
      id: "botella",
      nombre: "Botella de Vidrio Templado",
      costo: 45,
      descripcion: "Botella resistente y recargable de 750ml para reducir por completo plásticos de un solo uso.",
      categoria: "Hogar",
    },
  ];

  // Cargar historial de escaneos y canjes
  const cargarHistorial = async () => {
    try {
      setLoadingHistory(true);
      const res = await scanService.getHistorial();
      if (res.success) {
        setHistorial(res.historial || []);
        setCanjes(res.canjes || []);
      }
    } catch (err) {
      console.error("Error al cargar historial:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    cargarHistorial();
  }, []);

  // Manejar escaneo exitoso
  const handleScanSuccess = async (codigo: string) => {
    setIsScannerOpen(false);
    setNotification(null);
    try {
      const res = await scanService.enviarCodigo(codigo);
      if (res.success) {
        setNotification({
          type: "success",
          message: `¡Código validado! ${res.message}`,
        });
        // Actualizar puntos del usuario en el contexto
        updatePointsLocal(res.totalPoints);
        // Recargar historial
        cargarHistorial();
      } else {
        setNotification({
          type: "error",
          message: res.message || "Código inválido.",
        });
      }
    } catch (err: any) {
      console.error("Error al procesar escaneo:", err);
      setNotification({
        type: "error",
        message: err.response?.data?.message || "Código QR inválido o ya utilizado.",
      });
    }

    // Autoocultar notificación tras 6 segundos
    setTimeout(() => {
      setNotification(null);
    }, 6000);
  };

  // Manejar canje de recompensa
  const handleCanjear = async (recompensaNombre: string, costo: number) => {
    setNotification(null);
    try {
      const res = await scanService.canjearRecompensa(recompensaNombre, costo);
      if (res.success) {
        setNotification({
          type: "success",
          message: `¡Canje exitoso! Has obtenido: "${recompensaNombre}". Recompensa canjeada correctamente.`,
        });
        // Actualizar puntos
        updatePointsLocal(res.totalPoints);
        // Recargar historial
        cargarHistorial();

        // Generar ticket de entrada / cupón con código QR único
        const codigoTicket = `CNJ-${Math.floor(100000 + Math.random() * 900000)}-${costo}`;
        const dataUrl = await QRCode.toDataURL(codigoTicket, {
          width: 400,
          margin: 3,
          color: {
            dark: "#0f172a", // slate-900 para óptimo escaneo
            light: "#ffffff",
          },
        });

        setTicketCanje({
          recompensaNombre,
          costo,
          codigoTicket,
          fecha: new Date().toISOString(),
          dataUrl,
        });

        // Lanzar pica pica de celebración (Confetti)
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        
        // Ráfagas laterales de confeti secundarias
        setTimeout(() => {
          confetti({
            particleCount: 70,
            angle: 60,
            spread: 60,
            origin: { x: 0, y: 0.8 }
          });
        }, 200);
        
        setTimeout(() => {
          confetti({
            particleCount: 70,
            angle: 120,
            spread: 60,
            origin: { x: 1, y: 0.8 }
          });
        }, 400);
      }
    } catch (err: any) {
      console.error("Error al canjear:", err);
      setNotification({
        type: "error",
        message: err.response?.data?.message || "Ocurrió un error al procesar tu canje.",
      });
    }

    // Autoocultar notificación
    setTimeout(() => {
      setNotification(null);
    }, 6000);
  };

  const formatearFecha = (fechaStr: string) => {
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-16">
      {/* Barra de navegación */}
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 shadow-sm">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-slate-900 leading-none">EcoRecicla</h1>
              <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider">MVP de Puntos</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-xs text-gray-500 font-medium">Conectado como</p>
              <p className="text-sm font-semibold text-slate-800">{user?.nombre}</p>
            </div>
            
            <Link
              to="/"
              className="flex items-center gap-1.5 rounded-xl border border-gray-100 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-gray-600 hover:text-slate-800 transition duration-150 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-gray-500" />
              <span className="hidden sm:inline">Volver al Portal</span>
              <span className="sm:hidden">Volver</span>
            </Link>

            <button
              onClick={logout}
              className="flex items-center gap-1.5 rounded-xl border border-gray-100 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-gray-600 hover:bg-red-50 hover:border-red-100 hover:text-red-600 transition duration-150 cursor-pointer"
              id="logout-btn"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
        {/* Banner de Notificación */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex items-start gap-3 rounded-2xl p-4 border shadow-sm ${
                notification.type === "success"
                  ? "bg-emerald-50 border-emerald-100 text-emerald-800"
                  : "bg-red-50 border-red-100 text-red-800"
              }`}
            >
              {notification.type === "success" ? (
                <CheckCircle className="h-5 w-5 shrink-0 text-emerald-500" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
              )}
              <div className="flex-1">
                <p className="text-sm font-semibold">
                  {notification.type === "success" ? "Operación Exitosa" : "Error de Validación"}
                </p>
                <p className="text-xs mt-0.5 font-medium">{notification.message}</p>
              </div>
              <button
                onClick={() => setNotification(null)}
                className="text-gray-400 hover:text-gray-600 font-bold text-xs p-1"
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bloque Principal de Bienvenida y Puntos */}
        <div className="grid gap-6 md:grid-cols-3">
          {/* Tarjeta de Bienvenida */}
          <div className="md:col-span-2 rounded-3xl bg-gradient-to-br from-emerald-800 to-green-950 p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/10 relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700/50 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                CAMPAÑA ACTIVA DE RECICLAJE
              </span>
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  ¡Hola, {user?.nombre}! 👋
                </h2>
                <p className="font-sans text-sm text-emerald-100 max-w-md">
                  Escanea el código QR disponible en nuestros tachos inteligentes ecológicos para ganar puntos de inmediato. ¡Cada botella cuenta!
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => setIsScannerOpen(true)}
                  className="flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-sans text-sm font-bold text-emerald-900 hover:bg-emerald-50 shadow-md active:scale-[0.98] transition duration-150 cursor-pointer"
                  id="scan-qr-btn"
                >
                  <QrCode className="h-5 w-5 text-emerald-700" />
                  Escanear código QR
                </button>
              </div>
            </div>

            {/* Círculos decorativos abstractos de fondo */}
            <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-48 h-48 bg-emerald-700/20 rounded-full blur-2xl" />
            <div className="absolute left-1/2 top-0 -translate-y-12 w-32 h-32 bg-green-500/10 rounded-full blur-xl" />
          </div>

          {/* Tarjeta de Puntos */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-gray-500">
                <span className="font-sans text-xs font-bold uppercase tracking-wider">Mis Puntos Acumulados</span>
                <Award className="h-5 w-5 text-amber-500" />
              </div>
              <div className="flex items-baseline gap-1.5 pt-2">
                <span className="font-display text-5xl font-black text-slate-900 tracking-tight">
                  {user?.puntos}
                </span>
                <span className="font-sans text-xs font-semibold text-emerald-600">PTS</span>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 mt-6">
              <p className="font-sans text-xs text-gray-400">
                Próxima recompensa canjeable a partir de los <span className="font-bold text-slate-700">10 puntos</span>.
              </p>
              <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min((user?.puntos || 0) * 10, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>



        {/* Sección de Recompensas */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-emerald-600" />
              <h3 className="font-display font-bold text-lg text-slate-900">Catálogo de Recompensas</h3>
            </div>
            <span className="font-sans text-xs font-semibold text-gray-400">Canjea tus puntos</span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {recompensas.map((recompensa) => {
              const puedeCanjear = (user?.puntos || 0) >= recompensa.costo;
              return (
                <div
                  key={recompensa.id}
                  className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition duration-200"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-slate-50 border border-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                        {recompensa.categoria}
                      </span>
                      <div className="flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                        <span>{recompensa.costo}</span>
                        <span className="text-[10px] font-semibold">PTS</span>
                      </div>
                    </div>

                    <h4 className="font-display font-bold text-sm text-slate-800">
                      {recompensa.nombre}
                    </h4>
                    <p className="font-sans text-xs text-gray-500 leading-relaxed">
                      {recompensa.descripcion}
                    </p>
                  </div>

                  <div className="border-t border-slate-50 pt-4 mt-4 flex items-center justify-between">
                    <span className="text-[11px] text-gray-400">
                      {puedeCanjear ? "✓ Puntos suficientes" : `Faltan ${recompensa.costo - (user?.puntos || 0)} pts`}
                    </span>
                    <button
                      onClick={() => handleCanjear(recompensa.nombre, recompensa.costo)}
                      disabled={!puedeCanjear}
                      className={`flex items-center gap-1 rounded-xl px-4 py-2 font-sans text-xs font-semibold shadow-sm transition duration-150 ${
                        puedeCanjear
                          ? "bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer active:scale-[0.98]"
                          : "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                      }`}
                    >
                      Canjear
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Sección de Historial */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
            <History className="h-5 w-5 text-emerald-600" />
            <h3 className="font-display font-bold text-lg text-slate-900">Historial de Actividades</h3>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Escaneos */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
              <h4 className="font-display font-bold text-xs text-gray-400 uppercase tracking-wider">
                Reciclajes Registrados (Escaneos QR)
              </h4>

              {loadingHistory ? (
                <div className="flex items-center justify-center py-8 text-gray-400 text-xs">
                  Cargando reciclajes...
                </div>
              ) : historial.length === 0 ? (
                <p className="text-center py-8 font-sans text-xs text-gray-400">
                  Aún no has registrado ningún reciclaje. ¡Usa el botón de escanear!
                </p>
              ) : (
                <div className="divide-y divide-gray-50 max-h-[260px] overflow-y-auto pr-1">
                  {historial.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
                          <QrCode className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-sans text-xs font-bold text-slate-800">
                            Código: {item.codigo_qr}
                          </p>
                          <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-0.5">
                            <Clock className="h-3 w-3" />
                            <span>{formatearFecha(item.fecha)}</span>
                          </div>
                        </div>
                      </div>
                      <span className="font-sans text-xs font-black text-emerald-600 bg-emerald-50/50 border border-emerald-100 rounded-lg px-2 py-1">
                        +{item.puntos} PTS
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Canjes */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
              <h4 className="font-display font-bold text-xs text-gray-400 uppercase tracking-wider">
                Recompensas Canjeadas
              </h4>

              {loadingHistory ? (
                <div className="flex items-center justify-center py-8 text-gray-400 text-xs">
                  Cargando canjes...
                </div>
              ) : canjes.length === 0 ? (
                <p className="text-center py-8 font-sans text-xs text-gray-400">
                  No has canjeado ninguna recompensa todavía. ¡Sigue reciclando!
                </p>
              ) : (
                <div className="divide-y divide-gray-50 max-h-[260px] overflow-y-auto pr-1">
                  {canjes.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
                          <Gift className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-sans text-xs font-bold text-slate-800">
                            {item.recompensa_nombre}
                          </p>
                          <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-0.5">
                            <Clock className="h-3 w-3" />
                            <span>{formatearFecha(item.fecha)}</span>
                          </div>
                        </div>
                      </div>
                      <span className="font-sans text-xs font-black text-red-600 bg-red-50/50 border border-red-100 rounded-lg px-2 py-1">
                        -{item.puntos_restados} PTS
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* MODAL SCANNER */}
      <AnimatePresence>
        {isScannerOpen && (
          <QrScannerComponent
            onScanSuccess={handleScanSuccess}
            onClose={() => setIsScannerOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* MODAL TICKET DE RECOMPENSA CANJEADA */}
      <AnimatePresence>
        {ticketCanje && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-md my-8 flex flex-col items-center"
            >
              {/* Animación superior / Corona de estrellas */}
              <div className="mb-4 text-center space-y-2">
                <motion.div
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.15, type: "spring" }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-500 text-slate-950 shadow-xl shadow-amber-500/20"
                >
                  <Award className="h-9 w-9 animate-pulse" />
                </motion.div>
                <div className="space-y-1">
                  <h3 className="font-display text-2xl font-black text-white tracking-tight flex items-center justify-center gap-2">
                    <Sparkles className="h-5 w-5 text-amber-400 animate-bounce" />
                    ¡Canje Exitoso!
                  </h3>
                  <p className="font-sans text-xs text-slate-400">
                    Tu ticket de entrada digital ha sido generado de manera segura.
                  </p>
                </div>
              </div>

              {/* Tarjeta con Estilo de Ticket Físico */}
              <div className="w-full bg-white rounded-[2rem] shadow-2xl shadow-emerald-950/40 border border-gray-100 overflow-hidden text-slate-800">
                {/* Cabecera del Ticket */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white text-center relative space-y-1.5">
                  <div className="flex justify-center items-center gap-1.5">
                    <Leaf className="h-5 w-5" />
                    <span className="font-display font-black tracking-widest text-xs uppercase">ECO-CUPÓN OFICIAL</span>
                  </div>
                  <h4 className="font-display font-black text-xl leading-tight">
                    {ticketCanje.recompensaNombre}
                  </h4>
                  <span className="inline-block font-sans text-[10px] font-black bg-white/20 border border-white/10 rounded-full px-3 py-1 uppercase tracking-wider">
                    RECOMPENSA VALIDADAL
                  </span>
                </div>

                {/* Detalles del Ticket */}
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-xs">
                    <div>
                      <span className="text-gray-400 font-bold block uppercase tracking-wider text-[10px]">Beneficiario</span>
                      <span className="font-sans font-bold text-slate-800 text-sm truncate block" title={user?.nombre || "Usuario"}>
                        {user?.nombre || "Usuario"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block uppercase tracking-wider text-[10px]">Costo de Canje</span>
                      <span className="font-sans font-black text-red-600 text-sm block">
                        -{ticketCanje.costo} PUNTOS
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block uppercase tracking-wider text-[10px]">Fecha de Canje</span>
                      <span className="font-sans font-medium text-slate-600 block">
                        {formatearFecha(ticketCanje.fecha)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-bold block uppercase tracking-wider text-[10px]">Tipo de Ticket</span>
                      <span className="font-sans font-bold text-emerald-600 block flex items-center gap-1">
                        <Ticket className="h-3 w-3" /> Entrada Digital
                      </span>
                    </div>
                  </div>
                </div>

                {/* Perforación / Línea Divisoria del Ticket */}
                <div className="relative h-6 bg-slate-50 flex items-center">
                  {/* Punchouts circulares laterales */}
                  <div className="absolute -left-3 h-6 w-6 rounded-full bg-slate-950/85 border-r border-gray-100" />
                  <div className="absolute -right-3 h-6 w-6 rounded-full bg-slate-950/85 border-l border-gray-100" />
                  {/* Línea punteada de corte */}
                  <div className="w-full border-t-2 border-dashed border-gray-200 mx-5" />
                </div>

                {/* Sección de Escaneo del Ticket */}
                <div className="p-6 bg-slate-50 text-center flex flex-col items-center space-y-4">
                  <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center w-48 h-48">
                    <img
                      src={ticketCanje.dataUrl}
                      alt={`Ticket QR ${ticketCanje.codigoTicket}`}
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block">Código de Validación</span>
                    <span className="font-mono text-sm bg-slate-200/80 border border-slate-300 text-slate-800 font-black px-4 py-1.5 rounded-xl tracking-wider">
                      {ticketCanje.codigoTicket}
                    </span>
                  </div>

                  <p className="font-sans text-[10px] text-slate-400 max-w-xs leading-relaxed">
                    Presenta este código QR en la entrada del establecimiento o el punto de acopio para canjear de forma física tu recompensa.
                  </p>
                </div>
              </div>

              {/* Controles de Acción */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full">
                <button
                  onClick={() => {
                    // Acción de simular descarga
                    const link = document.createElement("a");
                    link.download = `ticket-${ticketCanje.codigoTicket}.png`;
                    link.href = ticketCanje.dataUrl;
                    link.click();
                  }}
                  className="flex-1 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-850 font-sans text-xs font-bold text-white border border-slate-800 transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  Guardar en Dispositivo
                </button>
                <button
                  onClick={() => setTicketCanje(null)}
                  className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 font-sans text-xs font-black text-white transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <CheckCircle className="h-4 w-4" />
                  Entendido
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
