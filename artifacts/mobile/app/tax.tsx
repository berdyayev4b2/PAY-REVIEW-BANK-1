import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useWallet } from "@/contexts/WalletContext";
import { formatCurrency } from "@/lib/format";
import { useColors } from "@/hooks/useColors";

export default function TaxScreen() {
  const colors = useColors();
  const { transactions } = useWallet();

  const totalIncome = transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalSpending = transactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  const taxableIncome = Math.round(totalIncome * 0.72);
  const estimatedTax = Math.round(taxableIncome * 0.22);

  const docs = [
    { name: "2024 W-2 Form", status: "Available", icon: "file-text" as const },
    { name: "1099-INT Statement", status: "Available", icon: "file-text" as const },
    { name: "Crypto Gains Report", status: "Generating", icon: "clock" as const },
    { name: "Annual Summary", status: "Available", icon: "download" as const },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={[styles.hero, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Feather name="file-text" size={28} color="#a78bfa" />
            <Text style={[styles.heroTitle, { color: colors.foreground }]}>Tax Center</Text>
            <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
              Manage your documents, filings, and estimated taxes
            </Text>
            <View style={[styles.sandboxBadge, { backgroundColor: "#f5b80015", borderColor: "#f5b80050" }]}>
              <Feather name="alert-triangle" size={11} color="#f5b800" />
              <Text style={[styles.sandboxText, { color: "#f5b800" }]}>SIMULATED DATA — Not real tax advice</Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Tax Summary 2024</Text>
          <View style={styles.summaryGrid}>
            {[
              { label: "Total Income", value: formatCurrency(totalIncome), color: colors.success },
              { label: "Total Spending", value: formatCurrency(totalSpending), color: colors.primary },
              { label: "Taxable Income", value: formatCurrency(taxableIncome), color: colors.foreground },
              { label: "Est. Tax Owed", value: formatCurrency(estimatedTax), color: colors.destructive },
            ].map((s) => (
              <View key={s.label} style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Text style={[styles.summaryValue, { color: s.color }]}>{s.value}</Text>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Tax Documents</Text>
          {docs.map((doc) => (
            <Pressable
              key={doc.name}
              style={[styles.docRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
            >
              <View style={[styles.docIcon, { backgroundColor: "#a78bfa22" }]}>
                <Feather name={doc.icon} size={18} color="#a78bfa" />
              </View>
              <Text style={[styles.docName, { color: colors.foreground }]}>{doc.name}</Text>
              <Text style={[
                styles.docStatus,
                { color: doc.status === "Available" ? colors.success : colors.accent },
              ]}>
                {doc.status}
              </Text>
            </Pressable>
          ))}

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          {[
            { label: "File with TurboTax", icon: "external-link" as const },
            { label: "Download All Documents", icon: "download" as const },
            { label: "Speak to Tax Advisor", icon: "phone" as const },
          ].map((a) => (
            <Pressable
              key={a.label}
              style={[styles.actionRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
            >
              <Feather name={a.icon} size={18} color={colors.primary} />
              <Text style={[styles.actionLabel, { color: colors.foreground }]}>{a.label}</Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </Pressable>
          ))}

          <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
            Disclaimer: Tax estimates are simulated for demonstration purposes only. Consult a qualified tax professional for real tax advice.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, gap: 16, paddingBottom: 32 },
  hero: { padding: 20, alignItems: "center", borderWidth: 1, gap: 8 },
  heroTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  heroSub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  sandboxBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderRadius: 8 },
  sandboxText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  summaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  summaryCard: { width: "47.5%", padding: 14, borderWidth: 1, gap: 4 },
  summaryValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  summaryLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  docRow: { flexDirection: "row", alignItems: "center", padding: 14, borderWidth: 1, gap: 12 },
  docIcon: { width: 36, height: 36, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  docName: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  docStatus: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  actionRow: { flexDirection: "row", alignItems: "center", padding: 14, borderWidth: 1, gap: 12 },
  actionLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  disclaimer: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16, textAlign: "center" },
});
