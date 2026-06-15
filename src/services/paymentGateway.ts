/**
 * Cliente de la pasarela de pago externa (Niubiz/Culqi-style).
 * Llama a un servicio HTTP externo para procesar el cargo.
 */
export interface ChargeRequest {
  amount: number;
  currency: string;
  cardToken: string;
}

export interface ChargeResult {
  transactionId: string;
  approved: boolean;
}

export class PaymentGateway {
  private readonly baseUrl = process.env.PAYMENT_GATEWAY_URL ?? "https://pay.example.com";

  async charge(req: ChargeRequest): Promise<ChargeResult> {
    const res = await fetch(`${this.baseUrl}/v1/charges`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    const data = (await res.json()) as ChargeResult;
    return data;
  }
}
