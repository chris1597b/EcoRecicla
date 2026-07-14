import { readDb, writeDb, Usuario } from "../config/db.js";

export class UserModel {
  static getAll(): Usuario[] {
    const db = readDb();
    return db.usuarios;
  }

  static findById(id: number): Usuario | null {
    const db = readDb();
    const user = db.usuarios.find((u) => u.id === id);
    return user || null;
  }

  static findByEmail(email: string): Usuario | null {
    const db = readDb();
    const user = db.usuarios.find((u) => u.correo.toLowerCase() === email.toLowerCase());
    return user || null;
  }

  static create(nombre: string, correo: string, passwordHash: string): Usuario {
    const db = readDb();
    const id = db.usuarios.length > 0 ? Math.max(...db.usuarios.map((u) => u.id)) + 1 : 1;
    const nuevoUsuario: Usuario = {
      id,
      nombre,
      correo: correo.toLowerCase(),
      password: passwordHash,
      puntos: 0,
      created_at: new Date().toISOString(),
    };

    db.usuarios.push(nuevoUsuario);
    writeDb(db);
    return nuevoUsuario;
  }

  static updatePoints(id: number, puntosModificacion: number): Usuario | null {
    const db = readDb();
    const index = db.usuarios.findIndex((u) => u.id === id);
    if (index === -1) return null;

    db.usuarios[index].puntos += puntosModificacion;
    writeDb(db);
    return db.usuarios[index];
  }
}
