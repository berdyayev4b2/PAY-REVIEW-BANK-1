import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency, formatFullDate } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

const ICON_FOR: Record<import("@/contexts/WalletContext").Transaction["type"], keyof typeof Feather.glyphMap> = {
  send: "arrow-up-right",
  receive: "arrow-down-left",
  topup: "plus",
  bill: "file-text",
  bitcoin: "zap",
  bitcoin_receive: "zap",
  loan: "dollar-sign",
};

export default function TransactionDetail() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTransaction } = useWallet();
  const tx = id ? getTransaction(id) : undefined;

  if (!tx) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <SafeAreaView edges={["bottom"]} style={styles.empty}>
          <Feather name="search" size={32} color={colors.mutedForeground} />
          <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium" }}>
            Transaction not found
          </Text>
          <Button label="Close" variant="secondary" onPress={() => router.back()} />
        </SafeAreaView>
      </View>
    );
  }

  const isBtcReceive = tx.type === "bitcoin_receive";
  const isBitcoin = tx.type === "bitcoin" || isBtcReceive;
  const isCredit = tx.amount > 0 || isBtcReceive;
  const refId = tx.id.slice(-10).toUpperCase();

  const iconColor = isBitcoin ? "#f5b800" : isCredit ? colors.success : colors.primary;
  const iconBg = isBitcoin ? "#f5b80022" : isCredit ? "rgba(52,211,153,0.18)" : "rgba(42,127,255,0.18)";

  const amountDisplay = isBtcReceive
    ? `+${tx.btcAmount ?? "0"} BTC`
    : formatCurrency(tx.amount, { sign: true });

  const amountColor = isBitcoin ? "#f5b800" : isCredit ? colors.success : colors.foreground;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <View style={[styles.icon, { backgroundColor: iconBg }]}>
              <Feather name={ICON_FOR[tx.type]} size={26} color={iconColor} />
            </View>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              {isBtcReceive ? "BTC Credited to Wallet" : isCredit ? "Received from" : "Sent to"}
            </Text>
            <Text style={[styles.party, { color: colors.foreground }]}>
              {isBtcReceive ? "Bitcoin Network" : tx.counterparty}
            </Text>
            <Text style={[styles.amount, { color: amountColor }]}>
              {amountDisplay}
            </Text>
            <View style={[styles.statusPill, { backgroundColor: "rgba(52,211,153,0.12)" }]}>
              <Feather name="check" size={12} color={colors.success} />
              <Text style={[styles.statusText, { color: colors.success }]}>Completed</Text>
            </View>
          </View>

          {/* Sandbox badge for bitcoin */}
          {isBitcoin && (
            <View style={[styles.sandboxBanner, { backgroundColor: "#f5b80015", borderColor: "#f5b80050" }]}>
              <Feather name="alert-triangle" size={12} color="#f5b800" />
              <Text style={{ color: "#f5b800", fontSize: 11, fontFamily: "Inter_700Bold", flex: 1 }}>
                SANDBOX — Simulated Bitcoin transaction. No real BTC was purchased or transferred.
              </Text>
            </View>
          )}

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Detail label="Date" value={formatFullDate(tx.createdAt)} />
            <Detail label="Category" value={tx.category ?? "Transaction"} />
            {tx.note && <Detail label="Note" value={tx.note} />}
            {tx.btcAmount && (
              <Detail label="BTC Amount" value={`${tx.btcAmount} BTC`} mono />
            )}
            {tx.walletAddress && (
              <Detail label="Wallet Address" value={tx.walletAddress} mono />
            )}
            {isBtcReceive && (
              <Detail label="Credited to" value="Pay Review BTC Portfolio" />
            )}
            <Detail label="Reference" value={refId} mono />
            <Detail label="Method" value={isBitcoin ? "Bitcoin Network (Sandbox)" : "Pay Review wallet"} />
            <Detail label="Fee" value="$0.00" last />
          </View>

          <View style={[styles.secureCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Feather name="shield" size={16} color={colors.accent} />
            <Text style={[styles.secureText, { color: colors.mutedForeground }]}>
              Encrypted end-to-end. Disputes can be opened up to 60 days.
            </Text>
          </View>
        </ScrollView>

        <View style={styles.actions}>
          <Button label="Close" variant="secondary" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    </View>
  );
}

function Detail({ label, value, mono, last }: { label: string; value: string; mono?: boolean; last?: boolean }) {
  const colors = useColors();
  return (
    <View style={[styles.detailRow, { borderBottomColor: colors.border, borderBottomWidth: last ? 0 : 1 }]}>
      <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: colors.foreground, fontFamily: mono ? "Inter_500Medium" : "Inter_500Medium", letterSpacing: mono ? 0.5 : 0 }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, gap: 16 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 20 },
  header: { alignItems: "center", gap: 6, paddingVertical: 12 },
  icon: { width: 64, height: 64, borderRadius: 999, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium" },
  party: { fontSize: 18, fontFamily: "Inter_700Bold" },
  amount: { fontSize: 38, fontFamily: "Inter_700Bold", letterSpacing: -1, marginVertical: 4 },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginTop: 4 },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  sandboxBanner: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, borderWidth: 1, borderRadius: 10 },
  card: { padding: 6, borderWidth: 1 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, paddingHorizontal: 12 },
  detailLabel: { fontSize: 13, fontFamily: "Inter_500Medium", flexShrink: 0, marginRight: 8 },
  detailValue: { fontSize: 13, textAlign: "right", flex: 1 },
  secureCard: { flexDirection: "row", alignItems: "center", gap: 8, padding: 14, borderWidth: 1 },
  secureText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular" },
  actions: { padding: 20, paddingTop: 0 },
});
