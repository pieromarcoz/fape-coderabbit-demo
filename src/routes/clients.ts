import { Router, Request, Response } from "express";
import { ClientService } from "../services/clientService";

const router = Router();
const clientService = new ClientService();

/**
 * GET /clients/:document - obtiene un cliente por documento.
 */
router.get("/clients/:document", async (req: Request, res: Response) => {
  const { document } = req.params;

  if (!document || document.length < 8) {
    return res.status(400).json({ error: "invalid document number" });
  }

  const client = await clientService.findByDocument(document);
  if (!client) {
    return res.status(404).json({ error: "client not found" });
  }

  return res.json(client);
});

/**
 * GET /clients/search?name=... - busca clientes por nombre.
 */
router.get("/clients-search", async (req: Request, res: Response) => {
  const name = req.query.name as string;
  const results = await clientService.searchByName(name);
  return res.json(results);
});

export default router;
