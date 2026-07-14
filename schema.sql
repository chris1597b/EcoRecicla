-- Script SQL para la Base de Datos MySQL - Plataforma de Reciclaje con Puntos QR

CREATE DATABASE IF NOT EXISTS reciclaje_db;
USE reciclaje_db;

-- Tabla de Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  puntos INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de Códigos QR
CREATE TABLE IF NOT EXISTS qr_codes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NOT NULL,
  puntos INT NOT NULL DEFAULT 0,
  activo TINYINT(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de Historial de Escaneo
CREATE TABLE IF NOT EXISTS historial (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  qr_id INT NOT NULL,
  puntos INT NOT NULL,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (qr_id) REFERENCES qr_codes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de Recompensas Canjeadas (Adicional para rastrear canjes)
CREATE TABLE IF NOT EXISTS recompensas_canjeadas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  recompensa_nombre VARCHAR(150) NOT NULL,
  puntos_restados INT NOT NULL,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insertar registro inicial del QR estático para demostración
INSERT INTO qr_codes (codigo, descripcion, puntos, activo) 
VALUES ('RECICLAJE-001', 'QR de demostración para reciclaje de botellas de plástico', 2, 1)
ON DUPLICATE KEY UPDATE descripcion=VALUES(descripcion), puntos=VALUES(puntos), activo=VALUES(activo);
