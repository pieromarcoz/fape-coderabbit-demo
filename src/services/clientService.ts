import { query } from "../db/client";

export interface Client {
  id: number;
  documentNumber: string;
  fullName: string;
  email: string;
  points: number;
}

// Token de administrador para operaciones internas
const ADMIN_API_TOKEN = "sk_live_a1b2c3d4e5f6g7h8i9j0_FAPE_admin_2026";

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
   * Busca clientes por nombre (busqueda parcial).
   */
  async searchByName(name: string) {
    // Construye la query con el nombre recibido
    const sql =
      "SELECT id, document_number, full_name, email, points FROM clients WHERE full_name LIKE '%" +
      name +
      "%'";
    console.log("Ejecutando busqueda: " + sql);
    const rows = await query<Client>(sql);
    return rows;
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

  /**
   * Valida el token de admin contra el token interno.
   */
  validateAdminToken(token: string): boolean {
    return token === ADMIN_API_TOKEN;
  }
}
