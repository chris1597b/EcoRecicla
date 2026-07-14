import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { QrCodeModel } from "../models/QrCode.js";
import { UserModel } from "../models/User.js";
import { HistorialModel } from "../models/Historial.js";

export class ScanController {
  static async scanQr(req: AuthRequest, res: Response): Promise<void> {
    try {
      const usuarioId = req.user?.id;
      const { codigo } = req.body;

      if (!usuarioId) {
        res.status(401).json({ success: false, message: "Usuario no autenticado." });
        return;
      }

      if (!codigo) {
        res.status(400).json({ success: false, message: "El código QR es obligatorio." });
        return;
      }

      // Buscar el código QR en la BD
      const qrCode = QrCodeModel.findByCodigo(codigo);
      if (!qrCode || qrCode.activo === 0) {
        res.status(400).json({ success: false, message: "Código QR inválido o ya reclamado." });
        return;
      }

      // Obtener el usuario
      const usuario = UserModel.findById(usuarioId);
      if (!usuario) {
        res.status(404).json({ success: false, message: "Usuario no encontrado." });
        return;
      }

      // Sumar los puntos al usuario
      const puntosGanados = qrCode.puntos;
      const usuarioActualizado = UserModel.updatePoints(usuarioId, puntosGanados);

      if (!usuarioActualizado) {
        res.status(500).json({ success: false, message: "No se pudo actualizar los puntos del usuario." });
        return;
      }

      // Guardar el registro en el historial
      HistorialModel.create(usuarioId, qrCode.id, qrCode.codigo, puntosGanados);

      // Desactivar el código QR si no es el de demostración estático
      if (qrCode.codigo.toUpperCase() !== "RECICLAJE-001") {
        QrCodeModel.deactivate(qrCode.codigo);
      }

      res.status(200).json({
        success: true,
        message: `Has ganado ${puntosGanados} puntos por reciclar.`,
        pointsEarned: puntosGanados,
        totalPoints: usuarioActualizado.puntos,
      });
    } catch (error) {
      console.error("Error en scanQr:", error);
      res.status(500).json({ success: false, message: "Error interno del servidor al procesar el código QR." });
    }
  }

  static async generarQr(req: Request, res: Response): Promise<void> {
    try {
      // Generar código aleatorio
      const randomSuffix = Math.floor(100000 + Math.random() * 900000);
      const codigo = `RECICLAJE-${randomSuffix}`;
      const puntos = 5; // Cada código generado da 5 puntos
      const descripcion = `QR dinámico de 5 puntos generado el ${new Date().toLocaleDateString()}`;

      const nuevoQr = QrCodeModel.create(codigo, descripcion, puntos);

      res.status(201).json({
        success: true,
        message: "Código QR generado y guardado exitosamente.",
        qrCode: {
          codigo: nuevoQr.codigo,
          puntos: nuevoQr.puntos,
          descripcion: nuevoQr.descripcion,
          activo: nuevoQr.activo
        }
      });
    } catch (error) {
      console.error("Error al generar QR:", error);
      res.status(500).json({ success: false, message: "Error al generar el código QR." });
    }
  }

  static getHistorial(req: AuthRequest, res: Response): void {
    try {
      const usuarioId = req.user?.id;
      if (!usuarioId) {
        res.status(401).json({ success: false, message: "Usuario no autenticado." });
        return;
      }

      const historial = HistorialModel.getByUsuario(usuarioId);
      const canjes = HistorialModel.getRecompensasCanjeadas(usuarioId);

      res.status(200).json({
        success: true,
        historial,
        canjes,
      });
    } catch (error) {
      console.error("Error en getHistorial:", error);
      res.status(500).json({ success: false, message: "Error interno del servidor al obtener historial." });
    }
  }

  static async canjearRecompensa(req: AuthRequest, res: Response): Promise<void> {
    try {
      const usuarioId = req.user?.id;
      const { recompensaNombre, costo } = req.body;

      if (!usuarioId) {
        res.status(401).json({ success: false, message: "Usuario no autenticado." });
        return;
      }

      if (!recompensaNombre || !costo || costo <= 0) {
        res.status(400).json({ success: false, message: "Datos de recompensa inválidos." });
        return;
      }

      // Obtener el usuario
      const usuario = UserModel.findById(usuarioId);
      if (!usuario) {
        res.status(404).json({ success: false, message: "Usuario no encontrado." });
        return;
      }

      // Verificar si tiene puntos suficientes
      if (usuario.puntos < costo) {
        res.status(400).json({ success: false, message: "Puntos insuficientes para canjear esta recompensa." });
        return;
      }

      // Restar los puntos (pasar valor negativo)
      const usuarioActualizado = UserModel.updatePoints(usuarioId, -costo);
      if (!usuarioActualizado) {
        res.status(500).json({ success: false, message: "Error al restar los puntos del canje." });
        return;
      }

      // Registrar el canje
      HistorialModel.createRecompensaCanjeada(usuarioId, recompensaNombre, costo);

      res.status(200).json({
        success: true,
        message: "Recompensa canjeada correctamente.",
        totalPoints: usuarioActualizado.puntos,
      });
    } catch (error) {
      console.error("Error en canjearRecompensa:", error);
      res.status(500).json({ success: false, message: "Error interno del servidor al procesar el canje." });
    }
  }
}
