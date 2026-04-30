import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { TransactionRow } from "@/components/TransactionRow";
import { useWallet, type Transaction } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

type Filter = "all" | "in" | "out";

export default function Activity() {
  const colors = useColors();
  const { transactions } = useWallet();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filter === "in" && t.amount <= 0) return false;
      if (filter === "out" && t.amount > 0) return false;
      if (search) {
        const hay = `${t.counterparty} ${t.note ?? ""} ${t.category ?? ""}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [transactions, filter, search]);

  const totals = useMemo(() => {
    let inSum = 0;
    let outSum = 0;
    for (const t of transactions) {
      if (t.amount > 0) inSum += t.amount;
      else outSum += t.amount;
    }
    return { inSum, outSum };
  }, [transactions]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of filtered) {
      const key = new Date(tx.createdAt).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });
      const arr = map.get(key) ?? [];
      arr.push(tx);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Activity</Text>
        </View>

        <View style={styles.summary}>
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <View style={styles.summaryHead}>
              <Feather name="arrow-down-left" size={14} color={colors.success} />
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                Money in
              </Text>
            </View>
            <Text style={[styles.summaryValue, { color: colors.success }]}>
              {formatCurrency(totals.inSum)}
            </Text>
          </View>
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <View style={styles.summaryHead}>
              <Feather name="arrow-up-right" size={14} color={colors.primary} />
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                Money out
              </Text>
            </View>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {formatCurrency(totals.outSum)}
            </Text>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <Feather
            name="search"
            size={16}
            color={colors.mutedForeground}
            style={{ position: "absolute", left: 14, top: 14, zIndex: 1 }}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search transactions"
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.search,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
                borderRadius: colors.radius,
              },
            ]}
          />
        </View>

        <View style={styles.filters}>
          {(["all", "in", "out"] as Filter[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filter === f ? colors.primary : colors.card,
                  borderColor: filter === f ? colors.primary : colors.border,
                  borderRadius: 999,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: filter === f ? colors.primaryForeground : colors.foreground,
                  },
                ]}
              >
                {f === "all" ? "All" : f === "in" ? "Money in" : "Money out"}
              </Text>
            </Pressable>
          ))}
        </View>

        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          {grouped.length === 0 && (
            <View style={styles.empty}>
              <Feather name="inbox" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No transactions yet
              </Text>
            </View>
          )}
          {grouped.map(([date, txs]) => (
            <View key={date} style={{ gap: 8, marginBottom: 16 }}>
              <Text style={[styles.dateHeader, { color: colors.mutedForeground }]}>
                {date}
              </Text>
              {txs.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  summary: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    gap: 4,
  },
  summaryHead: { flexDirection: "row", alignItems: "center", gap: 6 },
  summaryLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  summaryValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  searchWrap: { paddingHorizontal: 20, marginTop: 16, position: "relative" },
  search: {
    paddingLeft: 38,
    paddingRight: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
  },
  filters: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginTop: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  filterText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  list: { padding: 20 },
  empty: { alignItems: "center", paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  dateHeader: {
    fontSize: 12,
    letterSpacing: 0.6,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
  },
});
