import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getInitials, useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

export default function Profile() {
  const colors = useColors();
  const { user, updateProfile, signOut } = useAuth();
  const { balance, transactions, resetWallet } = useWallet();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [biometric, setBiometric] = useState(true);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone);
    }
  }, [user]);

  const saveProfile = async () => {
    await updateProfile({ name: name.trim(), email: email.trim(), phone: phone.trim() });
    setEditing(false);
  };

  const handleSignOut = () => {
    Alert.alert(
      "Sign out",
      "Are you sure you want to sign out of Pay Review?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out",
          style: "destructive",
          onPress: async () => {
            await signOut();
            router.replace("/login");
          },
        },
      ],
    );
  };

  const handleReset = () => {
    Alert.alert(
      "Reset wallet data?",
      "This resets your balance and transaction history back to defaults.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => resetWallet(),
        },
      ],
    );
  };

  const initials = getInitials(user?.name ?? "U");

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Logo */}
          <View style={styles.logoWrap}>
            <Image source={require("../../assets/images/logo.png")} style={styles.logo} contentFit="contain" />
          </View>

          {/* Profile Card */}
          <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius + 4 }]}>
            <View style={[styles.avatar, { backgroundColor: user?.avatarColor ?? colors.primary }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>

            {editing ? (
              <View style={styles.editFields}>
                <EditField label="Full Name" value={name} onChange={setName} icon="user" />
                <EditField label="Email" value={email} onChange={setEmail} icon="mail" keyboardType="email-address" />
                <EditField label="Phone" value={phone} onChange={setPhone} icon="phone" keyboardType="phone-pad" />
                <View style={styles.editActions}>
                  <Pressable
                    onPress={() => setEditing(false)}
                    style={[styles.editBtn, { backgroundColor: colors.secondary, borderRadius: colors.radius - 4 }]}
                  >
                    <Text style={[styles.editBtnText, { color: colors.foreground }]}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={saveProfile}
                    style={[styles.editBtn, { backgroundColor: colors.primary, borderRadius: colors.radius - 4 }]}
                  >
                    <Text style={[styles.editBtnText, { color: colors.primaryForeground }]}>Save</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <>
                <Text style={[styles.profileName, { color: colors.foreground }]}>{user?.name ?? "User"}</Text>
                <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
                {user?.phone ? (
                  <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>{user.phone}</Text>
                ) : null}
                <Text style={[styles.memberSince, { color: colors.mutedForeground }]}>
                  Member since {user?.memberSince ?? "2024"}
                </Text>

                <View style={styles.statsRow}>
                  <StatBox label="Balance" value={formatCurrency(balance)} />
                  <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                  <StatBox label="Transactions" value={String(transactions.length)} />
                  <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                  <StatBox label="Tier" value="Gold" accent={colors.accent} />
                </View>

                <Pressable
                  onPress={() => setEditing(true)}
                  style={[styles.editProfileBtn, { backgroundColor: colors.primary, borderRadius: colors.radius - 4 }]}
                >
                  <Feather name="edit-2" size={14} color={colors.primaryForeground} />
                  <Text style={[styles.editProfileBtnText, { color: colors.primaryForeground }]}>Edit Profile</Text>
                </Pressable>
              </>
            )}
          </View>

          {/* KYC */}
          <SettingSection title="Identity & Compliance">
            <SettingRow
              icon="user-check"
              label="KYC Verification"
              value="Verified"
              valueColor={colors.success}
              onPress={() => router.push("/kyc")}
            />
            <SettingRow
              icon="shield"
              label="Security Level"
              value="High"
              valueColor={colors.success}
              last
            />
          </SettingSection>

          {/* Security */}
          <SettingSection title="Security">
            <SettingRow
              icon="lock"
              label="Biometric Unlock"
              rightAccessory={
                <Switch
                  value={biometric}
                  onValueChange={setBiometric}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              }
            />
            <SettingRow
              icon="bell"
              label="Push Notifications"
              rightAccessory={
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              }
            />
            <SettingRow
              icon="key"
              label="Change PIN / Passcode"
              onPress={() => Alert.alert("Coming soon", "PIN management is coming in the next update.")}
              last
            />
          </SettingSection>

          {/* Notifications */}
          <SettingSection title="Alerts">
            <SettingRow
              icon="bell"
              label="Notification Center"
              onPress={() => router.push("/notifications")}
              last
            />
          </SettingSection>

          {/* Support */}
          <SettingSection title="Support">
            <SettingRow icon="help-circle" label="Help & FAQ" onPress={() => {}} />
            <SettingRow icon="phone" label="24/7 Support" value="Available" last />
          </SettingSection>

          {/* Account Actions */}
          <Pressable
            onPress={handleSignOut}
            style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
          >
            <Feather name="log-out" size={18} color={colors.destructive} />
            <Text style={[styles.actionBtnText, { color: colors.destructive }]}>Sign Out</Text>
          </Pressable>

          <Pressable
            onPress={handleReset}
            style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: "rgba(248,113,113,0.3)", borderRadius: colors.radius }]}
          >
            <Feather name="rotate-ccw" size={16} color={colors.mutedForeground} />
            <Text style={[styles.actionBtnText, { color: colors.mutedForeground }]}>Reset Wallet Data</Text>
          </Pressable>

          <Text style={[styles.footer, { color: colors.mutedForeground }]}>
            Pay Review Secure Banking v1.0.0{"\n"}All transactions are simulated. Not real money.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function EditField({
  label, value, onChange, icon, keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  icon: keyof typeof Feather.glyphMap;
  keyboardType?: "email-address" | "phone-pad" | "default";
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ color: colors.mutedForeground, fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.6 }}>{label.toUpperCase()}</Text>
      <View style={[{ flexDirection: "row", alignItems: "center", backgroundColor: colors.input, borderColor: colors.border, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, gap: 8 }]}>
        <Feather name={icon} size={15} color={colors.mutedForeground} />
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType={keyboardType ?? "default"}
          autoCapitalize="none"
          style={{ flex: 1, color: colors.foreground, fontSize: 14, fontFamily: "Inter_400Regular" }}
        />
      </View>
    </View>
  );
}

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: colors.mutedForeground, fontSize: 11, letterSpacing: 1.2, fontFamily: "Inter_700Bold" }}>
        {title.toUpperCase()}
      </Text>
      <View style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: colors.radius, overflow: "hidden" }}>
        {children}
      </View>
    </View>
  );
}

function SettingRow({
  icon, label, value, valueColor, onPress, rightAccessory, last,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  valueColor?: string;
  onPress?: () => void;
  rightAccessory?: React.ReactNode;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{
        flexDirection: "row" as const, alignItems: "center" as const,
        padding: 14, gap: 12,
        borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border,
        opacity: pressed && onPress ? 0.7 : 1,
      }]}
    >
      <View style={{ width: 32, height: 32, borderRadius: 999, backgroundColor: "rgba(42,127,255,0.12)", alignItems: "center", justifyContent: "center" }}>
        <Feather name={icon} size={15} color={colors.primary} />
      </View>
      <Text style={{ flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", color: colors.foreground }}>{label}</Text>
      {rightAccessory ?? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {value && <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: valueColor ?? colors.mutedForeground }}>{value}</Text>}
          {onPress && <Feather name="chevron-right" size={16} color={colors.mutedForeground} />}
        </View>
      )}
    </Pressable>
  );
}

function StatBox({ label, value, accent }: { label: string; value: string; accent?: string }) {
  const colors = useColors();
  return (
    <View style={{ flex: 1, alignItems: "center", gap: 3 }}>
      <Text style={{ fontSize: 14, fontFamily: "Inter_700Bold", color: accent ?? colors.foreground }}>{value}</Text>
      <Text style={{ fontSize: 11, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, gap: 18, paddingBottom: 60 },
  logoWrap: { alignItems: "center" },
  logo: { width: 180, height: 48 },
  profileCard: { padding: 20, alignItems: "center", borderWidth: 1, gap: 8 },
  avatar: { width: 76, height: 76, borderRadius: 999, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  avatarText: { color: "#fff", fontSize: 26, fontFamily: "Inter_700Bold" },
  profileName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  profileEmail: { fontSize: 13, fontFamily: "Inter_400Regular" },
  memberSince: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statsRow: { flexDirection: "row", alignItems: "center", width: "100%", marginTop: 12 },
  statDivider: { width: 1, height: 28 },
  editProfileBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 20, paddingVertical: 10, marginTop: 8,
  },
  editProfileBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  editFields: { width: "100%", gap: 12 },
  editActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  editBtn: { flex: 1, paddingVertical: 12, alignItems: "center" },
  editBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  actionBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, paddingVertical: 14, borderWidth: 1,
  },
  actionBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  footer: { textAlign: "center", fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
