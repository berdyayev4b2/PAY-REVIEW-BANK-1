import { Router } from "express";
import { broadcast, getClientCount } from "../ws/index";

const router = Router();

/**
 * POST /api/events/broadcast
 * Admin-only endpoint to push a notification event to all connected WS clients.
 * Used by the admin sandbox-credits panel.
 */
router.post("/broadcast", (req, res) => {
  const { type, amount, counterparty, network, title, body } = req.body as {
    type: string;
    amount?: number;
    counterparty?: string;
    network?: string;
    title?: string;
    body?: string;
  };

  const ts = new Date().toISOString();

  if (type === "credit" || type === "debit") {
    if (!amount || !counterparty) {
      res.status(400).json({ error: "amount and counterparty required" });
      return;
    }
    broadcast({
      type: type as "credit" | "debit",
      amount: Number(amount),
      counterparty: String(counterparty),
      network: String(network ?? "Internal"),
      mode: "sandbox",
      status: "simulated",
      ts,
    });
  } else if (type === "system") {
    if (!title || !body) {
      res.status(400).json({ error: "title and body required" });
      return;
    }
    broadcast({ type: "system", title: String(title), body: String(body), ts });
  } else {
    res.status(400).json({ error: "Invalid event type. Use: credit | debit | system" });
    return;
  }

  res.json({ ok: true, clientCount: getClientCount(), ts });
});

/**
 * GET /api/events/status
 * Returns how many WS clients are currently connected.
 */
router.get("/status", (_req, res) => {
  res.json({ clientCount: getClientCount(), ts: new Date().toISOString() });
});

export default router;
