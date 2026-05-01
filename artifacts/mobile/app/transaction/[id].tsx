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

  const isCredit = tx.amount > 0;
  const refId = tx.id.slice(-10).toUpperCase();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <View
              style={[
                styles.icon,
                {
                  backgroundColor: isCredit
                    ? "rgba(52, 211, 153, 0.18)"
                    : "rgba(42, 127, 255, 0.18)",
                },
              ]}
            >
              <Feather
                name={ICON_FOR[tx.type]}
                size={26}
                color={isCredit ? colors.success : colors.primary}
              />
            </View>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              {isCredit ? "Received from" : "Sent to"}
            </Text>
            <Text style={[styles.party, { color: colors.foreground }]}>
              {tx.counterparty}
            </Text>
            <Text
              style={[
                styles.amount,
                { color: isCredit ? colors.success : colors.foreground },
              ]}
            >
              {formatCurrency(tx.amount, { sign: true })}
            </Text>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: "rgba(52, 211, 153, 0.12)" },
              ]}
            >
              <Feather name="check" size={12} color={colors.success} />
              <Text style={[styles.statusText, { color: colors.success }]}>
                Completed
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Detail label="Date" value={formatFullDate(tx.createdAt)} />
            <Detail label="Category" value={tx.category ?? "Transaction"} />
            {tx.note && <Detail label="Note" value={tx.note} />}
            <Detail label="Reference" value={refId} mono />
            <Detail label="Method" value="Pay Review wallet" />
            <Detail label="Fee" value="$0.00" last />
          </View>

          <View
            style={[
              styles.secureCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Feather name="shield" size={16} color={colors.accent} />
            <Text style={[styles.secureText, { color: colors.mutedForeground }]}>
              Encrypted end-to-end. Disputes can be opened up to 60 days.
            </Text>
          </View>
        </ScrollView>

        <View style={styles.actions}>
          <Button
            label="Close"
            variant="secondary"
            onPress={() => router.back()}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

function Detail({
  label,
  value,
  mono,
  last,
}: {
  label: string;
  value: string;
  mono?: boolean;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.detailRow,
        {
          borderBottomColor: colors.border,
          borderBottomWidth: last ? 0 : 1,
        },
      ]}
    >
      <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text
        style={[
          styles.detailValue,
          {
            color: colors.foreground,
            fontFamily: mono ? "Inter_500Medium" : "Inter_500Medium",
            letterSpacing: mono ? 1 : 0,
          },
        ]}
      >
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
  icon: {
    width: 64,
    height: 64,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  label: { fontSize: 12, fontFamily: "Inter_500Medium" },
  party: { fontSize: 18, fontFamily: "Inter_700Bold" },
  amount: { fontSize: 38, fontFamily: "Inter_700Bold", letterSpacing: -1, marginVertical: 4 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 4,
  },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  card: { padding: 6, borderWidth: 1 },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  detailLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  detailValue: { fontSize: 13 },
  secureCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderWidth: 1,
  },
  secureText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular" },
  actions: { padding: 20, paddingTop: 0 },
});
