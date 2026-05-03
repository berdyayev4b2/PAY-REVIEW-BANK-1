import { Router } from "express";
import { broadcast } from "../ws/index";

const router = Router();

/**
 * POST /api/transactions/notify
 * Broadcast a transaction status change notification to all WS clients.
 */
router.post("/notify", (req, res) => {
  const { txId, status, counterparty, amount } = req.body as {
    txId: string;
    status: "pending" | "processing" | "sent";
    counterparty: string;
    amount: number;
  };

  if (!txId || !status || !counterparty) {
    res.status(400).json({ error: "txId, status, and counterparty are required" });
    return;
  }

  const ts = new Date().toISOString();

  broadcast({ type: "tx_status", txId, status, counterparty, amount: Number(amount ?? 0), ts });

  const labels: Record<string, string> = {
    pending: "Transaction Pending",
    processing: "Payment Processing",
    sent: "Payment Sent",
  };
  const bodies: Record<string, string> = {
    pending: `Your payment to ${counterparty} is pending. Pay the processing fee to continue.`,
    processing: `Payment to ${counterparty} is now being processed by the banking network.`,
    sent: `Payment to ${counterparty} has been sent successfully!`,
  };

  broadcast({
    type: "system",
    title: labels[status] ?? "Transaction Update",
    body: bodies[status] ?? `Transaction status: ${status}`,
    ts,
  });

  res.json({ ok: true, ts });
});

/**
 * POST /api/transactions/fee-paid
 * Called when a fee is paid. Schedules processing → sent transition.
 */
router.post("/fee-paid", (req, res) => {
  const { txId, counterparty, amount } = req.body as {
    txId: string;
    counterparty: string;
    amount: number;
  };

  if (!txId || !counterparty) {
    res.status(400).json({ error: "txId and counterparty are required" });
    return;
  }

  const ts = new Date().toISOString();

  broadcast({
    type: "tx_status",
    txId,
    status: "processing",
    counterparty,
    amount: Number(amount ?? 0),
    ts,
  });
  broadcast({
    type: "system",
    title: "Payment Processing",
    body: `Your payment to ${counterparty} is being processed by the banking network.`,
    ts,
  });

  // Transition to "sent" after 5 seconds
  setTimeout(() => {
    const sentTs = new Date().toISOString();
    broadcast({
      type: "tx_status",
      txId,
      status: "sent",
      counterparty,
      amount: Number(amount ?? 0),
      ts: sentTs,
    });
    broadcast({
      type: "system",
      title: "Payment Sent!",
      body: `Your payment to ${counterparty} has been sent successfully.`,
      ts: sentTs,
    });
  }, 5000);

  res.json({ ok: true, ts });
});

export default router;
