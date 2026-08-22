import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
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
import { CONTACTS, useWallet, type Contact } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

export default function Send() {
  const colors = useColors();
  const params = useLocalSearchParams<{ mode?: string; contactId?: string }>();
  const { balance, sendMoney, requestMoney } = useWallet();

  const [mode, setMode] = useState<"send" | "request">(
    params.mode === "request" ? "request" : "send",
  );
  const [selected, setSelected] = useState<Contact | null>(
    CONTACTS.find((c) => c.id === params.contactId) ?? null,
  );
  const [amount, setAmount] = useState("0");
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      CONTACTS.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.handle.toLowerCase().includes(search.toLowerCase()),
      ),
    [search],
  );

  const cents = Math.round(parseFloat(amount || "0") * 100) || 0;

  const submit = () => {
    if (!selected) {
      Alert.alert("Pick a contact", "Choose someone to continue.");
      return;
    }
    if (cents <= 0) {
      Alert.alert("Enter an amount", "Amount must be greater than zero.");
      return;
    }
    if (mode === "send" && cents > balance) {
      Alert.alert("Insufficient funds", "Add funds to your account first.");
      return;
    }
    if (mode === "send") {
      sendMoney(selected, cents, note || undefined);
    } else {
      requestMoney(selected, cents, note || undefined);
    }
    setSelected(null);
    setAmount("0");
    setNote("");
    router.push("/(tabs)/activity");
  };

  if (selected) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
          <View style={styles.amountHeader}>
            <Pressable onPress={() => setSelected(null)} style={styles.back}>
              <Feather name="arrow-left" size={22} color={colors.foreground} />
            </Pressable>
            <View style={{ alignItems: "center" }}>
              <Text style={[styles.amountTo, { color: colors.mutedForeground }]}>
                {mode === "send" ? "Sending to" : "Requesting from"}
              </Text>
              <Text style={[styles.amountToName, { color: colors.foreground }]}>
                {selected.name}
              </Text>
            </View>
            <View style={{ width: 32 }} />
          </View>

          <View style={styles.amountDisplay}>
            <Text style={[styles.amountValue, { color: colors.foreground }]}>
              {formatCurrency(cents)}
            </Text>
            <Text style={[styles.amountBalance, { color: colors.mutedForeground }]}>
              Balance {formatCurrency(balance)}
            </Text>
          </View>

          <View style={styles.noteWrap}>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Add a note (optional)"
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.noteInput,
                {
                  backgroundColor: colors.card,
                  color: colors.foreground,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                },
              ]}
            />
          </View>

          <AmountKeypad value={amount} onChange={setAmount} />

          <View style={styles.cta}>
            <Button
              label={mode === "send" ? `Send ${formatCurrency(cents)}` : `Request ${formatCurrency(cents)}`}
              onPress={submit}
              icon={
                <Feather
                  name={mode === "send" ? "send" : "arrow-down-left"}
                  size={18}
                  color={colors.primaryForeground}
                />
              }
            />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {mode === "send" ? "Send money" : "Request money"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Pick a beneficiary to continue
          </Text>
        </View>

        <View
          style={[
            styles.toggle,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {(["send", "request"] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={[
                styles.toggleItem,
                {
                  backgroundColor: mode === m ? colors.primary : "transparent",
                  borderRadius: colors.radius - 4,
                },
              ]}
            >
              <Text
                style={[
                  styles.toggleText,
                  {
                    color: mode === m ? colors.primaryForeground : colors.foreground,
                  },
                ]}
              >
                {m === "send" ? "Send" : "Request"}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.searchWrap}>
          <Feather
            name="search"
            size={16}
            color={colors.mutedForeground}
            style={{ position: "absolute", left: 14, top: 14, zIndex: 1 }}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search beneficiaries"
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.search,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.foreground,
                borderRadius: colors.radius,
              },
            ]}
          />
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {filtered.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setSelected(c)}
              style={({ pressed }) => [
                styles.contact,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: c.color }]}>
                <Text style={styles.avatarText}>{c.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.contactName, { color: colors.foreground }]}>
                  {c.name}
                </Text>
                <Text
                  style={[styles.contactHandle, { color: colors.mutedForeground }]}
                >
                  {c.handle}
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

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, marginTop: 4, fontFamily: "Inter_400Regular" },
  toggle: {
    flexDirection: "row",
    marginHorizontal: 20,
    padding: 4,
    borderRadius: 18,
    borderWidth: 1,
    gap: 4,
  },
  toggleItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  toggleText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  searchWrap: { paddingHorizontal: 20, marginTop: 12, position: "relative" },
  search: {
    paddingLeft: 38,
    paddingRight: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
  },
  list: { padding: 20, gap: 8 },
  contact: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 12,
    borderWidth: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#ffffff", fontSize: 14, fontFamily: "Inter_700Bold" },
  contactName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  contactHandle: { fontSize: 12, marginTop: 2, fontFamily: "Inter_400Regular" },

  amountHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  back: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  amountTo: { fontSize: 12, fontFamily: "Inter_500Medium" },
  amountToName: { fontSize: 16, fontFamily: "Inter_700Bold", marginTop: 2 },
  amountDisplay: { alignItems: "center", paddingVertical: 28 },
  amountValue: { fontSize: 56, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  amountBalance: { fontSize: 12, marginTop: 4, fontFamily: "Inter_500Medium" },
  noteWrap: { paddingHorizontal: 20, marginBottom: 12 },
  noteInput: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
  },
  cta: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
});
