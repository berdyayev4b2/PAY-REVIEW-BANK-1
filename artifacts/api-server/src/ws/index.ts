import { WebSocketServer, WebSocket } from "ws";
import type { IncomingMessage } from "http";
import type { Server } from "http";
import { logger } from "../lib/logger";

export type NotificationEvent =
  | { type: "credit"; amount: number; counterparty: string; network: string; mode: "sandbox"; status: "simulated"; ts: string }
  | { type: "debit"; amount: number; counterparty: string; network: string; mode: "sandbox"; status: "simulated"; ts: string }
  | { type: "system"; title: string; body: string; ts: string }
  | { type: "btc_price"; price: number; change24h: number; ts: string }
  | { type: "tx_status"; txId: string; status: "pending" | "processing" | "sent"; counterparty: string; amount: number; ts: string }
  | { type: "ping"; ts: string };

const clients = new Set<WebSocket>();

let wss: WebSocketServer | null = null;

export function attachWebSocketServer(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server, path: "/api/ws" });

  wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
    clients.add(ws);
    logger.info({ clientCount: clients.size, ip: req.socket.remoteAddress }, "WS client connected");

    send(ws, {
      type: "system",
      title: "Connected",
      body: "Real-time notifications active. Pay Review Secure Banking.",
      ts: new Date().toISOString(),
    });

    // Send latest BTC price on connect
    if (latestBtcPrice !== null) {
      send(ws, {
        type: "btc_price",
        price: latestBtcPrice,
        change24h: latestBtcChange,
        ts: new Date().toISOString(),
      });
    }

    ws.on("pong", () => {
      (ws as any).isAlive = true;
    });

    ws.on("close", () => {
      clients.delete(ws);
      logger.info({ clientCount: clients.size }, "WS client disconnected");
    });

    ws.on("error", (err) => {
      logger.warn({ err }, "WS client error");
      clients.delete(ws);
    });
  });

  const heartbeat = setInterval(() => {
    wss!.clients.forEach((ws) => {
      if ((ws as any).isAlive === false) {
        clients.delete(ws);
        return ws.terminate();
      }
      (ws as any).isAlive = false;
      ws.ping();
    });
  }, 25_000);

  wss.on("close", () => clearInterval(heartbeat));

  logger.info("WebSocket server attached at /api/ws");
  return wss;
}

function send(ws: WebSocket, event: NotificationEvent): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(event));
  }
}

export function broadcast(event: NotificationEvent): void {
  const payload = JSON.stringify(event);
  let sent = 0;
  clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
      sent++;
    }
  });
  logger.info({ type: event.type, clientCount: sent }, "WS broadcast sent");
}

export function getClientCount(): number {
  return clients.size;
}

// ─── BTC Price Poller ──────────────────────────────────────────────────────

let latestBtcPrice: number | null = null;
let latestBtcChange = 0;
let btcPollerInterval: ReturnType<typeof setInterval> | null = null;

// Simulate realistic BTC price drift if CoinGecko fails
let simulatedPrice = 67_842;

async function fetchBtcPrice(): Promise<{ price: number; change24h: number }> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true",
      { signal: controller.signal },
    );
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
    const json = await res.json() as { bitcoin?: { usd?: number; usd_24h_change?: number } };
    const price = json.bitcoin?.usd ?? 0;
    const change24h = json.bitcoin?.usd_24h_change ?? 0;
    if (price > 0) {
      simulatedPrice = price;
      return { price, change24h };
    }
    throw new Error("Invalid price data");
  } catch (err) {
    logger.warn({ err }, "BTC price fetch failed, using simulated drift");
    // Simulate realistic drift: ±0.1% per tick
    const drift = (Math.random() - 0.5) * 0.002 * simulatedPrice;
    simulatedPrice = Math.round(simulatedPrice + drift);
    return { price: simulatedPrice, change24h: latestBtcChange };
  }
}

export function startBtcPoller(): void {
  if (btcPollerInterval) return;

  const poll = async () => {
    const { price, change24h } = await fetchBtcPrice();
    latestBtcPrice = price;
    latestBtcChange = change24h;
    broadcast({ type: "btc_price", price, change24h, ts: new Date().toISOString() });
    logger.info({ price, change24h }, "BTC price broadcast");
  };

  poll();
  btcPollerInterval = setInterval(poll, 30_000);
  logger.info("BTC price poller started (30s interval)");
}
