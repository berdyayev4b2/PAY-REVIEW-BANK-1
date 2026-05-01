import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

const LOAN_OPTIONS = [
  { amount: 100_000, term: "12 months", rate: "7.9%", monthly: 8_67 },
  { amount: 500_000, term: "24 months", rate: "9.5%", monthly: 22_95 },
  { amount: 1000_000, term: "36 months", rate: "11.2%", monthly: 32_82 },
  { amount: 5000_000, term: "60 months", rate: "13.5%", monthly: 115_00 },
];

export default function LoanScreen() {
  const colors = useColors();
  const { addFunds } = useWallet();
  const [selected, setSelected] = useState<(typeof LOAN_OPTIONS)[0] | null>(null);
  const [purpose, setPurpose] = useState("");
  const [step, setStep] = useState<"select" | "details" | "review" | "done">("select");

  const apply = () => {
    if (!selected) return;
    addFunds(selected.amount, `Loan disbursement — ${selected.term} @ ${selected.rate}`);
    setStep("done");
  };

  if (step === "done") {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <SafeAreaView edges={["bottom"]} style={styles.centered}>
          <View style={[styles.successIcon, { backgroundColor: "rgba(52,211,153,0.18)" }]}>
            <Feather name="check-circle" size={48} color={colors.success} />
          </View>
          <Text style={[styles.doneTitle, { color: colors.foreground }]}>Loan Approved!</Text>
          <Text style={[styles.doneSub, { color: colors.mutedForeground }]}>
            {formatCurrency(selected!.amount)} has been simulated into your wallet.{"\n\n"}
            ⚠️ This is a Pay Review sandbox simulation. No real loan was issued.
          </Text>
          <Button label="Back to Home" onPress={() => { setStep("select"); router.back(); }} style={{ marginTop: 24, width: "100%" }} />
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={[styles.hero, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Feather name="dollar-sign" size={28} color={colors.success} />
            <Text style={[styles.heroTitle, { color: colors.foreground }]}>Personal Loan</Text>
            <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
              Fast approvals • Competitive rates • Flexible terms
            </Text>
            <View style={[styles.sandboxBadge, { backgroundColor: "#f5b80015", borderColor: "#f5b80050" }]}>
              <Feather name="alert-triangle" size={11} color="#f5b800" />
              <Text style={[styles.sandboxText, { color: "#f5b800" }]}>SANDBOX — No real loan issued</Text>
            </View>
          </View>

          {step === "select" && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>CHOOSE LOAN AMOUNT</Text>
              {LOAN_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.amount}
                  onPress={() => setSelected(opt)}
                  style={[styles.loanCard, {
                    backgroundColor: colors.card,
                    borderColor: selected?.amount === opt.amount ? colors.primary : colors.border,
                    borderRadius: colors.radius, borderWidth: 2,
                  }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.loanAmount, { color: colors.foreground }]}>{formatCurrency(opt.amount)}</Text>
                    <Text style={[styles.loanTerm, { color: colors.mutedForeground }]}>
                      {opt.term} • {opt.rate} APR
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={[styles.loanMonthly, { color: colors.primary }]}>{formatCurrency(opt.monthly)}/mo</Text>
                    {selected?.amount === opt.amount && (
                      <Feather name="check-circle" size={18} color={colors.primary} />
                    )}
                  </View>
                </Pressable>
              ))}
              <Button
                label="Continue"
                onPress={() => { if (!selected) { Alert.alert("Select a loan"); return; } setStep("details"); }}
                disabled={!selected}
              />
            </>
          )}

          {step === "details" && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>LOAN PURPOSE</Text>
              <TextInput
                value={purpose}
                onChangeText={setPurpose}
                placeholder="e.g. Home improvement, Education..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={3}
                style={[styles.purposeInput, {
                  backgroundColor: colors.card, borderColor: colors.border,
                  color: colors.foreground, borderRadius: colors.radius,
                }]}
              />
              <Button label="Review Application" onPress={() => setStep("review")} />
            </>
          )}

          {step === "review" && selected && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>REVIEW & CONFIRM</Text>
              {[
                { label: "Loan Amount", value: formatCurrency(selected.amount) },
                { label: "Term", value: selected.term },
                { label: "Interest Rate", value: selected.rate },
                { label: "Monthly Payment", value: formatCurrency(selected.monthly) },
                { label: "Purpose", value: purpose || "Not specified" },
                { label: "Status", value: "Pre-Approved" },
              ].map((row) => (
                <View key={row.label} style={[styles.reviewRow, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius }]}>
                  <Text style={[styles.reviewLabel, { color: colors.mutedForeground }]}>{row.label}</Text>
                  <Text style={[styles.reviewValue, { color: colors.foreground }]}>{row.value}</Text>
                </View>
              ))}
              <Button label="Approve & Disburse (Simulated)" onPress={apply} />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

import { Pressable } from "react-native";

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, gap: 14, paddingBottom: 24 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  hero: { padding: 20, alignItems: "center", borderWidth: 1, gap: 8 },
  heroTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  heroSub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  sandboxBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderRadius: 8 },
  sandboxText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  sectionLabel: { fontSize: 11, letterSpacing: 1.2, fontFamily: "Inter_700Bold" },
  loanCard: { padding: 16, flexDirection: "row", alignItems: "center" },
  loanAmount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  loanTerm: { fontSize: 13, marginTop: 2, fontFamily: "Inter_400Regular" },
  loanMonthly: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  purposeInput: { borderWidth: 1, padding: 14, fontSize: 14, fontFamily: "Inter_400Regular", minHeight: 80, textAlignVertical: "top" },
  reviewRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderWidth: 1 },
  reviewLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  reviewValue: { fontSize: 13, fontFamily: "Inter_700Bold" },
  successIcon: { width: 96, height: 96, borderRadius: 999, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  doneTitle: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 8 },
  doneSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
});
