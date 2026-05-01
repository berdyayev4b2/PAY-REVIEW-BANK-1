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
  loan: "dollar-sign",
};

export function TransactionRow({ tx }: Props) {
  const colors = useColors();
  const isCredit = tx.amount > 0;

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
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: isCredit
              ? "rgba(52, 211, 153, 0.12)"
              : "rgba(42, 127, 255, 0.12)",
          },
        ]}
      >
        <Feather
          name={ICON_FOR[tx.type]}
          size={18}
          color={isCredit ? colors.success : colors.primary}
        />
      </View>
      <View style={styles.info}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.foreground }]}>
          {tx.counterparty}
        </Text>
        <Text numberOfLines={1} style={[styles.sub, { color: colors.mutedForeground }]}>
          {tx.note ?? tx.category ?? "Transaction"} • {formatRelativeDate(tx.createdAt)}
        </Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: isCredit ? colors.success : colors.foreground },
        ]}
      >
        {formatCurrency(tx.amount, { sign: true })}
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
