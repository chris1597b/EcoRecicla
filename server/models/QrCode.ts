import { readDb, writeDb, QrCode } from "../config/db.js";

export class QrCodeModel {
  static getAll(): QrCode[] {
    const db = readDb();
    return db.qr_codes;
  }

  static findByCodigo(codigo: string): QrCode | null {
    const db = readDb();
    const qr = db.qr_codes.find((q) => q.codigo.toUpperCase() === codigo.toUpperCase());
    return qr || null;
  }

  static create(codigo: string, descripcion: string, puntos: number): QrCode {
    const db = readDb();
    const id = db.qr_codes.length > 0 ? Math.max(...db.qr_codes.map((q) => q.id)) + 1 : 1;
    const nuevoQr: QrCode = {
      id,
      codigo: codigo.toUpperCase(),
      descripcion,
      puntos,
      activo: 1,
    };
    db.qr_codes.push(nuevoQr);
    writeDb(db);
    return nuevoQr;
  }

  static deactivate(codigo: string): boolean {
    const db = readDb();
    const index = db.qr_codes.findIndex((q) => q.codigo.toUpperCase() === codigo.toUpperCase());
    if (index === -1) return false;
    db.qr_codes[index].activo = 0;
    writeDb(db);
    return true;
  }
}
