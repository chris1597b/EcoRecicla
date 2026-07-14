import fs from "fs";
import path from "path";

// Definición de Interfaces que reflejan el esquema de la base de datos
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  password?: string; // Encriptada
  puntos: number;
  created_at: string;
}

export interface QrCode {
  id: number;
  codigo: string;
  descripcion: string;
  puntos: number;
  activo: number; // 1 o 0
}

export interface Historial {
  id: number;
  usuario_id: number;
  qr_id: number;
  codigo_qr: string; // Para mostrar fácilmente el código escaneado
  puntos: number;
  fecha: string;
}

export interface RecompensaCanjeada {
  id: number;
  usuario_id: number;
  recompensa_nombre: string;
  puntos_restados: number;
  fecha: string;
}

export interface DatabaseSchema {
  usuarios: Usuario[];
  qr_codes: QrCode[];
  historial: Historial[];
  recompensas_canjeadas: RecompensaCanjeada[];
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "db.json");

// Inicializar la base de datos local JSON si no existe
export function initDb() {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      const initialData: DatabaseSchema = {
        usuarios: [],
        qr_codes: [
          {
            id: 1,
            codigo: "RECICLAJE-001",
            descripcion: "QR de demostración para reciclaje de botellas",
            puntos: 2,
            activo: 1,
          },
        ],
        historial: [],
        recompensas_canjeadas: [],
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
      console.log("Database JSON inicializada correctamente.");
    }
  } catch (error) {
    console.warn("Advertencia: No se pudo escribir db.json (común en entornos serverless):", error);
  }
}

// Leer la base de datos
export function readDb(): DatabaseSchema {
  try {
    initDb();
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error al leer db.json:", error);
  }
  return { usuarios: [], qr_codes: [], historial: [], recompensas_canjeadas: [] };
}

// Guardar en la base de datos
export function writeDb(data: DatabaseSchema) {
  try {
    initDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error al escribir en db.json:", error);
  }
}
