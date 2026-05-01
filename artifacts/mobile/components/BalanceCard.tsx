import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { formatBalance } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

interface Props {
  balance: number;
  cardLast4?: string;
  ownerName?: string;
}

export function BalanceCard({ balance, cardLast4 = "4242", ownerName }: Props) {
  const colors = useColors();
  const { whole, decimal } = formatBalance(balance);

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, { borderRadius: colors.radius + 4 }]}
    >
      <View style={styles.headerRow}>
        <View style={styles.brandRow}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.brandLogo}
              contentFit="contain"
            />
          </View>
          <View>
            <Text style={styles.brand}>PAY REVIEW</Text>
            <Text style={styles.brandSub}>SECURE BANKING</Text>
          </View>
        </View>
        <View style={styles.shieldBadge}>
          <Feather name="shield" size={14} color="#f5b800" />
          <Text style={styles.shieldText}>Insured</Text>
        </View>
      </View>

      <View style={styles.balanceWrap}>
        <Text style={styles.label}>Available balance</Text>
        <View style={styles.amountRow}>
          <Text style={styles.dollar}>$</Text>
          <Text style={styles.amount}>{whole}</Text>
          <Text style={styles.amountDecimal}>.{decimal}</Text>
        </View>
        <View style={styles.deltaRow}>
          <Feather name="trending-up" size={12} color="#34d399" />
          <Text style={styles.deltaText}>+2.4% this month</Text>
        </View>
      </View>

      <View style={styles.footerRow}>
        <View>
          {ownerName && (
            <Text style={styles.ownerName}>{ownerName.toUpperCase()}</Text>
          )}
          <Text style={styles.cardNum}>•••• •••• •••• {cardLast4}</Text>
        </View>
        <Text style={styles.cardNetwork}>VISA</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 22,
    overflow: "hidden",
    minHeight: 220,
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoContainer: {
    width: 36,
    height: 40,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  brandLogo: {
    width: 32,
    height: 36,
  },
  brand: {
    color: "#ffffff",
    fontSize: 13,
    letterSpacing: 1.6,
    fontFamily: "Inter_700Bold",
  },
  brandSub: {
    color: "#f5b800",
    fontSize: 9,
    letterSpacing: 1.4,
    marginTop: 1,
    fontFamily: "Inter_600SemiBold",
  },
  shieldBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(245, 184, 0, 0.12)",
    borderColor: "rgba(245, 184, 0, 0.4)",
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  shieldText: {
    color: "#f5b800",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  balanceWrap: { marginTop: 18 },
  label: {
    color: "rgba(232, 238, 252, 0.7)",
    fontSize: 12,
    letterSpacing: 0.4,
    fontFamily: "Inter_500Medium",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: 6,
  },
  dollar: {
    color: "#ffffff",
    fontSize: 22,
    fontFamily: "Inter_500Medium",
    marginRight: 2,
    paddingBottom: 8,
  },
  amount: {
    color: "#ffffff",
    fontSize: 42,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  amountDecimal: {
    color: "rgba(232, 238, 252, 0.7)",
    fontSize: 22,
    fontFamily: "Inter_600SemiBold",
    paddingBottom: 8,
  },
  deltaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  deltaText: {
    color: "#34d399",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },
  ownerName: {
    color: "rgba(232,238,252,0.9)",
    fontSize: 10,
    letterSpacing: 1.4,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  cardNum: {
    color: "rgba(232, 238, 252, 0.85)",
    fontSize: 14,
    letterSpacing: 2,
    fontFamily: "Inter_500Medium",
  },
  cardNetwork: {
    color: "#ffffff",
    fontSize: 14,
    fontStyle: "italic",
    letterSpacing: 1,
    fontFamily: "Inter_700Bold",
  },
});
