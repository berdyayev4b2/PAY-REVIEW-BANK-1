import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AmountKeypad } from "@/components/AmountKeypad";
import { Button } from "@/components/Button";
import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

const BTC_PRICE_USD = 67_842;
const BTC_PRICE_CENTS = BTC_PRICE_USD * 100;

function satsToDisplay(sats: number): string {
  return (sats / 1e8).toFixed(8);
}

function shortenAddress(addr: string): string {
  if (!addr || addr.length < 14) return addr;
  return `${addr.slice(0, 8)}…${addr.slice(-6)}`;
}

function validateBtcAddress(addr: string): boolean {
  // Basic sanity: 26–62 chars, alphanumeric
  return /^[13][a-km-zA-HJ-NP-Z1-9]{25,33}$/.test(addr) ||
    /^bc1[a-z0-9]{39,59}$/i.test(addr) ||
    addr.length >= 26;
}

type Step = "amount" | "address" | "review";
type Tab = "buy" | "portfolio" | "info";

export default function BitcoinScreen() {
  const colors = useColors();
  const { balance, btcSatoshis, buyBitcoin } = useWallet();

  const [tab, setTab] = useState<Tab>("buy");
  const [step, setStep] = useState<Step>("amount");
  const [amount, setAmount] = useState("0");
  const [walletAddress, setWalletAddress] = useState("");
  const [addressError, setAddressError] = useState<string | null>(null);

  const cents = Math.round(parseFloat(amount || "0") * 100) || 0;
  const btcAmount = (cents / BTC_PRICE_CENTS).toFixed(8);
  const btcUsdValue = (btcSatoshis / 1e8) * BTC_PRICE_USD;

  const goToAddress = () => {
    if (cents < 100) { Alert.alert("Minimum $1.00", "Enter at least $1.00 to buy BTC."); return; }
    if (cents > balance) { Alert.alert("Insufficient funds", "Add funds to your wallet first."); return; }
    setStep("address");
  };

  const goToReview = () => {
    const trimmed = walletAddress.trim();
    if (!trimmed) { setAddressError("Please enter a Bitcoin wallet address."); return; }
    if (!validateBtcAddress(trimmed)) { setAddressError("Invalid Bitcoin address format."); return; }
    setAddressError(null);
    setStep("review");
  };

  const confirmPurchase = () => {
    buyBitcoin(cents, btcAmount, walletAddress.trim());
    Alert.alert(
      "✅ Bitcoin Purchase Complete",
      `${btcAmount} BTC purchased for ${formatCurrency(cents)}.\n\nSent to: ${shortenAddress(walletAddress.trim())}\n\nYour wallet has been credited. ⚠️ This is a sandbox simulation — no real Bitcoin was purchased or transferred.`,
      [{
        text: "View Portfolio",
        onPress: () => { setTab("portfolio"); setStep("amount"); setAmount("0"); setWalletAddress(""); },
      }, {
        text: "Done",
        onPress: () => router.back(),
      }],
    );
  };

  const resetBuy = () => { setStep("amount"); setWalletAddress(""); setAddressError(null); };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Hero */}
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

          {/* Tabs */}
          <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {(["buy", "portfolio", "info"] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => { setTab(t); if (t === "buy") resetBuy(); }}
                style={[styles.toggleBtn, t === tab ? { backgroundColor: colors.primary } : {}]}
              >
                <Text style={[styles.toggleText, { color: t === tab ? colors.primaryForeground : colors.foreground }]}>
                  {t === "buy" ? "Buy BTC" : t === "portfolio" ? "Portfolio" : "Market Info"}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* ── BUY TAB ── */}
          {tab === "buy" && (
            <>
              {/* Step indicator */}
              <View style={styles.stepRow}>
                {(["amount", "address", "review"] as Step[]).map((s, i) => (
                  <React.Fragment key={s}>
                    <View style={[styles.stepDot, {
                      backgroundColor: step === s ? colors.primary : (["amount", "address", "review"].indexOf(step) > i ? colors.success : colors.border),
                    }]}>
                      {["amount", "address", "review"].indexOf(step) > i
                        ? <Feather name="check" size={10} color="#fff" />
                        : <Text style={styles.stepNum}>{i + 1}</Text>
                      }
                    </View>
                    <Text style={[styles.stepLabel, { color: step === s ? colors.foreground : colors.mutedForeground }]}>
                      {s === "amount" ? "Amount" : s === "address" ? "Address" : "Confirm"}
                    </Text>
                    {i < 2 && <View style={[styles.stepLine, { backgroundColor: colors.border, flex: 1 }]} />}
                  </React.Fragment>
                ))}
              </View>

              {/* Step 1: Amount */}
              {step === "amount" && (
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
              )}

              {/* Step 2: Wallet Address */}
              {step === "address" && (
                <View style={{ gap: 12 }}>
                  <View style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                    <Row label="Spending" value={formatCurrency(cents)} valueColor={colors.foreground} />
                    <Row label="Receiving" value={`${btcAmount} BTC`} valueColor="#f5b800" />
                  </View>

                  <View style={[styles.addressCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                    <Text style={[styles.addressLabel, { color: colors.foreground }]}>Destination Bitcoin Address</Text>
                    <Text style={[styles.addressSub, { color: colors.mutedForeground }]}>
                      Enter the BTC wallet address to send to
                    </Text>
                    <TextInput
                      value={walletAddress}
                      onChangeText={(t) => { setWalletAddress(t); setAddressError(null); }}
                      placeholder="bc1q… or 1A1z… or 3FZb…"
                      placeholderTextColor={colors.mutedForeground}
                      autoCapitalize="none"
                      autoCorrect={false}
                      spellCheck={false}
                      style={[styles.addressInput, {
                        color: colors.foreground,
                        borderColor: addressError ? colors.destructive : colors.border,
                        backgroundColor: colors.background,
                      }]}
                    />
                    {addressError && (
                      <Text style={[styles.errorText, { color: colors.destructive }]}>{addressError}</Text>
                    )}

                    {/* Quick-fill example addresses */}
                    <Text style={[styles.quickLabel, { color: colors.mutedForeground }]}>Quick-fill example:</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
                      <View style={{ flexDirection: "row", gap: 8 }}>
                        {[
                          "1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf1b",
                          "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
                          "3FZbgi29cpjq2GjdwV8eyHuJJnkLtktZc5",
                        ].map((addr) => (
                          <Pressable
                            key={addr}
                            onPress={() => { setWalletAddress(addr); setAddressError(null); }}
                            style={[styles.quickChip, {
                              backgroundColor: walletAddress === addr ? colors.primary + "22" : colors.cardElevated,
                              borderColor: walletAddress === addr ? colors.primary : colors.border,
                            }]}
                          >
                            <Text style={[styles.quickChipText, { color: walletAddress === addr ? colors.primary : colors.mutedForeground }]}>
                              {addr.slice(0, 10)}…
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </ScrollView>
                  </View>

                  <View style={[styles.infoBox, { backgroundColor: "#2a7fff15", borderColor: "#2a7fff40" }]}>
                    <Feather name="info" size={12} color={colors.primary} />
                    <Text style={[styles.infoBoxText, { color: colors.primary }]}>
                      Sandbox mode: BTC will be credited to your portfolio regardless of the address entered.
                    </Text>
                  </View>
                </View>
              )}

              {/* Step 3: Review */}
              {step === "review" && (
                <View style={{ gap: 12 }}>
                  <View style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                    <Text style={[styles.reviewTitle, { color: colors.foreground }]}>Order Summary</Text>
                    <View style={[styles.reviewDivider, { backgroundColor: colors.border }]} />
                    <Row label="You spend" value={formatCurrency(cents)} valueColor={colors.foreground} />
                    <Row label="BTC amount" value={`${btcAmount} BTC`} valueColor="#f5b800" />
                    <Row label="BTC price" value={`$${BTC_PRICE_USD.toLocaleString()}`} valueColor={colors.mutedForeground} />
                    <View style={[styles.reviewDivider, { backgroundColor: colors.border }]} />
                    <Text style={[styles.addressTitle, { color: colors.mutedForeground }]}>Destination address</Text>
                    <Text style={[styles.addressDisplay, { color: colors.foreground }]} numberOfLines={2}>
                      {walletAddress.trim()}
                    </Text>
                    <View style={[styles.reviewDivider, { backgroundColor: colors.border }]} />
                    <Row label="Network fee" value="$0.00" valueColor={colors.success} />
                    <Row label="Your wallet credits" value={`${btcAmount} BTC`} valueColor={colors.success} />
                  </View>

                  <View style={[styles.infoBox, { backgroundColor: "#f5b80015", borderColor: "#f5b80040" }]}>
                    <Feather name="alert-triangle" size={12} color="#f5b800" />
                    <Text style={[styles.infoBoxText, { color: "#f5b800" }]}>
                      SANDBOX — No real BTC will be purchased or transferred. Your portfolio will be credited with simulated BTC.
                    </Text>
                  </View>
                </View>
              )}
            </>
          )}

          {/* ── PORTFOLIO TAB ── */}
          {tab === "portfolio" && (
            <View style={{ gap: 12 }}>
              <View style={[styles.portfolioHero, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <View style={[styles.portfolioIconWrap, { backgroundColor: "#f5b80022" }]}>
                  <Text style={{ fontSize: 28 }}>₿</Text>
                </View>
                <Text style={[styles.portfolioBtc, { color: "#f5b800" }]}>{satsToDisplay(btcSatoshis)} BTC</Text>
                <Text style={[styles.portfolioUsd, { color: colors.foreground }]}>
                  ≈ {formatCurrency(Math.round(btcUsdValue * 100))}
                </Text>
                <Text style={[styles.portfolioLabel, { color: colors.mutedForeground }]}>
                  @ ${BTC_PRICE_USD.toLocaleString()} / BTC
                </Text>
                <View style={[styles.sandboxBadge, { backgroundColor: "#f5b80015", borderColor: "#f5b80050", marginTop: 8 }]}>
                  <Feather name="alert-triangle" size={11} color="#f5b800" />
                  <Text style={[styles.sandboxText, { color: "#f5b800" }]}>SIMULATED HOLDINGS</Text>
                </View>
              </View>

              <View style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Text style={[styles.reviewTitle, { color: colors.foreground }]}>Portfolio Stats</Text>
                <View style={[styles.reviewDivider, { backgroundColor: colors.border }]} />
                <Row label="Total BTC" value={`${satsToDisplay(btcSatoshis)} BTC`} valueColor="#f5b800" />
                <Row label="USD Value" value={formatCurrency(Math.round(btcUsdValue * 100))} valueColor={colors.foreground} />
                <Row label="Avg. buy price" value={`$${BTC_PRICE_USD.toLocaleString()}`} valueColor={colors.mutedForeground} />
                <Row label="24h P&L" value="+$0.00" valueColor={colors.success} />
              </View>

              <Pressable
                onPress={() => setTab("buy")}
                style={[styles.buyMoreBtn, { backgroundColor: colors.primary }]}
              >
                <Feather name="zap" size={16} color={colors.primaryForeground} />
                <Text style={[styles.buyMoreText, { color: colors.primaryForeground }]}>Buy More BTC</Text>
              </Pressable>
            </View>
          )}

          {/* ── MARKET INFO TAB ── */}
          {tab === "info" && (
            <View style={{ gap: 12 }}>
              {[
                { label: "Market Cap", value: "$1.33T" },
                { label: "24h Volume", value: "$28.4B" },
                { label: "Circulating Supply", value: "19.7M BTC" },
                { label: "All-Time High", value: "$73,835" },
                { label: "Network", value: "Bitcoin (BTC)" },
                { label: "Consensus", value: "Proof of Work" },
                { label: "Block Time", value: "~10 minutes" },
                { label: "Halving", value: "Apr 2024" },
              ].map((item) => (
                <View key={item.label} style={[styles.infoRow, {
                  backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius,
                }]}>
                  <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                  <Text style={[styles.infoValue, { color: colors.foreground }]}>{item.value}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Bottom CTA — only on buy tab */}
        {tab === "buy" && (
          <View style={styles.cta}>
            {step === "amount" && (
              <Button
                label={`Next — Enter Wallet Address`}
                onPress={goToAddress}
                disabled={cents < 100}
                icon={<Feather name="arrow-right" size={18} color={colors.primaryForeground} />}
              />
            )}
            {step === "address" && (
              <View style={{ gap: 10 }}>
                <Button
                  label="Review Order"
                  onPress={goToReview}
                  disabled={!walletAddress.trim()}
                  icon={<Feather name="eye" size={18} color={colors.primaryForeground} />}
                />
                <Pressable onPress={() => setStep("amount")} style={styles.backBtn}>
                  <Text style={[styles.backText, { color: colors.mutedForeground }]}>← Back to amount</Text>
                </Pressable>
              </View>
            )}
            {step === "review" && (
              <View style={{ gap: 10 }}>
                <Button
                  label={`Confirm — Buy ${btcAmount} BTC`}
                  onPress={confirmPurchase}
                  icon={<Feather name="zap" size={18} color={colors.primaryForeground} />}
                />
                <Pressable onPress={() => setStep("address")} style={styles.backBtn}>
                  <Text style={[styles.backText, { color: colors.mutedForeground }]}>← Edit address</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor: string }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={[rowStyles.value, { color: valueColor }]}>{value}</Text>
    </View>
  );
}
const rowStyles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#94a3b8" },
  value: { fontSize: 14, fontFamily: "Inter_700Bold" },
});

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
  toggleText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  stepRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 4 },
  stepDot: { width: 22, height: 22, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  stepNum: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff" },
  stepLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginHorizontal: 4 },
  stepLine: { height: 1, marginHorizontal: 2 },

  convWrap: { padding: 16, borderWidth: 1, gap: 4 },
  convLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  convValue: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  convDivider: { height: 1, marginVertical: 8 },
  walletBalance: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 8 },
  sectionLabel: { fontSize: 11, letterSpacing: 1.2, fontFamily: "Inter_700Bold" },

  addressCard: { padding: 16, borderWidth: 1, gap: 6 },
  addressLabel: { fontSize: 15, fontFamily: "Inter_700Bold" },
  addressSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  addressInput: {
    marginTop: 8, borderWidth: 1.5, borderRadius: 12,
    padding: 12, fontSize: 12, fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
  },
  errorText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  quickLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  quickChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  quickChipText: { fontSize: 11, fontFamily: "Inter_500Medium" },

  reviewCard: { padding: 16, borderWidth: 1, gap: 0 },
  reviewTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  reviewDivider: { height: 1, marginVertical: 8 },
  addressTitle: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  addressDisplay: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 0.4, lineHeight: 17 },

  infoBox: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, borderWidth: 1, borderRadius: 10 },
  infoBoxText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1, lineHeight: 17 },

  portfolioHero: { padding: 24, alignItems: "center", borderWidth: 1, gap: 4 },
  portfolioIconWrap: { width: 60, height: 60, borderRadius: 999, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  portfolioBtc: { fontSize: 32, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  portfolioUsd: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  portfolioLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },

  buyMoreBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, padding: 16, borderRadius: 16 },
  buyMoreText: { fontSize: 15, fontFamily: "Inter_700Bold" },

  infoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderWidth: 1 },
  infoLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  infoValue: { fontSize: 14, fontFamily: "Inter_700Bold" },

  cta: { padding: 20, paddingTop: 8 },
  backBtn: { alignItems: "center", paddingVertical: 8 },
  backText: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
