import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AmountKeypad } from "@/components/AmountKeypad";
import { Button } from "@/components/Button";
import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

const BTC_PRICE_USD = 67_842;

export default function BitcoinScreen() {
  const colors = useColors();
  const { balance, buyBitcoin } = useWallet();
  const [amount, setAmount] = useState("0");
  const [tab, setTab] = useState<"buy" | "info">("buy");

  const cents = Math.round(parseFloat(amount || "0") * 100) || 0;
  const btcAmount = (cents / 100 / BTC_PRICE_USD).toFixed(8);

  const buy = () => {
    if (cents < 100) { Alert.alert("Minimum $1.00", "Enter at least $1.00 to buy BTC."); return; }
    if (cents > balance) { Alert.alert("Insufficient funds", "Add funds to your wallet first."); return; }
    buyBitcoin(cents, btcAmount);
    Alert.alert(
      "Bitcoin Purchase Simulated",
      `You simulated buying ${btcAmount} BTC for ${formatCurrency(cents)}.\n\n⚠️ This is a sandbox simulation — no real Bitcoin was purchased.`,
      [{ text: "OK", onPress: () => router.back() }],
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={[styles.hero, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius + 4 }]}>
            <View style={[styles.heroIcon, { backgroundColor: "#f5b80022" }]}>
              <Feather name="zap" size={28} color="#f5b800" />
            </View>
            <Text style={[styles.heroLabel, { color: colors.foreground }]}>Bitcoin (BTC)</Text>
            <Text style={[styles.heroPrice, { color: colors.foreground }]}>
              ${BTC_PRICE_USD.toLocaleString()}
            </Text>
            <Text style={[styles.heroPriceLabel, { color: colors.success }]}>+2.34% today</Text>

            <View style={[styles.sandboxBadge, { backgroundColor: "#f5b80015", borderColor: "#f5b80050" }]}>
              <Feather name="alert-triangle" size={11} color="#f5b800" />
              <Text style={[styles.sandboxText, { color: "#f5b800" }]}>SANDBOX SIMULATION — No real BTC purchased</Text>
            </View>
          </View>

          <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {(["buy", "info"] as const).map((t) => (
              <View
                key={t}
                style={[styles.toggleBtn, t === tab ? { backgroundColor: colors.primary } : {}]}
              >
                <Text
                  onPress={() => setTab(t)}
                  style={[styles.toggleText, { color: t === tab ? colors.primaryForeground : colors.foreground }]}
                >
                  {t === "buy" ? "Buy BTC" : "Market Info"}
                </Text>
              </View>
            ))}
          </View>

          {tab === "buy" ? (
            <>
              <View style={[styles.convWrap, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Text style={[styles.convLabel, { color: colors.mutedForeground }]}>You spend</Text>
                <Text style={[styles.convValue, { color: colors.foreground }]}>{formatCurrency(cents)}</Text>
                <View style={[styles.convDivider, { backgroundColor: colors.border }]} />
                <Text style={[styles.convLabel, { color: colors.mutedForeground }]}>You receive (simulated)</Text>
                <Text style={[styles.convValue, { color: "#f5b800" }]}>{btcAmount} BTC</Text>
                <Text style={[styles.walletBalance, { color: colors.mutedForeground }]}>
                  Wallet balance: {formatCurrency(balance)}
                </Text>
              </View>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ENTER AMOUNT</Text>
              <AmountKeypad value={amount} onChange={setAmount} />
            </>
          ) : (
            <View style={{ gap: 12 }}>
              {[
                { label: "Market Cap", value: "$1.33T" },
                { label: "24h Volume", value: "$28.4B" },
                { label: "Circulating Supply", value: "19.7M BTC" },
                { label: "All-Time High", value: "$73,835" },
                { label: "Network", value: "Bitcoin (BTC)" },
                { label: "Consensus", value: "Proof of Work" },
              ].map((item, i, arr) => (
                <View key={item.label} style={[styles.infoRow, {
                  backgroundColor: colors.card, borderColor: colors.border,
                  borderRadius: colors.radius,
                }]}>
                  <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>{item.value}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {tab === "buy" && (
          <View style={styles.cta}>
            <Button
              label={`Buy ${btcAmount} BTC (Simulated)`}
              onPress={buy}
              disabled={cents < 100}
              icon={<Feather name="zap" size={18} color={colors.primaryForeground} />}
            />
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, gap: 16, paddingBottom: 12 },
  hero: { padding: 22, alignItems: "center", borderWidth: 1, gap: 6 },
  heroIcon: { width: 56, height: 56, borderRadius: 999, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  heroLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  heroPrice: { fontSize: 38, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  heroPriceLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sandboxBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderRadius: 8, marginTop: 6 },
  sandboxText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  toggleRow: { flexDirection: "row", padding: 4, borderRadius: 16, borderWidth: 1, gap: 4 },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 12 },
  toggleText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  convWrap: { padding: 16, borderWidth: 1, gap: 4 },
  convLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  convValue: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  convDivider: { height: 1, marginVertical: 8 },
  walletBalance: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 8 },
  sectionLabel: { fontSize: 11, letterSpacing: 1.2, fontFamily: "Inter_700Bold" },
  infoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderWidth: 1 },
  infoLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  infoValue: { fontSize: 14, fontFamily: "Inter_700Bold" },
  cta: { padding: 20, paddingTop: 8 },
});
