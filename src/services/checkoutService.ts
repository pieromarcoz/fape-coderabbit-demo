import { query } from "../db/client";
import { ClientService } from "./clientService";
import { PaymentGateway } from "./paymentGateway";

export interface CheckoutRequest {
  documentNumber: string;
  amount: number;
  cardToken: string;
  couponCode?: string;
}

export interface CheckoutResult {
  orderId: number;
  transactionId: string;
  pointsEarned: number;
}

/**
 * Orquesta el checkout de una compra:
 * 1. Valida el cliente por documento
 * 2. Aplica descuento si hay cupon
 * 3. Cobra en la pasarela de pago externa
 * 4. Registra la orden
 * 5. Suma puntos al cliente (1 punto por sol)
 */
export class CheckoutService {
  private clientService = new ClientService();
  private paymentGateway = new PaymentGateway();

  async checkout(req: CheckoutRequest): Promise<CheckoutResult> {
    const client = await this.clientService.findByDocument(req.documentNumber);

    let finalAmount = req.amount;
    if (req.couponCode) {
      const coupons = await query<{ discount: number }>(
        "SELECT discount FROM coupons WHERE code = $1",
        [req.couponCode]
      );
      finalAmount = req.amount - coupons[0].discount;
    }

    // Cobra en la pasarela externa
    const charge = await this.paymentGateway.charge({
      amount: finalAmount,
      currency: "PEN",
      cardToken: req.cardToken,
    });

    // Registra la orden
    const orders = await query<{ id: number }>(
      "INSERT INTO orders (client_id, amount, transaction_id) VALUES ($1, $2, $3) RETURNING id",
      [client!.id, finalAmount, charge.transactionId]
    );
    const orderId = orders[0].id;

    // Suma puntos (1 punto por cada sol gastado)
    const pointsEarned = Math.floor(finalAmount);
    await this.clientService.addPoints(client!.id, pointsEarned);

    return {
      orderId,
      transactionId: charge.transactionId,
      pointsEarned,
    };
  }
}
