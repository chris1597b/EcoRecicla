import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "reciclaje_secret_token_key_mvp";

export class AuthController {
  static async registro(req: Request, res: Response): Promise<void> {
    try {
      const { nombre, correo, password } = req.body;

      // Validaciones básicas
      if (!nombre || !correo || !password) {
        res.status(400).json({ success: false, message: "Todos los campos son obligatorios." });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({ success: false, message: "La contraseña debe tener al menos 6 caracteres." });
        return;
      }

      // Verificar si el usuario ya existe
      const usuarioExistente = UserModel.findByEmail(correo);
      if (usuarioExistente) {
        res.status(400).json({ success: false, message: "El correo electrónico ya está registrado." });
        return;
      }

      // Encriptar contraseña
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Crear usuario
      const nuevoUsuario = UserModel.create(nombre, correo, hashedPassword);

      // Generar token JWT
      const token = jwt.sign(
        { id: nuevoUsuario.id, correo: nuevoUsuario.correo, nombre: nuevoUsuario.nombre },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.status(201).json({
        success: true,
        message: "Usuario registrado con éxito.",
        token,
        usuario: {
          id: nuevoUsuario.id,
          nombre: nuevoUsuario.nombre,
          correo: nuevoUsuario.correo,
          puntos: nuevoUsuario.puntos,
        },
      });
    } catch (error) {
      console.error("Error en registro:", error);
      res.status(500).json({ success: false, message: "Error interno del servidor al registrar." });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { correo, password } = req.body;

      if (!correo || !password) {
        res.status(400).json({ success: false, message: "El correo y contraseña son obligatorios." });
        return;
      }

      // Buscar usuario
      const usuario = UserModel.findByEmail(correo);
      if (!usuario) {
        res.status(400).json({ success: false, message: "Correo o contraseña incorrectos." });
        return;
      }

      // Verificar contraseña
      const passwordCorrecto = await bcrypt.compare(password, usuario.password || "");
      if (!passwordCorrecto) {
        res.status(400).json({ success: false, message: "Correo o contraseña incorrectos." });
        return;
      }

      // Generar token JWT
      const token = jwt.sign(
        { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.status(200).json({
        success: true,
        message: "Inicio de sesión exitoso.",
        token,
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          correo: usuario.correo,
          puntos: usuario.puntos,
        },
      });
    } catch (error) {
      console.error("Error en login:", error);
      res.status(500).json({ success: false, message: "Error interno del servidor al iniciar sesión." });
    }
  }

  static getPerfil(req: any, res: Response): void {
    try {
      const usuarioId = req.user?.id;
      if (!usuarioId) {
        res.status(401).json({ success: false, message: "No autorizado." });
        return;
      }

      const usuario = UserModel.findById(usuarioId);
      if (!usuario) {
        res.status(404).json({ success: false, message: "Usuario no encontrado." });
        return;
      }

      res.status(200).json({
        success: true,
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          correo: usuario.correo,
          puntos: usuario.puntos,
        },
      });
    } catch (error) {
      console.error("Error al obtener perfil:", error);
      res.status(500).json({ success: false, message: "Error interno del servidor." });
    }
  }
}
