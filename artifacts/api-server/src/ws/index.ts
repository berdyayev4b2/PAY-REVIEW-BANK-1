import { WebSocketServer, WebSocket } from "ws";
import type { IncomingMessage } from "http";
import type { Server } from "http";
import { logger } from "../lib/logger";

export type NotificationEvent =
  | { type: "credit"; amount: number; counterparty: string; network: string; mode: "sandbox"; status: "simulated"; ts: string }
  | { type: "debit"; amount: number; counterparty: string; network: string; mode: "sandbox"; status: "simulated"; ts: string }
  | { type: "system"; title: string; body: string; ts: string }
  | { type: "ping"; ts: string };

const clients = new Set<WebSocket>();

let wss: WebSocketServer | null = null;

export function attachWebSocketServer(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server, path: "/api/ws" });

  wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
    clients.add(ws);
    logger.info({ clientCount: clients.size, ip: req.socket.remoteAddress }, "WS client connected");

    // Send a welcome event
    send(ws, {
      type: "system",
      title: "Connected",
      body: "Real-time notifications active. Pay Review Secure Banking.",
      ts: new Date().toISOString(),
    });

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

  // Heartbeat: ping every 25s, drop dead connections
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
