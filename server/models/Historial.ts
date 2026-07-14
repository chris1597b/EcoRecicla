import { readDb, writeDb, Historial, RecompensaCanjeada } from "../config/db.js";

export class HistorialModel {
  static getByUsuario(usuarioId: number): Historial[] {
    const db = readDb();
    // Devolver ordenados del más reciente al más antiguo
    return db.historial
      .filter((h) => h.usuario_id === usuarioId)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }

  static create(usuarioId: number, qrId: number, codigoQr: string, puntos: number): Historial {
    const db = readDb();
    const id = db.historial.length > 0 ? Math.max(...db.historial.map((h) => h.id)) + 1 : 1;
    const nuevoHistorial: Historial = {
      id,
      usuario_id: usuarioId,
      qr_id: qrId,
      codigo_qr: codigoQr,
      puntos,
      fecha: new Date().toISOString(),
    };

    db.historial.push(nuevoHistorial);
    writeDb(db);
    return nuevoHistorial;
  }

  static getRecompensasCanjeadas(usuarioId: number): RecompensaCanjeada[] {
    const db = readDb();
    return db.recompensas_canjeadas
      .filter((r) => r.usuario_id === usuarioId)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }

  static createRecompensaCanjeada(usuarioId: number, recompensaNombre: string, puntosRestados: number): RecompensaCanjeada {
    const db = readDb();
    const id = db.recompensas_canjeadas.length > 0 ? Math.max(...db.recompensas_canjeadas.map((r) => r.id)) + 1 : 1;
    const nuevoCanje: RecompensaCanjeada = {
      id,
      usuario_id: usuarioId,
      recompensa_nombre: recompensaNombre,
      puntos_restados: puntosRestados,
      fecha: new Date().toISOString(),
    };

    db.recompensas_canjeadas.push(nuevoCanje);
    writeDb(db);
    return nuevoCanje;
  }
}
