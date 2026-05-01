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
import { getGreeting, getInitials, useAuth } from "@/contexts/AuthContext";
import { CONTACTS, useWallet } from "@/contexts/WalletContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { useColors } from "@/hooks/useColors";

const SERVICES = [
  { key: "bitcoin", label: "Bitcoin", icon: "zap" as const, color: "#f5b800", sub: "Buy & sell BTC" },
  { key: "loan", label: "Loan", icon: "dollar-sign" as const, color: "#34d399", sub: "Apply instantly" },
  { key: "tax", label: "Tax Center", icon: "file-text" as const, color: "#a78bfa", sub: "Filings & docs" },
  { key: "bills", label: "Pay Bills", icon: "credit-card" as const, color: "#f472b6", sub: "Utilities & more" },
];

export default function Home() {
  const colors = useColors();
  const { balance, transactions } = useWallet();
  const { user } = useAuth();

  const { unseenCount, connected } = useNotifications();
  const greeting = getGreeting();
  const name = user?.name ?? "User";
  const initials = getInitials(name);

  const handleAction = (key: QuickActionKey) => {
    if (key === "topup") router.push("/add-funds");
    else if (key === "send") router.push("/(tabs)/send");
    else if (key === "request") router.push({ pathname: "/(tabs)/send", params: { mode: "request" } });
    else router.push("/(tabs)/activity");
  };

  const handleService = (key: string) => {
    if (key === "bitcoin") router.push("/bitcoin");
    else if (key === "loan") router.push("/loan");
    else if (key === "tax") router.push("/tax");
    else router.push("/(tabs)/send");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={[styles.avatarSmall, { backgroundColor: user?.avatarColor ?? colors.primary }]}>
              <Text style={styles.avatarSmallText}>{initials}</Text>
            </View>
            <View>
              <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
                {greeting},
              </Text>
              <Text style={[styles.name, { color: colors.foreground }]}>{name}</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Pressable
              onPress={() => router.push("/notifications")}
              style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Feather name="bell" size={18} color={colors.foreground} />
              {unseenCount > 0 && (
                <View style={[styles.badge, { backgroundColor: colors.destructive }]}>
                  <Text style={styles.badgeText}>
                    {unseenCount > 9 ? "9+" : String(unseenCount)}
                  </Text>
                </View>
              )}
              {unseenCount === 0 && connected && (
                <View style={[styles.dot, { backgroundColor: colors.success }]} />
              )}
            </Pressable>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BalanceCard balance={balance} ownerName={name} />

        <View style={styles.section}>
          <QuickActions onPress={handleAction} />
        </View>

        {/* Services */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Financial Services</Text>
          <View style={styles.servicesGrid}>
            {SERVICES.map((s) => (
              <Pressable
                key={s.key}
                onPress={() => handleService(s.key)}
                style={({ pressed }) => [
                  styles.serviceCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <View style={[styles.serviceIcon, { backgroundColor: s.color + "22" }]}>
                  <Feather name={s.icon} size={22} color={s.color} />
                </View>
                <Text style={[styles.serviceLabel, { color: colors.foreground }]}>{s.label}</Text>
                <Text style={[styles.serviceSub, { color: colors.mutedForeground }]}>{s.sub}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Payment Networks */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Send Via Network</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.networkRow}>
              {[
                { label: "Bank Transfer", icon: "building-2", color: "#2a7fff", key: "bank" },
                { label: "Cash App", icon: "smartphone", color: "#34d399", key: "cashapp" },
                { label: "Chime", icon: "zap", color: "#f5b800", key: "chime" },
                { label: "PayPal", icon: "globe", color: "#a78bfa", key: "paypal" },
              ].map((n) => (
                <Pressable
                  key={n.key}
                  onPress={() => router.push({ pathname: "/(tabs)/send", params: { network: n.key } })}
                  style={[
                    styles.networkCard,
                    { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
                  ]}
                >
                  <View style={[styles.networkIcon, { backgroundColor: n.color + "22" }]}>
                    <Feather name="send" size={18} color={n.color} />
                  </View>
                  <Text style={[styles.networkLabel, { color: colors.foreground }]}>{n.label}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Beneficiaries */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Beneficiaries</Text>
            <Pressable onPress={() => router.push("/(tabs)/send")}>
              <Text style={[styles.sectionLink, { color: colors.primary }]}>View all</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.beneficiaryRow}>
              {CONTACTS.slice(0, 6).map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push({ pathname: "/(tabs)/send", params: { contactId: c.id } })}
                  style={styles.beneficiary}
                >
                  <View style={[styles.avatar, { backgroundColor: c.color }]}>
                    <Text style={styles.avatarText}>{c.initials}</Text>
                  </View>
                  <Text numberOfLines={1} style={[styles.beneficiaryName, { color: colors.foreground }]}>
                    {c.name.split(" ")[0]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Transactions</Text>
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

        {/* KYC Banner */}
        <Pressable
          onPress={() => router.push("/kyc")}
          style={[styles.kycBanner, { backgroundColor: colors.card, borderColor: colors.accent + "60", borderRadius: colors.radius }]}
        >
          <View style={[styles.kycIcon, { backgroundColor: colors.accent + "20" }]}>
            <Feather name="user-check" size={20} color={colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.kycTitle, { color: colors.foreground }]}>Complete your KYC</Text>
            <Text style={[styles.kycSub, { color: colors.mutedForeground }]}>
              Verify your identity to unlock all features
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>

        <View style={[styles.security, { borderColor: colors.border }]}>
          <Feather name="shield" size={14} color={colors.accent} />
          <Text style={[styles.securityText, { color: colors.mutedForeground }]}>
            PAY REVIEW BANKING • All transactions simulated • Not real money
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatarSmall: {
    width: 40, height: 40, borderRadius: 999,
    alignItems: "center", justifyContent: "center",
  },
  avatarSmallText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  greeting: { fontSize: 12, fontFamily: "Inter_400Regular" },
  name: { fontSize: 17, fontFamily: "Inter_700Bold", marginTop: 1 },
  headerRight: { flexDirection: "row", gap: 10 },
  iconBtn: {
    width: 40, height: 40, borderRadius: 999,
    alignItems: "center", justifyContent: "center", borderWidth: 1,
  },
  dot: {
    width: 8, height: 8, borderRadius: 999,
    position: "absolute", top: 6, right: 6,
  },
  badge: {
    position: "absolute", top: 4, right: 4,
    minWidth: 16, height: 16, borderRadius: 999,
    alignItems: "center", justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 20, paddingBottom: 40, gap: 24 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  sectionLink: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  servicesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  serviceCard: {
    width: "47.5%", padding: 16, borderWidth: 1, gap: 8, alignItems: "flex-start",
  },
  serviceIcon: {
    width: 44, height: 44, borderRadius: 999,
    alignItems: "center", justifyContent: "center",
  },
  serviceLabel: { fontSize: 14, fontFamily: "Inter_700Bold" },
  serviceSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  networkRow: { flexDirection: "row", gap: 10, paddingRight: 8 },
  networkCard: {
    width: 110, padding: 14, borderWidth: 1,
    alignItems: "center", gap: 8,
  },
  networkIcon: {
    width: 44, height: 44, borderRadius: 999,
    alignItems: "center", justifyContent: "center",
  },
  networkLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  beneficiaryRow: { flexDirection: "row", gap: 16, paddingRight: 8 },
  beneficiary: { alignItems: "center", gap: 6, width: 64 },
  avatar: {
    width: 56, height: 56, borderRadius: 999,
    alignItems: "center", justifyContent: "center",
  },
  avatarText: { color: "#ffffff", fontSize: 16, fontFamily: "Inter_700Bold" },
  beneficiaryName: { fontSize: 12, fontFamily: "Inter_500Medium" },
  kycBanner: {
    flexDirection: "row", alignItems: "center", padding: 14,
    borderWidth: 1, gap: 12,
  },
  kycIcon: {
    width: 44, height: 44, borderRadius: 999,
    alignItems: "center", justifyContent: "center",
  },
  kycTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  kycSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  security: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, borderTopWidth: 1, paddingTop: 16, marginTop: 8,
  },
  securityText: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center", flex: 1 },
});
