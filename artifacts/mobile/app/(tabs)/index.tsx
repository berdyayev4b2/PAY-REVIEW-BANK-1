import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BalanceCard } from "@/components/BalanceCard";
import { QuickActions, type QuickActionKey } from "@/components/QuickActions";
import { TransactionRow } from "@/components/TransactionRow";
import { CONTACTS, useWallet } from "@/contexts/WalletContext";
import { useColors } from "@/hooks/useColors";

export default function Home() {
  const colors = useColors();
  const { balance, transactions } = useWallet();

  const handleAction = (key: QuickActionKey) => {
    if (key === "topup") router.push("/add-funds");
    else if (key === "send") router.push("/(tabs)/send");
    else if (key === "request") router.push("/(tabs)/send?mode=request");
    else router.push("/(tabs)/activity");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image
              source={require("../../assets/images/icon.png")}
              style={styles.logo}
              contentFit="contain"
            />
            <View>
              <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
                Welcome back
              </Text>
              <Text style={[styles.name, { color: colors.foreground }]}>John Doe</Text>
            </View>
          </View>
          <Pressable
            style={[
              styles.bell,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Feather name="bell" size={18} color={colors.foreground} />
            <View style={[styles.dot, { backgroundColor: colors.accent }]} />
          </Pressable>
        </View>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <BalanceCard balance={balance} />

        <View style={styles.section}>
          <QuickActions onPress={handleAction} />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Beneficiaries
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/send")}>
              <Text style={[styles.sectionLink, { color: colors.primary }]}>View all</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.beneficiaryRow}>
              {CONTACTS.slice(0, 6).map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push(`/(tabs)/send?contactId=${c.id}`)}
                  style={styles.beneficiary}
                >
                  <View style={[styles.avatar, { backgroundColor: c.color }]}>
                    <Text style={styles.avatarText}>{c.initials}</Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[styles.beneficiaryName, { color: colors.foreground }]}
                  >
                    {c.name.split(" ")[0]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Recent transactions
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/activity")}>
              <Text style={[styles.sectionLink, { color: colors.primary }]}>View all</Text>
            </Pressable>
          </View>
          <View style={{ gap: 8 }}>
            {transactions.slice(0, 5).map((tx) => (
              <TransactionRow key={tx.id} tx={tx} />
            ))}
          </View>
        </View>

        <View style={[styles.security, { borderColor: colors.border }]}>
          <Feather name="shield" size={14} color={colors.accent} />
          <Text style={[styles.securityText, { color: colors.mutedForeground }]}>
            Bank-grade encryption • FDIC compliant
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: { width: 38, height: 38, borderRadius: 10 },
  greeting: { fontSize: 12, fontFamily: "Inter_400Regular" },
  name: { fontSize: 17, fontFamily: "Inter_700Bold", marginTop: 2 },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    position: "absolute",
    top: 9,
    right: 10,
  },
  content: { paddingHorizontal: 20, paddingBottom: 40, gap: 24 },
  section: { gap: 12 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  sectionLink: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  beneficiaryRow: { flexDirection: "row", gap: 16, paddingRight: 8 },
  beneficiary: { alignItems: "center", gap: 6, width: 64 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  beneficiaryName: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  security: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderTopWidth: 1,
    paddingTop: 16,
    marginTop: 8,
  },
  securityText: { fontSize: 11, fontFamily: "Inter_500Medium" },
});
