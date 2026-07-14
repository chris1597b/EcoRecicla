import React, { useEffect, useState, useRef } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { Camera, AlertCircle, RefreshCw, Keyboard, X, Sparkles } from "lucide-react";

interface QrScannerComponentProps {
  onScanSuccess: (decodedText: string) => void;
  onClose: () => void;
  ultimoQrGenerado?: string;
}

export const QrScannerComponent: React.FC<QrScannerComponentProps> = ({
  onScanSuccess,
  onClose,
  ultimoQrGenerado,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [manualCode, setManualCode] = useState<string>("");
  const [showManualInput, setShowManualInput] = useState<boolean>(false);
  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const initializingRef = useRef<boolean>(false);
  const scannerId = "qr-reader-element";

  useEffect(() => {
    // Inyectar estilo para asegurar que el video se adapte perfectamente
    const styleId = "html5-qrcode-video-style";
    let styleEl = document.getElementById(styleId) as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.innerHTML = `
        #${scannerId} video {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          border-radius: 0.75rem !important;
        }
      `;
      document.head.appendChild(styleEl);
    }

    let isMounted = true;

    // Inicializar el lector de QR
    const startScanner = async () => {
      if (initializingRef.current) return;
      initializingRef.current = true;

      try {
        setError(null);
        
        // Si ya hay una instancia existente, nos aseguramos de detenerla
        if (html5QrcodeRef.current) {
          try {
            await html5QrcodeRef.current.stop();
          } catch {
            // Ignorar error al detener previa instancia
          }
          html5QrcodeRef.current = null;
        }

        // Crear nueva instancia configurando formatos para optimizar velocidad (solo QR CODE)
        const html5Qrcode = new Html5Qrcode(scannerId, {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false
        });
        html5QrcodeRef.current = html5Qrcode;

        // Intentar encender la cámara trasera por defecto
        await html5Qrcode.start(
          { facingMode: "environment" },
          {
            fps: 15, // Mayor tasa de FPS para escaneo instantáneo
            qrbox: { width: 220, height: 220 }, // Cuadro de escaneo fijo de tamaño perfecto
            aspectRatio: 1.0, // Forzar relación de aspecto 1:1 para evitar deformaciones
          },
          (decodedText) => {
            if (isMounted) {
              // Detener la cámara y procesar éxito
              stopScanner().then(() => {
                onScanSuccess(decodedText);
              });
            }
          },
          () => {
            // Ignorar errores de frame silenciosamente
          }
        );

        if (isMounted) {
          setIsCameraActive(true);
        }
      } catch (err: any) {
        console.error("Error al iniciar cámara:", err);
        if (isMounted) {
          setError(
            "No se pudo acceder a la cámara trasera. Asegúrate de dar los permisos correspondientes de cámara o utiliza el método de entrada manual."
          );
          setIsCameraActive(false);
          setShowManualInput(true); // Activar entrada manual como respaldo
        }
      } finally {
        initializingRef.current = false;
      }
    };

    // Dar una pequeña fracción de segundo para que el elemento del DOM esté listo y montado
    const timer = setTimeout(() => {
      startScanner();
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      stopScanner();
    };
  }, []);

  const stopScanner = async () => {
    if (html5QrcodeRef.current) {
      if (html5QrcodeRef.current.isScanning) {
        try {
          await html5QrcodeRef.current.stop();
        } catch (err) {
          console.error("Error al detener la cámara:", err);
        }
      }
      html5QrcodeRef.current = null;
    }
    setIsCameraActive(false);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      onScanSuccess(manualCode.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-emerald-50 px-5 py-4 text-emerald-950">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-emerald-600 animate-pulse" />
            <span className="font-display font-semibold text-lg">Escáner de Reciclaje</span>
          </div>
          <button
            onClick={() => stopScanner().then(onClose)}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
            id="close-scanner-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="p-6">
          {!showManualInput ? (
            <div className="space-y-4">
              {/* Lector QR */}
              <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-xl border border-gray-100 bg-gray-950">
                <div id={scannerId} className="h-full w-full"></div>
                {isCameraActive && (
                  <div className="absolute inset-0 pointer-events-none border-2 border-emerald-500 rounded-xl">
                    <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-emerald-500 animate-bounce" />
                  </div>
                )}
              </div>

              <p className="text-center font-sans text-xs text-gray-500">
                Apunta tu cámara hacia el código QR de reciclaje.
              </p>

              {error && (
                <div className="flex gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Botón de Escaneo Rápido Inteligente */}
              <button
                type="button"
                onClick={() => {
                  const codigoAEscanear = ultimoQrGenerado || "RECICLAJE-001";
                  stopScanner().then(() => {
                    onScanSuccess(codigoAEscanear);
                  });
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-sans text-sm font-bold shadow-md hover:shadow-lg hover:shadow-emerald-600/10 active:scale-[0.98] transition cursor-pointer"
                id="simular-escaneo-rapido-btn"
              >
                <Sparkles className="h-4 w-4 text-white" />
                {ultimoQrGenerado ? `Escanear QR Generado: ${ultimoQrGenerado}` : "Escanear QR de Demostración"}
              </button>

              <button
                type="button"
                onClick={() => {
                  stopScanner().then(() => {
                    setShowManualInput(true);
                  });
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 py-3 font-sans text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition cursor-pointer"
                id="ingresar-codigo-manual-btn"
              >
                <Keyboard className="h-4 w-4" />
                Ingresar código manualmente
              </button>
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="rounded-xl bg-emerald-50/50 p-4 border border-emerald-100">
                <p className="font-sans text-sm text-emerald-800 mb-2 font-medium">
                  Modo Demostración / Entrada Manual
                </p>
                <p className="font-sans text-xs text-emerald-700">
                  Para probar el flujo del MVP, puedes usar el código de demostración:
                </p>
                <div className="mt-2 flex items-center justify-between rounded-lg bg-white px-3 py-1.5 border border-emerald-100 font-mono text-sm font-bold text-emerald-600">
                  <span>RECICLAJE-001</span>
                  <button
                    type="button"
                    onClick={() => setManualCode("RECICLAJE-001")}
                    className="text-xs text-emerald-600 hover:underline hover:text-emerald-700"
                  >
                    Usar este
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-sans text-xs font-semibold text-gray-600">
                  Código del Tacho / QR
                </label>
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Ej. RECICLAJE-001"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 font-sans text-sm placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                {isCameraActive === false && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowManualInput(false);
                      // Pequeña espera para renderizar el elemento div antes de re-iniciar
                      setTimeout(() => {
                        setIsCameraActive(true);
                        // Forzar refresco montando de nuevo
                        window.location.reload();
                      }, 50);
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 py-3 font-sans text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Reintentar Cámara
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-emerald-600 py-3 font-sans text-sm font-medium text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/10 active:scale-[0.98] transition"
                >
                  Enviar Código
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
