import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "reciclaje_secret_token_key_mvp";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    correo: string;
    nombre: string;
  };
}

export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  if (!token) {
    res.status(401).json({ success: false, message: "Acceso denegado. No se proporcionó un token." });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; correo: string; nombre: string };
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ success: false, message: "Token inválido o expirado." });
    return;
  }
}
