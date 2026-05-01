import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency, formatRelativeDate } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

export default function NotificationsScreen() {
  const colors = useColors();
  const { transactions } = useWallet();

  const alerts = [
    ...transactions.slice(0, 8).map((tx) => ({
      id: tx.id,
      type: tx.amount > 0 ? ("credit" as const) : ("debit" as const),
      title: tx.amount > 0 ? `Credit Alert: ${formatCurrency(tx.amount)}` : `Debit Alert: ${formatCurrency(tx.amount)}`,
      body: `${tx.amount > 0 ? "Received from" : "Sent to"} ${tx.counterparty}${tx.note ? ` — ${tx.note}` : ""}`,
      time: tx.createdAt,
      read: Math.random() > 0.3,
      sandbox: true,
    })),
    {
      id: "sys-1",
      type: "system" as const,
      title: "KYC Verification Complete",
      body: "Your identity has been successfully verified.",
      time: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      read: true,
      sandbox: false,
    },
    {
      id: "sys-2",
      type: "promo" as const,
      title: "New Feature: Bitcoin",
      body: "Buy and sell Bitcoin directly from your Pay Review wallet.",
      time: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      read: false,
      sandbox: false,
    },
  ];

  const iconFor = (type: string) => {
    if (type === "credit") return "arrow-down-left";
    if (type === "debit") return "arrow-up-right";
    if (type === "system") return "shield";
    return "star";
  };

  const colorFor = (type: string) => {
    if (type === "credit") return colors.success;
    if (type === "debit") return colors.primary;
    if (type === "system") return colors.accent;
    return "#a78bfa";
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Notifications</Text>
          <Text style={[styles.unread, { color: colors.primary }]}>
            {alerts.filter((a) => !a.read).length} unread
          </Text>
        </View>

        <View style={[styles.sandboxBanner, { backgroundColor: "#f5b80015", borderColor: "#f5b80050" }]}>
          <Feather name="alert-triangle" size={12} color="#f5b800" />
          <Text style={{ color: "#f5b800", fontSize: 11, fontFamily: "Inter_700Bold" }}>
            SANDBOX ALERTS — Simulated notifications
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {alerts.map((alert) => (
            <Pressable
              key={alert.id}
              style={[
                styles.row,
                {
                  backgroundColor: alert.read ? colors.card : colors.cardElevated,
                  borderColor: alert.read ? colors.border : colors.primary + "40",
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={[styles.icon, { backgroundColor: colorFor(alert.type) + "22" }]}>
                <Feather name={iconFor(alert.type)} size={18} color={colorFor(alert.type)} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={styles.rowTop}>
                  <Text style={[styles.rowTitle, { color: colors.foreground }]}>{alert.title}</Text>
                  {!alert.read && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
                </View>
                <Text numberOfLines={2} style={[styles.rowBody, { color: colors.mutedForeground }]}>
                  {alert.body}
                </Text>
                <View style={styles.rowFooter}>
                  <Text style={[styles.rowTime, { color: colors.mutedForeground }]}>
                    {formatRelativeDate(alert.time)}
                  </Text>
                  {alert.sandbox && (
                    <View style={[styles.sandboxPill, { backgroundColor: "#f5b80015" }]}>
                      <Text style={{ color: "#f5b800", fontSize: 9, fontFamily: "Inter_700Bold" }}>SANDBOX</Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  unread: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  sandboxBanner: { flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 20, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderRadius: 8, marginBottom: 8 },
  list: { padding: 20, gap: 8 },
  row: { flexDirection: "row", padding: 14, borderWidth: 1, gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  rowTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  rowTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 999 },
  rowBody: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  rowFooter: { flexDirection: "row", alignItems: "center", gap: 8 },
  rowTime: { fontSize: 11, fontFamily: "Inter_500Medium" },
  sandboxPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
});
