import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { initDb } from "./server/config/db.js";
import apiRouter from "./server/routes/api.js";

dotenv.config();

// Inicializar la base de datos local
initDb();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middlewares para procesar datos
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Middleware básico de logs
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });

  // Rutas de la API REST
  app.use("/api", apiRouter);

  // Endpoint de verificación de estado
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Servidor de Reciclaje funcionando correctamente." });
  });

  // Configuración de Vite como middleware en desarrollo / Servidor estático en producción
  if (process.env.NODE_ENV !== "production") {
    console.log("Iniciando en modo DESARROLLO (Vite Middleware)");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Iniciando en modo PRODUCCIÓN (Servidor Estático)");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor de Reciclaje corriendo en http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error al iniciar el servidor:", err);
});
