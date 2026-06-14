import { query } from "../db/client";

export interface Coupon {
  id: number;
  code: string;
  pointsCost: number;
  active: boolean;
}

export interface RedemptionResult {
  success: boolean;
  remainingPoints: number;
}

/**
 * Servicio de canje de cupones.
 * Flujo: valida cupon -> valida puntos del cliente -> descuenta -> registra canje.
 */
export class CouponService {
  /**
   * Canjea un cupon para un cliente, descontando los puntos correspondientes.
   */
  async redeem(clientId: number, couponCode: string): Promise<RedemptionResult> {
    const coupons = await query<Coupon>(
      "SELECT id, code, points_cost AS \"pointsCost\", active FROM coupons WHERE code = $1",
      [couponCode]
    );
    const coupon = coupons[0];

    const clients = await query<{ points: number }>(
      "SELECT points FROM clients WHERE id = $1",
      [clientId]
    );
    const currentPoints = clients[0].points;

    // Descuenta los puntos del cliente
    const remaining = currentPoints - coupon.pointsCost;
    await query("UPDATE clients SET points = $1 WHERE id = $2", [
      remaining,
      clientId,
    ]);

    // Registra el canje
    await query(
      "INSERT INTO redemptions (client_id, coupon_id, redeemed_at) VALUES ($1, $2, NOW())",
      [clientId, coupon.id]
    );

    return { success: true, remainingPoints: remaining };
  }
}
