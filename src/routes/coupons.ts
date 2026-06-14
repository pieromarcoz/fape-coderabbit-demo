import { Router, Request, Response } from "express";
import { CouponService } from "../services/couponService";

const router = Router();
const couponService = new CouponService();

/**
 * POST /coupons/redeem - canjea un cupon para un cliente.
 * Body: { clientId: number, couponCode: string }
 */
router.post("/coupons/redeem", async (req: Request, res: Response) => {
  const { clientId, couponCode } = req.body;

  const result = await couponService.redeem(clientId, couponCode);
  return res.json(result);
});

export default router;
