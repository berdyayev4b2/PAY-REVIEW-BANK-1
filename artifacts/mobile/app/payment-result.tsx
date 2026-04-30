import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

export default function PaymentResult() {
  const colors = useColors();
  const params = useLocalSearchParams<{ status?: string; amount?: string }>();
  const success = params.status === "success";
  const amount = params.amount ? Number(params.amount) : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={styles.body}>
        <View style={styles.center}>
          <View
            style={[
              styles.icon,
              {
                backgroundColor: success ? colors.success : colors.muted,
              },
            ]}
          >
            <Feather
              name={success ? "check" : "x"}
              size={42}
              color={success ? "#06150f" : colors.foreground}
            />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {success ? "Payment received" : "Payment cancelled"}
          </Text>
          {success && amount > 0 && (
            <Text style={[styles.amount, { color: colors.primary }]}>
              +{formatCurrency(amount)}
            </Text>
          )}
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>
            {success
              ? "Your funds have been added to your Pay Review wallet."
              : "No charge was made. You can try again from the wallet."}
          </Text>
        </View>
        <View style={styles.cta}>
          <Button
            label={success ? "Back to wallet" : "Try again"}
            onPress={() => {
              if (success) router.dismissAll();
              else router.replace("/add-funds");
            }}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1, padding: 20, justifyContent: "space-between" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  icon: {
    width: 96,
    height: 96,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  amount: { fontSize: 32, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  sub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 24,
    marginTop: 4,
    lineHeight: 20,
  },
  cta: { paddingHorizontal: 4 },
});
