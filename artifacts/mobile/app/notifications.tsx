import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useNotifications, type PushNotification } from "@/contexts/NotificationsContext";
import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency, formatRelativeDate } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

export default function NotificationsScreen() {
  const colors = useColors();
  const { transactions } = useWallet();
  const { notifications: liveNotifs, unseenCount, connected, markAllSeen, dismiss } = useNotifications();

  useEffect(() => {
    markAllSeen();
  }, [markAllSeen]);

  // Blend live WS notifications + historical wallet notifications
  const historicalNotifs: PushNotification[] = transactions.slice(0, 8).map((tx) => ({
    id: "hist-" + tx.id,
    type: tx.amount > 0 ? ("credit" as const) : ("debit" as const),
    title: tx.amount > 0
      ? `Credit: ${formatCurrency(tx.amount)}`
      : `Debit: ${formatCurrency(Math.abs(tx.amount))}`,
    body: `${tx.amount > 0 ? "Received from" : "Sent to"} ${tx.counterparty}${tx.note ? ` — ${tx.note}` : ""}`,
    mode: "sandbox",
    status: "simulated",
    ts: tx.createdAt,
    seen: true,
  }));

  // Live notifications first, then historical
  const allNotifs = [...liveNotifs, ...historicalNotifs];

  const iconFor = (type: PushNotification["type"]) => {
    if (type === "credit") return "arrow-down-left" as const;
    if (type === "debit") return "arrow-up-right" as const;
    return "bell" as const;
  };

  const colorFor = (type: PushNotification["type"]) => {
    if (type === "credit") return colors.success;
    if (type === "debit") return "#f472b6";
    return colors.primary;
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Notifications</Text>
            {unseenCount > 0 && (
              <Text style={[styles.unseenLabel, { color: colors.primary }]}>
                {unseenCount} new
              </Text>
            )}
          </View>
          {/* Live connection indicator */}
          <View style={[styles.statusPill, {
            backgroundColor: connected ? "rgba(52,211,153,0.15)" : "rgba(248,113,113,0.15)",
            borderColor: connected ? "rgba(52,211,153,0.4)" : "rgba(248,113,113,0.4)",
          }]}>
            <View style={[styles.statusDot, { backgroundColor: connected ? colors.success : colors.destructive }]} />
            <Text style={[styles.statusText, { color: connected ? colors.success : colors.destructive }]}>
              {connected ? "Live" : "Reconnecting…"}
            </Text>
          </View>
        </View>

        <View style={[styles.sandboxBanner, { backgroundColor: "#f5b80015", borderColor: "#f5b80050" }]}>
          <Feather name="alert-triangle" size={12} color="#f5b800" />
          <Text style={{ color: "#f5b800", fontSize: 11, fontFamily: "Inter_700Bold" }}>
            SANDBOX ALERTS — Real-time simulated notifications via WebSocket
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {allNotifs.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="bell-off" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No notifications yet.{"\n"}Trigger a credit from the admin panel.
              </Text>
            </View>
          ) : (
            allNotifs.map((notif) => (
              <Pressable
                key={notif.id}
                onPress={() => dismiss(notif.id)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: notif.seen ? colors.card : colors.cardElevated,
                    borderColor: notif.seen ? colors.border : colorFor(notif.type) + "50",
                    borderRadius: colors.radius,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View style={[styles.icon, { backgroundColor: colorFor(notif.type) + "22" }]}>
                  <Feather name={iconFor(notif.type)} size={18} color={colorFor(notif.type)} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={styles.rowTop}>
                    <Text style={[styles.rowTitle, { color: colors.foreground }]} numberOfLines={1}>
                      {notif.title}
                    </Text>
                    {!notif.seen && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
                  </View>
                  <Text numberOfLines={2} style={[styles.rowBody, { color: colors.mutedForeground }]}>
                    {notif.body}
                  </Text>
                  <View style={styles.rowFooter}>
                    <Text style={[styles.rowTime, { color: colors.mutedForeground }]}>
                      {formatRelativeDate(notif.ts)}
                    </Text>
                    {notif.mode === "sandbox" && (
                      <View style={[styles.sandboxPill, { backgroundColor: "#f5b80015" }]}>
                        <Text style={{ color: "#f5b800", fontSize: 9, fontFamily: "Inter_700Bold" }}>SANDBOX</Text>
                      </View>
                    )}
                    {/* live badge only for WS notifications (no "hist-" prefix) */}
                    {!notif.id.startsWith("hist-") && (
                      <View style={[styles.livePill, { backgroundColor: "rgba(52,211,153,0.15)" }]}>
                        <Text style={{ color: colors.success, fontSize: 9, fontFamily: "Inter_700Bold" }}>LIVE</Text>
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12,
    flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start",
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  unseenLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginTop: 2 },
  statusPill: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderRadius: 999,
  },
  statusDot: { width: 7, height: 7, borderRadius: 999 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  sandboxBanner: {
    flexDirection: "row", alignItems: "center", gap: 8,
    marginHorizontal: 20, paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderRadius: 8, marginBottom: 8,
  },
  list: { padding: 20, gap: 8, paddingTop: 4 },
  empty: { alignItems: "center", paddingTop: 48, gap: 12 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  row: { flexDirection: "row", padding: 14, borderWidth: 1, gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  rowTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  rowTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 999 },
  rowBody: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  rowFooter: { flexDirection: "row", alignItems: "center", gap: 6 },
  rowTime: { fontSize: 11, fontFamily: "Inter_500Medium" },
  sandboxPill: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4 },
  livePill: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4 },
});
