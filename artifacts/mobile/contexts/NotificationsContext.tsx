import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";

export type NotifType = "credit" | "debit" | "system";

export interface PushNotification {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  amount?: number;
  counterparty?: string;
  network?: string;
  mode?: "sandbox";
  status?: "simulated";
  ts: string;
  seen: boolean;
}

interface NotificationsContextValue {
  notifications: PushNotification[];
  unseenCount: number;
  connected: boolean;
  markAllSeen: () => void;
  dismiss: (id: string) => void;
  /** Latest notification to display as a banner (cleared after showing). */
  banner: PushNotification | null;
  clearBanner: () => void;
}

const NotificationsContext = createContext<NotificationsContextValue | undefined>(undefined);

const WS_RECONNECT_DELAY = 3000;
const WS_MAX_RECONNECT_DELAY = 30_000;

function makeId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function wsUrl(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (!domain) return "";
  return `wss://${domain}/api/ws`;
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<PushNotification[]>([]);
  const [connected, setConnected] = useState(false);
  const [banner, setBanner] = useState<PushNotification | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectDelay = useRef(WS_RECONNECT_DELAY);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountedRef = useRef(false);

  const pushNotification = useCallback((notif: PushNotification) => {
    setNotifications((prev) => [notif, ...prev.slice(0, 49)]);
    setBanner(notif);
  }, []);

  const connect = useCallback(() => {
    const url = wsUrl();
    if (!url || unmountedRef.current) return;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmountedRef.current) { ws.close(); return; }
        setConnected(true);
        reconnectDelay.current = WS_RECONNECT_DELAY;
      };

      ws.onmessage = (e) => {
        if (unmountedRef.current) return;
        try {
          const raw = JSON.parse(e.data as string);
          if (raw.type === "ping") return;

          const id = makeId();
          if (raw.type === "credit") {
            pushNotification({
              id,
              type: "credit",
              title: `Credit: $${(raw.amount / 100).toFixed(2)}`,
              body: `Received from ${raw.counterparty} via ${raw.network}`,
              amount: raw.amount,
              counterparty: raw.counterparty,
              network: raw.network,
              mode: "sandbox",
              status: "simulated",
              ts: raw.ts,
              seen: false,
            });
          } else if (raw.type === "debit") {
            pushNotification({
              id,
              type: "debit",
              title: `Debit: $${(raw.amount / 100).toFixed(2)}`,
              body: `Sent to ${raw.counterparty} via ${raw.network}`,
              amount: raw.amount,
              counterparty: raw.counterparty,
              network: raw.network,
              mode: "sandbox",
              status: "simulated",
              ts: raw.ts,
              seen: false,
            });
          } else if (raw.type === "system") {
            pushNotification({
              id,
              type: "system",
              title: raw.title,
              body: raw.body,
              ts: raw.ts,
              seen: false,
            });
          }
        } catch {
          /* ignore parse errors */
        }
      };

      ws.onerror = () => {
        setConnected(false);
      };

      ws.onclose = () => {
        setConnected(false);
        wsRef.current = null;
        if (unmountedRef.current) return;
        reconnectTimer.current = setTimeout(() => {
          reconnectDelay.current = Math.min(reconnectDelay.current * 1.5, WS_MAX_RECONNECT_DELAY);
          connect();
        }, reconnectDelay.current);
      };
    } catch {
      /* WebSocket not available in some environments */
    }
  }, [pushNotification]);

  // Connect on mount, reconnect when app comes to foreground
  useEffect(() => {
    unmountedRef.current = false;
    connect();

    const sub = AppState.addEventListener("change", (state: AppStateStatus) => {
      if (state === "active" && !wsRef.current) connect();
      if (state === "background" || state === "inactive") {
        wsRef.current?.close();
      }
    });

    return () => {
      unmountedRef.current = true;
      sub.remove();
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const markAllSeen = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, seen: true })));
  }, []);

  const dismiss = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearBanner = useCallback(() => {
    setBanner(null);
  }, []);

  const unseenCount = useMemo(
    () => notifications.filter((n) => !n.seen).length,
    [notifications],
  );

  const value = useMemo<NotificationsContextValue>(
    () => ({ notifications, unseenCount, connected, markAllSeen, dismiss, banner, clearBanner }),
    [notifications, unseenCount, connected, markAllSeen, dismiss, banner, clearBanner],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
