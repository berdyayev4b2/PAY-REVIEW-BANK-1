import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Transaction } from "@/contexts/WalletContext";
import { formatCurrency, formatRelativeDate } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

interface Props {
  tx: Transaction;
}

const ICON_FOR: Record<Transaction["type"], keyof typeof Feather.glyphMap> = {
  send: "arrow-up-right",
  receive: "arrow-down-left",
  topup: "plus",
  bill: "file-text",
  bitcoin: "zap",
  bitcoin_receive: "zap",
  loan: "dollar-sign",
};

export function TransactionRow({ tx }: Props) {
  const colors = useColors();
  const isBtcReceive = tx.type === "bitcoin_receive";
  const isBitcoin = tx.type === "bitcoin" || isBtcReceive;
  const isCredit = tx.amount > 0 || isBtcReceive;

  const iconColor = isBitcoin ? "#f5b800" : isCredit ? colors.success : colors.primary;
  const iconBg = isBitcoin ? "#f5b80018" : isCredit ? "rgba(52,211,153,0.12)" : "rgba(42,127,255,0.12)";

  const amountDisplay = isBtcReceive
    ? `+${tx.btcAmount ?? "0"} BTC`
    : formatCurrency(tx.amount, { sign: true });

  return (
    <Pressable
      onPress={() => router.push(`/transaction/${tx.id}`)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Feather name={ICON_FOR[tx.type]} size={18} color={iconColor} />
      </View>
      <View style={styles.info}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.foreground }]}>
          {isBtcReceive ? "BTC Credited to Wallet" : tx.counterparty}
        </Text>
        <Text numberOfLines={1} style={[styles.sub, { color: colors.mutedForeground }]}>
          {tx.note ?? tx.category ?? "Transaction"} • {formatRelativeDate(tx.createdAt)}
        </Text>
      </View>
      <Text style={[styles.amount, { color: isBitcoin ? "#f5b800" : isCredit ? colors.success : colors.foreground }]}>
        {amountDisplay}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
    borderWidth: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1 },
  title: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  sub: { fontSize: 12, marginTop: 2, fontFamily: "Inter_400Regular" },
  amount: { fontSize: 15, fontFamily: "Inter_700Bold" },
});
