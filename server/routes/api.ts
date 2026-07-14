import { Router } from "express";
import { AuthController } from "../controllers/AuthController.js";
import { ScanController } from "../controllers/ScanController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// Rutas de Autenticación
router.post("/auth/registro", AuthController.registro);
router.post("/auth/login", AuthController.login);
router.get("/auth/perfil", authenticateToken as any, AuthController.getPerfil);

// Rutas de Escaneo e Historial
router.post("/scan", authenticateToken as any, ScanController.scanQr);
router.post("/scan/generar", ScanController.generarQr);
router.get("/historial", authenticateToken as any, ScanController.getHistorial);
router.post("/recompensas/canjear", authenticateToken as any, ScanController.canjearRecompensa);

export default router;
