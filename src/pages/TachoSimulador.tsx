import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Leaf, QrCode, ArrowLeft, RefreshCw, Sparkles, CheckCircle, Maximize2, X } from "lucide-react";
import { motion } from "motion/react";
import { scanService } from "../services/api.js";
import QRCode from "qrcode";

export const TachoSimulador: React.FC = () => {
  const navigate = useNavigate();
  const [generatedQr, setGeneratedQr] = useState<{ codigo: string; puntos: number; dataUrl: string } | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const handleGenerarQr = async () => {
    setIsGenerating(true);
    setCopied(false);
    try {
      const res = await scanService.generarCodigoQr();
      if (res.success) {
        // Generamos el QR code como una imagen en alta definición para óptimo escaneo con celular
        const dataUrl = await QRCode.toDataURL(res.qrCode.codigo, {
          width: 500,
          margin: 3,
          color: {
            dark: "#000000", // Negro puro para máximo contraste
            light: "#ffffff", // Blanco puro
          },
        });
        setGeneratedQr({
          codigo: res.qrCode.codigo,
          puntos: res.qrCode.puntos,
          dataUrl,
        });
      }
    } catch (err: any) {
      console.error("Error al generar QR en simulador:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const copiarAlPortapapeles = () => {
    if (generatedQr) {
      navigator.clipboard.writeText(generatedQr.codigo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-900 text-white font-sans">
      {/* Navbar de Simulador */}
      <header className="border-b border-slate-800 bg-slate-950 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-750 px-4 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al Portal
          </button>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono">
              MODO DISPOSITIVO ACTIVO
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl grid gap-8 md:grid-cols-12 items-center">
          
          {/* Col 1: El Tacho Físico Inteligente Mock-Up */}
          <div className="md:col-span-7 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-md rounded-[2.5rem] bg-gradient-to-b from-emerald-800 to-green-950 p-6 shadow-2xl border-4 border-slate-700 relative overflow-hidden"
            >
              {/* Pantalla Digital del Tacho */}
              <div className="rounded-2xl bg-black border-2 border-emerald-600/30 p-5 space-y-4 shadow-inner relative">
                
                {/* Cabecera de la Pantalla */}
                <div className="flex items-center justify-between border-b border-emerald-950/50 pb-2">
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <Leaf className="h-4 w-4 text-emerald-400" />
                    <span className="text-[10px] font-bold tracking-widest font-mono">TACHO-INTELECT-01</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-500">ESTADO: LISTO</span>
                </div>

                {/* Contenido Dinámico de la Pantalla */}
                {!generatedQr ? (
                  <div className="py-12 text-center space-y-4">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-950/50 border border-emerald-500/20 text-emerald-400">
                      <QrCode className="h-8 w-8 animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-emerald-200">¿Listo para reciclar?</p>
                      <p className="text-[11px] text-slate-400 font-mono">Presiona el botón de abajo para imprimir tu ticket QR</p>
                    </div>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center space-y-4 py-4"
                  >
                    {/* El Código QR Real de Alta Definición - Interactivo para maximizar */}
                    <div 
                      onClick={() => setIsFullscreen(true)}
                      className="group relative bg-white p-4 rounded-xl border border-emerald-400 shadow-lg flex items-center justify-center w-56 h-56 cursor-pointer overflow-hidden transition-transform duration-200 active:scale-95"
                      title="Haz clic para agrandar"
                    >
                      <img
                        src={generatedQr.dataUrl}
                        alt={`QR ${generatedQr.codigo}`}
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all duration-250 text-white gap-1 p-2 text-center">
                        <Maximize2 className="h-6 w-6 text-emerald-400 animate-bounce" />
                        <span className="text-[10px] font-bold tracking-wider font-sans uppercase">Ver Pantalla Completa</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsFullscreen(true)}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-950/60 border border-emerald-800 hover:bg-emerald-900 px-4 py-1.5 font-sans text-xs font-bold text-emerald-400 hover:text-emerald-300 transition cursor-pointer active:scale-95 shadow-md shadow-emerald-950/20"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      Pantalla Completa
                    </button>

                    <div className="text-center space-y-1.5 pt-1">
                      <p className="text-xs text-slate-400 font-semibold font-mono">ESCANEA CON TU CELULAR</p>
                      <div className="flex items-center gap-2 justify-center">
                        <span className="font-mono text-xs bg-slate-900 border border-emerald-950 text-emerald-400 font-bold px-2.5 py-1 rounded-lg">
                          {generatedQr.codigo}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-1 rounded-lg border border-emerald-800">
                          +5 PTS
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Footer de la Pantalla */}
                <div className="bg-slate-950/80 rounded-lg p-2 text-center text-[10px] font-mono text-emerald-600/80">
                  Deposita plástico o vidrio para generar valor ecológico.
                </div>
              </div>

              {/* Botón de Acción Físico del Tacho */}
              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleGenerarQr}
                  disabled={isGenerating}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 font-sans text-sm font-black text-slate-950 tracking-wide uppercase shadow-lg hover:shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Procesando Ticket...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4.5 w-4.5" />
                      {generatedQr ? "Generar Otro Código QR" : "Imprimir Ticket QR"}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>

          {/* Col 2: Instrucciones / Pasos interactivos */}
          <div className="md:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-xs font-bold text-slate-300">
                Guía de Pruebas Móviles
              </span>
              <h2 className="font-display text-2xl font-black text-white tracking-tight leading-snug">
                ¿Cómo probar el flujo en tu celular?
              </h2>
              <p className="font-sans text-sm text-slate-400 leading-relaxed">
                El sistema de reciclaje inteligente está diseñado para simular de forma realista cómo interactúa un tacho físico con la aplicación de los ciudadanos.
              </p>
            </div>

            {/* Pasos */}
            <div className="space-y-4">
              <div className="flex gap-3.5 items-start">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono text-xs font-bold mt-0.5">
                  1
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200">Genera el código QR</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Haz clic en el botón verde del tacho para generar y desplegar un ticket QR dinámico de 5 puntos en esta pantalla.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono text-xs font-bold mt-0.5">
                  2
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200">Abre la app en tu celular</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Entra a la aplicación desde tu teléfono, inicia sesión, haz clic en <span className="font-bold text-emerald-400">"Escanear código QR"</span>.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono text-xs font-bold mt-0.5">
                  3
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200">Apunta la cámara</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Apunta la cámara de tu celular a la pantalla de tu computadora para escanear el código QR instantáneamente y acumular tus puntos.
                  </p>
                </div>
              </div>
            </div>

            {/* Opción alternativa si no tienes cámara disponible */}
            {generatedQr && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-3"
              >
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-300">¿No tienes cámara o prefieres ingresar el código manual?</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Copia el código de abajo e ingrésalo en la opción manual del escáner en tu sesión de EcoRecicla.
                  </p>
                </div>

                <div className="flex gap-2 items-center">
                  <span className="font-mono text-xs bg-slate-900 border border-slate-800 text-slate-300 font-bold px-3 py-2 rounded-xl flex-1 text-center">
                    {generatedQr.codigo}
                  </span>
                  <button
                    onClick={copiarAlPortapapeles}
                    className="flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 px-3 py-2 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <span>Copiar</span>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* Footer del Simulador */}
      <footer className="border-t border-slate-800 bg-slate-950 py-4 text-center text-[10px] text-slate-600 font-sans">
        Simulador de Hardware EcoRecicla &middot; Prototipo de Interoperabilidad de Tacho Inteligente IoT.
      </footer>

      {/* MODAL FULLSCREEN QR */}
      {isFullscreen && generatedQr && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-6 md:p-12">
          {/* Header con botón para cerrar */}
          <div className="absolute top-6 right-6 flex items-center gap-4">
            <button
              onClick={() => setIsFullscreen(false)}
              className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
              Cerrar Pantalla Completa
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl text-center space-y-8 flex flex-col items-center"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950 border border-emerald-800 px-3.5 py-1 text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono">
                <Sparkles className="h-3.5 w-3.5" /> ESCANEO EN ALTA DEFINICIÓN
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
                Apunta tu celular a la pantalla
              </h2>
              <p className="font-sans text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                Ajustamos el contraste y tamaño al máximo para que tu teléfono móvil detecte el código QR de manera instantánea, incluso desde lejos.
              </p>
            </div>

            {/* El QR gigante */}
            <div 
              onClick={() => setIsFullscreen(false)}
              className="bg-white p-8 md:p-12 rounded-[2rem] border-8 border-emerald-500 shadow-2xl shadow-emerald-500/10 flex items-center justify-center cursor-pointer max-w-full"
              style={{ width: "min(420px, 80vw)", height: "min(420px, 80vw)" }}
              title="Haz clic para salir"
            >
              <img
                src={generatedQr.dataUrl}
                alt={`QR ${generatedQr.codigo}`}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 justify-center">
                <span className="font-mono text-base bg-slate-900 border-2 border-slate-800 text-emerald-400 font-extrabold px-5 py-2 rounded-xl tracking-wider">
                  {generatedQr.codigo}
                </span>
                <span className="text-xs font-black text-emerald-400 bg-emerald-950/80 px-4 py-2 rounded-xl border border-emerald-800">
                  +5 PUNTOS
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono">
                Haz clic en el código QR o presiona cerrar para volver al simulador
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
