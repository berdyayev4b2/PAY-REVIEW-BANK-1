import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

interface Row {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  toggle?: boolean;
}

export default function Profile() {
  const colors = useColors();
  const { balance, transactions, resetWallet } = useWallet();
  const [biometric, setBiometric] = React.useState(true);
  const [notifications, setNotifications] = React.useState(true);

  const accountRows: Row[] = [
    { icon: "user", label: "Account details", value: "John Doe" },
    { icon: "credit-card", label: "Linked card", value: "Visa •• 4242" },
    { icon: "globe", label: "Verified region", value: "United States" },
    { icon: "shield", label: "KYC status", value: "Approved" },
  ];

  const securityRows: Row[] = [
    { icon: "lock", label: "Biometric unlock", toggle: true },
    { icon: "bell", label: "Push notifications", toggle: true },
    { icon: "key", label: "Change passcode" },
    { icon: "alert-triangle", label: "Report suspicious activity" },
  ];

  const reset = () => {
    Alert.alert(
      "Reset wallet?",
      "This clears stored balance, transactions, and onboarding state.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
             void resetWallet();
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Image
              source={require("../../assets/images/logo.png")}
              style={styles.logo}
              contentFit="contain"
            />
          </View>

          <View
            style={[
              styles.profileCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius + 4,
              },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>JD</Text>
            </View>
            <Text style={[styles.name, { color: colors.foreground }]}>John Doe</Text>
            <Text style={[styles.handle, { color: colors.mutedForeground }]}>
              @johndoe • Member since 2024
            </Text>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: colors.foreground }]}>
                  {formatCurrency(balance)}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  Balance
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: colors.foreground }]}>
                  {transactions.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  Transactions
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.stat}>
                <View style={styles.tierRow}>
                  <Feather name="star" size={14} color={colors.accent} />
                  <Text style={[styles.statValue, { color: colors.accent }]}>Gold</Text>
                </View>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  Tier
                </Text>
              </View>
            </View>
          </View>

          <Section title="Account">
            {accountRows.map((row, i) => (
              <SettingsRow
                key={row.label}
                row={row}
                isLast={i === accountRows.length - 1}
              />
            ))}
          </Section>

          <Section title="Security">
            {securityRows.map((row, i) => {
              if (row.label === "Biometric unlock") {
                return (
                  <SettingsRow
                    key={row.label}
                    row={{ ...row, value: undefined }}
                    isLast={i === securityRows.length - 1}
                    rightAccessory={
                      <Switch
                        value={biometric}
                        onValueChange={setBiometric}
                        trackColor={{ false: colors.border, true: colors.primary }}
                        thumbColor="#ffffff"
                      />
                    }
                  />
                );
              }
              if (row.label === "Push notifications") {
                return (
                  <SettingsRow
                    key={row.label}
                    row={{ ...row, value: undefined }}
                    isLast={i === securityRows.length - 1}
                    rightAccessory={
                      <Switch
                        value={notifications}
                        onValueChange={setNotifications}
                        trackColor={{ false: colors.border, true: colors.primary }}
                        thumbColor="#ffffff"
                      />
                    }
                  />
                );
              }
              return (
                <SettingsRow
                  key={row.label}
                  row={row}
                  isLast={i === securityRows.length - 1}
                />
              );
            })}
          </Section>

          <Pressable
            onPress={reset}
            style={[
              styles.dangerBtn,
              {
                backgroundColor: colors.card,
                borderColor: "rgba(248, 113, 113, 0.4)",
                borderRadius: colors.radius,
              },
            ]}
          >
            <Feather name="rotate-ccw" size={16} color={colors.destructive} />
            <Text style={[styles.dangerText, { color: colors.destructive }]}>
              Reset demo wallet
            </Text>
          </Pressable>

          <Text style={[styles.footer, { color: colors.mutedForeground }]}>
            Pay Review Secure Banking • v1.0.0
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
        {title.toUpperCase()}
      </Text>
      <View
        style={[
          styles.sectionInner,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

function SettingsRow({
  row,
  isLast,
  rightAccessory,
}: {
  row: Row;
  isLast: boolean;
  rightAccessory?: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={row.onPress}
      style={({ pressed }) => [
        styles.settingsRow,
        {
          borderBottomColor: colors.border,
          borderBottomWidth: isLast ? 0 : 1,
          opacity: pressed && row.onPress ? 0.7 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.settingsIcon,
          { backgroundColor: "rgba(42, 127, 255, 0.12)" },
        ]}
      >
        <Feather name={row.icon} size={16} color={colors.primary} />
      </View>
      <Text style={[styles.settingsLabel, { color: colors.foreground }]}>{row.label}</Text>
      {rightAccessory ?? (
        <View style={styles.rightWrap}>
          {row.value && (
            <Text style={[styles.settingsValue, { color: colors.mutedForeground }]}>
              {row.value}
            </Text>
          )}
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 20, paddingBottom: 60 },
  header: { alignItems: "center", marginBottom: 4 },
  logo: { width: 180, height: 50 },
  profileCard: {
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    gap: 6,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  avatarText: { color: "#ffffff", fontSize: 24, fontFamily: "Inter_700Bold" },
  name: { fontSize: 20, fontFamily: "Inter_700Bold" },
  handle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    width: "100%",
  },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  statValue: { fontSize: 15, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  tierRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  divider: { width: 1, height: 28 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 11, letterSpacing: 1.2, fontFamily: "Inter_700Bold" },
  sectionInner: { borderWidth: 1, overflow: "hidden" },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  settingsIcon: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  rightWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  settingsValue: { fontSize: 13, fontFamily: "Inter_400Regular" },
  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
  },
  dangerText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  footer: { textAlign: "center", fontSize: 11, fontFamily: "Inter_400Regular" },
});
