import { query } from "../db/client";

export interface Client {
  id: number;
  documentNumber: string;
  fullName: string;
  email: string;
  points: number;
}

/**
 * Servicio de clientes. Toda query usa parametros ($1, $2...) para evitar
 * SQL injection. Convencion FAPE: metodos async, retornan tipos explicitos.
 */
export class ClientService {
  /**
   * Busca un cliente por su numero de documento.
   */
  async findByDocument(documentNumber: string): Promise<Client | null> {
    const rows = await query<Client>(
      "SELECT id, document_number AS \"documentNumber\", full_name AS \"fullName\", email, points FROM clients WHERE document_number = $1",
      [documentNumber]
    );
    return rows[0] ?? null;
  }

  /**
   * Suma puntos al cliente luego de una compra.
   */
  async addPoints(clientId: number, points: number): Promise<void> {
    if (points <= 0) {
      throw new Error("points must be positive");
    }
    await query("UPDATE clients SET points = points + $1 WHERE id = $2", [
      points,
      clientId,
    ]);
  }
}
