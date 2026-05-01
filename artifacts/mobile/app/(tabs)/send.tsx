import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AmountKeypad } from "@/components/AmountKeypad";
import { Button } from "@/components/Button";
import { CONTACTS, useWallet, type Contact } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

const NETWORKS = [
  { key: "bank", label: "Bank Transfer", icon: "building-2" as const, color: "#2a7fff" },
  { key: "cashapp", label: "Cash App", icon: "smartphone" as const, color: "#34d399" },
  { key: "chime", label: "Chime", icon: "zap" as const, color: "#f5b800" },
  { key: "paypal", label: "PayPal", icon: "globe" as const, color: "#a78bfa" },
  { key: "wallet", label: "Pay Review Wallet", icon: "credit-card" as const, color: "#2a7fff" },
];

export default function Send() {
  const colors = useColors();
  const params = useLocalSearchParams<{ mode?: string; contactId?: string; network?: string }>();
  const { balance, sendMoney, requestMoney } = useWallet();

  const [step, setStep] = useState<"network" | "contact" | "amount">(
    params.network ? "contact" : "network",
  );
  const [mode, setMode] = useState<"send" | "request">(params.mode === "request" ? "request" : "send");
  const [network, setNetwork] = useState<string>(params.network ?? "wallet");
  const [selected, setSelected] = useState<Contact | null>(
    CONTACTS.find((c) => c.id === params.contactId) ?? null,
  );
  const [amount, setAmount] = useState("0");
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => CONTACTS.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.handle.toLowerCase().includes(search.toLowerCase())
    ),
    [search],
  );
  const cents = Math.round(parseFloat(amount || "0") * 100) || 0;
  const networkLabel = NETWORKS.find((n) => n.key === network)?.label ?? "Pay Review Wallet";

  const submit = () => {
    if (!selected) { Alert.alert("Pick a contact"); return; }
    if (cents <= 0) { Alert.alert("Enter an amount"); return; }
    if (mode === "send" && cents > balance) { Alert.alert("Insufficient funds", "Add funds to continue."); return; }
    if (mode === "send") sendMoney(selected, cents, note || undefined, networkLabel);
    else requestMoney(selected, cents, note || undefined);
    setSelected(null); setAmount("0"); setNote(""); setStep("network");
    Alert.alert(
      mode === "send" ? "Payment sent" : "Request sent",
      `${formatCurrency(cents)} ${mode === "send" ? "sent to" : "requested from"} ${selected.name} via ${networkLabel}.\n\nNote: This is a simulated transaction — no real funds transferred.`,
      [{ text: "OK", onPress: () => router.push("/(tabs)/activity") }],
    );
  };

  // Step 1: Choose network
  if (step === "network") {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>Send / Request</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Choose a payment network</Text>
          </View>
          <View style={[styles.modeToggle, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {(["send", "request"] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                style={[styles.modeBtn, { backgroundColor: mode === m ? colors.primary : "transparent", borderRadius: colors.radius - 4 }]}
              >
                <Text style={[styles.modeBtnText, { color: mode === m ? colors.primaryForeground : colors.foreground }]}>
                  {m === "send" ? "Send Money" : "Request Money"}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={[styles.sandboxBadge, { backgroundColor: "rgba(245,184,0,0.12)", borderColor: "rgba(245,184,0,0.4)" }]}>
            <Feather name="alert-triangle" size={12} color={colors.accent} />
            <Text style={[styles.sandboxText, { color: colors.accent }]}>
              SIMULATED TRANSFERS — No real money moves
            </Text>
          </View>

          <ScrollView contentContainerStyle={styles.networkList}>
            {NETWORKS.map((n) => (
              <Pressable
                key={n.key}
                onPress={() => { setNetwork(n.key); setStep("contact"); }}
                style={({ pressed }) => [styles.networkRow, {
                  backgroundColor: colors.card, borderColor: colors.border,
                  borderRadius: colors.radius, opacity: pressed ? 0.8 : 1,
                }]}
              >
                <View style={[styles.netIcon, { backgroundColor: n.color + "22" }]}>
                  <Feather name="send" size={20} color={n.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.netLabel, { color: colors.foreground }]}>{n.label}</Text>
                  <Text style={[styles.netSub, { color: colors.mutedForeground }]}>
                    {n.key === "wallet" ? "Internal transfer" : `Send via ${n.label}`}
                  </Text>
                </View>
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
              </Pressable>
            ))}
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Step 2: Choose contact
  if (step === "contact") {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
          <View style={styles.header}>
            <Pressable onPress={() => setStep("network")} style={styles.back}>
              <Feather name="arrow-left" size={22} color={colors.foreground} />
            </Pressable>
            <View>
              <Text style={[styles.title, { color: colors.foreground }]}>
                {mode === "send" ? "Send via" : "Request via"} {networkLabel}
              </Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Choose a beneficiary</Text>
            </View>
          </View>
          <View style={styles.searchWrap}>
            <Feather name="search" size={16} color={colors.mutedForeground} style={styles.searchIcon} />
            <TextInput
              value={search} onChangeText={setSearch}
              placeholder="Search beneficiaries"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, borderRadius: colors.radius }]}
            />
          </View>
          <ScrollView contentContainerStyle={styles.contactList}>
            {filtered.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => { setSelected(c); setStep("amount"); }}
                style={({ pressed }) => [styles.contactRow, {
                  backgroundColor: colors.card, borderColor: colors.border,
                  borderRadius: colors.radius, opacity: pressed ? 0.85 : 1,
                }]}
              >
                <View style={[styles.contactAvatar, { backgroundColor: c.color }]}>
                  <Text style={styles.contactAvatarText}>{c.initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.contactName, { color: colors.foreground }]}>{c.name}</Text>
                  <Text style={[styles.contactHandle, { color: colors.mutedForeground }]}>{c.handle}</Text>
                </View>
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
              </Pressable>
            ))}
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Step 3: Enter amount
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.amountHeader}>
          <Pressable onPress={() => setStep("contact")} style={styles.back}>
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          </Pressable>
          <View style={{ alignItems: "center" }}>
            <Text style={[{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground }]}>
              {mode === "send" ? "Sending to" : "Requesting from"} • {networkLabel}
            </Text>
            <Text style={[{ fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground, marginTop: 2 }]}>
              {selected?.name}
            </Text>
          </View>
          <View style={{ width: 32 }} />
        </View>

        <View style={styles.amountDisplay}>
          <Text style={[styles.amountValue, { color: colors.foreground }]}>{formatCurrency(cents)}</Text>
          <Text style={[styles.amountBalance, { color: colors.mutedForeground }]}>
            Balance {formatCurrency(balance)}
          </Text>
        </View>

        <View style={styles.noteWrap}>
          <TextInput
            value={note} onChangeText={setNote}
            placeholder="Add a note (optional)"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.noteInput, {
              backgroundColor: colors.card, color: colors.foreground,
              borderColor: colors.border, borderRadius: colors.radius,
            }]}
          />
        </View>

        <AmountKeypad value={amount} onChange={setAmount} />

        <View style={[styles.sandboxBadge, { backgroundColor: "rgba(245,184,0,0.12)", borderColor: "rgba(245,184,0,0.4)", marginHorizontal: 20 }]}>
          <Feather name="alert-triangle" size={11} color={colors.accent} />
          <Text style={[styles.sandboxText, { color: colors.accent }]}>SIMULATED — No real transfer occurs</Text>
        </View>

        <View style={styles.cta}>
          <Button
            label={mode === "send" ? `Send ${formatCurrency(cents)}` : `Request ${formatCurrency(cents)}`}
            onPress={submit}
            icon={<Feather name={mode === "send" ? "send" : "arrow-down-left"} size={18} color={colors.primaryForeground} />}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  back: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, marginTop: 2, fontFamily: "Inter_400Regular" },
  modeToggle: {
    flexDirection: "row", marginHorizontal: 20, padding: 4,
    borderRadius: 18, borderWidth: 1, gap: 4, marginBottom: 12,
  },
  modeBtn: { flex: 1, paddingVertical: 10, alignItems: "center" },
  modeBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  sandboxBadge: {
    flexDirection: "row", alignItems: "center", gap: 6,
    marginHorizontal: 20, paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderRadius: 8, marginBottom: 12,
  },
  sandboxText: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  networkList: { padding: 20, gap: 10 },
  networkRow: {
    flexDirection: "row", alignItems: "center", padding: 14,
    borderWidth: 1, gap: 12,
  },
  netIcon: { width: 44, height: 44, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  netLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  netSub: { fontSize: 12, marginTop: 2, fontFamily: "Inter_400Regular" },
  searchWrap: { paddingHorizontal: 20, marginBottom: 8, position: "relative" },
  searchIcon: { position: "absolute", left: 34, top: 14, zIndex: 1 },
  search: { paddingLeft: 38, paddingRight: 14, paddingVertical: 12, fontSize: 14, fontFamily: "Inter_400Regular", borderWidth: 1 },
  contactList: { padding: 20, gap: 8 },
  contactRow: { flexDirection: "row", alignItems: "center", padding: 12, borderWidth: 1, gap: 12 },
  contactAvatar: { width: 44, height: 44, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  contactAvatarText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  contactName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  contactHandle: { fontSize: 12, marginTop: 2, fontFamily: "Inter_400Regular" },
  amountHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 4 },
  amountDisplay: { alignItems: "center", paddingVertical: 24 },
  amountValue: { fontSize: 52, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  amountBalance: { fontSize: 12, marginTop: 4, fontFamily: "Inter_500Medium" },
  noteWrap: { paddingHorizontal: 20, marginBottom: 8 },
  noteInput: { paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontFamily: "Inter_400Regular", borderWidth: 1 },
  cta: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
});
