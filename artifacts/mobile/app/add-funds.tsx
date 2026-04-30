import { Feather } from "@expo/vector-icons";
import { useCreateCheckoutSession } from "@workspace/api-client-react";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AmountKeypad } from "@/components/AmountKeypad";
import { Button } from "@/components/Button";
import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

const PRESETS = [25_00, 50_00, 100_00, 250_00];

export default function AddFunds() {
  const colors = useColors();
  const { addFunds } = useWallet();
  const [amount, setAmount] = useState("50");
  const checkout = useCreateCheckoutSession();

  const cents = Math.round(parseFloat(amount || "0") * 100) || 0;

  const start = async () => {
    if (cents < 50) {
      Alert.alert("Minimum is $0.50", "Enter an amount of at least $0.50.");
      return;
    }
    try {
      const returnUrl = Linking.createURL("/payment-result");
      const result = await checkout.mutateAsync({
        data: { amount: cents, returnUrl },
      });
      const browserResult = await WebBrowser.openAuthSessionAsync(
        result.url,
        returnUrl,
      );
      if (browserResult.type === "success" && browserResult.url) {
        const parsed = Linking.parse(browserResult.url);
        const status = parsed.queryParams?.status;
        const sessionId = parsed.queryParams?.session_id;
        if (status === "success" && typeof sessionId === "string") {
          const session = await fetchSessionById(sessionId);
          const credited = session?.paid ? session.amount : cents;
          addFunds(credited, "Stripe top-up");
          router.replace({
            pathname: "/payment-result",
            params: { status: "success", amount: String(credited) },
          });
        } else {
          router.replace({
            pathname: "/payment-result",
            params: { status: "cancel" },
          });
        }
      } else if (browserResult.type === "cancel" || browserResult.type === "dismiss") {
        // user closed the sheet
      }
    } catch (err) {
      Alert.alert("Could not start payment", String(err));
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View
            style={[
              styles.hero,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius + 4,
              },
            ]}
          >
            <View style={[styles.heroIcon, { backgroundColor: "rgba(245, 184, 0, 0.18)" }]}>
              <Feather name="plus" size={22} color={colors.accent} />
            </View>
            <Text style={[styles.heroLabel, { color: colors.mutedForeground }]}>
              Adding to your wallet
            </Text>
            <Text style={[styles.heroValue, { color: colors.foreground }]}>
              {formatCurrency(cents)}
            </Text>
            <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
              Funds settle instantly after card authorization.
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            QUICK AMOUNTS
          </Text>
          <View style={styles.presets}>
            {PRESETS.map((p) => {
              const dollars = (p / 100).toString();
              const active = amount === dollars;
              return (
                <Pressable
                  key={p}
                  onPress={() => setAmount(dollars)}
                  style={[
                    styles.preset,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.presetText,
                      {
                        color: active
                          ? colors.primaryForeground
                          : colors.foreground,
                      },
                    ]}
                  >
                    {formatCurrency(p)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            CUSTOM AMOUNT
          </Text>
          <AmountKeypad value={amount} onChange={setAmount} />
        </ScrollView>

        <View style={styles.footer}>
          <View style={[styles.secure, { borderColor: colors.border }]}>
            <Feather name="lock" size={12} color={colors.mutedForeground} />
            <Text style={[styles.secureText, { color: colors.mutedForeground }]}>
              Payments processed securely by Stripe • Use 4242 4242 4242 4242 for tests
            </Text>
          </View>
          <Button
            label={`Add ${formatCurrency(cents)}`}
            onPress={start}
            loading={checkout.isPending}
            disabled={cents < 50}
            icon={<Feather name="credit-card" size={18} color={colors.primaryForeground} />}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

async function fetchSessionById(
  id: string,
): Promise<{ paid: boolean; amount: number } | null> {
  try {
    const apiDomain = process.env.EXPO_PUBLIC_DOMAIN;
    const base = apiDomain ? `https://${apiDomain}` : "";
    const res = await fetch(`${base}/api/payments/session/${encodeURIComponent(id)}`);
    if (!res.ok) return null;
    return (await res.json()) as { paid: boolean; amount: number };
  } catch {
    return null;
  }
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, gap: 16 },
  hero: {
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    gap: 6,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  heroLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  heroValue: {
    fontSize: 44,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
    marginVertical: 2,
  },
  heroSub: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 1.2,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
  },
  presets: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  preset: {
    flexBasis: "47.5%",
    flexGrow: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
  },
  presetText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  footer: { padding: 20, gap: 10 },
  secure: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  secureText: { fontSize: 11, fontFamily: "Inter_500Medium", flexShrink: 1 },
});
