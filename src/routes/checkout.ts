import { Router, Request, Response } from "express";
import { CheckoutService } from "../services/checkoutService";

const router = Router();
const checkoutService = new CheckoutService();

/**
 * POST /checkout - procesa una compra completa.
 * Body: { documentNumber, amount, cardToken, couponCode? }
 */
router.post("/checkout", async (req: Request, res: Response) => {
  const result = await checkoutService.checkout(req.body);
  return res.json(result);
});

export default router;
