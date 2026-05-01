import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

const STEPS = ["Personal Info", "Address", "ID Verification", "Selfie", "Review"];

export default function KYCScreen() {
  const colors = useColors();
  const { user, updateProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [dob, setDob] = useState("");
  const [ssn, setSsn] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <SafeAreaView edges={["bottom"]} style={styles.centered}>
          <View style={[styles.successCircle, { backgroundColor: "rgba(52,211,153,0.18)" }]}>
            <Feather name="shield" size={48} color={colors.success} />
          </View>
          <Text style={[styles.doneTitle, { color: colors.foreground }]}>KYC Verified!</Text>
          <Text style={[styles.doneSub, { color: colors.mutedForeground }]}>
            Your identity has been verified. Your account is now fully unlocked.{"\n\n"}
            ⚠️ This is a Pay Review sandbox simulation.
          </Text>
          <Button label="Back to Profile" onPress={() => router.back()} style={{ marginTop: 24, width: "100%" }} />
        </SafeAreaView>
      </View>
    );
  }

  const progressPct = ((step) / STEPS.length) * 100;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        {/* Progress */}
        <View style={styles.progressWrap}>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progressPct}%` as any }]} />
          </View>
          <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
            Step {step + 1} of {STEPS.length} — {STEPS[step]}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {step === 0 && (
            <View style={styles.stepContent}>
              <StepHeader icon="user" title="Personal Information" sub="Tell us a bit about yourself" />
              <Field label="Date of Birth" value={dob} onChange={setDob} placeholder="MM/DD/YYYY" />
              <Field label="Last 4 of SSN" value={ssn} onChange={setSsn} placeholder="••••" keyboardType="number-pad" secureTextEntry />
            </View>
          )}
          {step === 1 && (
            <View style={styles.stepContent}>
              <StepHeader icon="map-pin" title="Home Address" sub="We need your current US address" />
              <Field label="Street Address" value={address} onChange={setAddress} placeholder="123 Main St" />
              <Field label="City" value={city} onChange={setCity} placeholder="New York" />
              <Field label="State" value={state} onChange={setState} placeholder="NY" />
              <Field label="ZIP Code" value={zip} onChange={setZip} placeholder="10001" keyboardType="number-pad" />
            </View>
          )}
          {step === 2 && (
            <View style={styles.stepContent}>
              <StepHeader icon="credit-card" title="ID Verification" sub="Upload a valid government-issued ID" />
              <View style={{ gap: 10 }}>
                {["Driver's License", "State ID", "Passport"].map((t) => (
                  <Pressable
                    key={t}
                    style={[styles.idOption, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
                  >
                    <Feather name="upload" size={20} color={colors.primary} />
                    <Text style={[styles.idOptionText, { color: colors.foreground }]}>Upload {t}</Text>
                    <View style={[styles.idStatus, { backgroundColor: "rgba(52,211,153,0.12)" }]}>
                      <Text style={{ color: colors.success, fontSize: 11, fontFamily: "Inter_600SemiBold" }}>Ready</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
              <View style={[styles.sandboxNote, { backgroundColor: "#f5b80015", borderColor: "#f5b80050" }]}>
                <Feather name="info" size={14} color="#f5b800" />
                <Text style={{ color: "#f5b800", fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 }}>
                  Sandbox: No real documents will be collected or stored.
                </Text>
              </View>
            </View>
          )}
          {step === 3 && (
            <View style={styles.stepContent}>
              <StepHeader icon="camera" title="Selfie Verification" sub="Take a selfie to confirm your identity" />
              <Pressable style={[styles.selfieBox, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius + 4 }]}>
                <Feather name="camera" size={36} color={colors.mutedForeground} />
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", marginTop: 8 }}>
                  Tap to take selfie
                </Text>
                <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 }}>
                  (Sandbox: no real photo needed)
                </Text>
              </Pressable>
            </View>
          )}
          {step === 4 && (
            <View style={styles.stepContent}>
              <StepHeader icon="check-circle" title="Review & Submit" sub="Please review and confirm your information" />
              {[
                { label: "Name", value: user?.name ?? "—" },
                { label: "Email", value: user?.email ?? "—" },
                { label: "Date of Birth", value: dob || "Not provided" },
                { label: "Address", value: address ? `${address}, ${city}, ${state} ${zip}` : "Not provided" },
                { label: "ID Type", value: "Driver's License (Simulated)" },
                { label: "Selfie", value: "Captured (Simulated)" },
              ].map((r) => (
                <View key={r.label} style={[styles.reviewRow, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: 10 }]}>
                  <Text style={{ color: colors.mutedForeground, fontSize: 13, fontFamily: "Inter_500Medium" }}>{r.label}</Text>
                  <Text style={{ color: colors.foreground, fontSize: 13, fontFamily: "Inter_700Bold" }}>{r.value}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={styles.navRow}>
          {step > 0 && (
            <Button label="Back" variant="secondary" onPress={() => setStep((s) => s - 1)} style={{ flex: 1 }} />
          )}
          <Button
            label={step === STEPS.length - 1 ? "Submit & Verify" : "Continue"}
            onPress={() => {
              if (step < STEPS.length - 1) setStep((s) => s + 1);
              else setDone(true);
            }}
            style={{ flex: 1 }}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

function StepHeader({ icon, title, sub }: { icon: keyof typeof Feather.glyphMap; title: string; sub: string }) {
  const colors = useColors();
  return (
    <View style={styles.stepHeader}>
      <View style={[styles.stepIconWrap, { backgroundColor: "rgba(42,127,255,0.15)" }]}>
        <Feather name={icon} size={24} color={colors.primary} />
      </View>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>{title}</Text>
      <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>{sub}</Text>
    </View>
  );
}

function Field({ label, value, onChange, placeholder, keyboardType, secureTextEntry }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; keyboardType?: any; secureTextEntry?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: colors.mutedForeground, fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.6 }}>{label.toUpperCase()}</Text>
      <TextInput
        value={value} onChangeText={onChange} placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType ?? "default"}
        secureTextEntry={secureTextEntry}
        style={[{ backgroundColor: colors.input, borderColor: colors.border, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: colors.foreground, fontSize: 14, fontFamily: "Inter_400Regular" }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  progressWrap: { padding: 20, paddingBottom: 8, gap: 6 },
  progressBar: { height: 4, borderRadius: 999 },
  progressFill: { height: 4, borderRadius: 999 },
  progressLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  scroll: { padding: 20, gap: 16, paddingBottom: 12 },
  stepContent: { gap: 16 },
  stepHeader: { alignItems: "center", gap: 8, marginBottom: 8 },
  stepIconWrap: { width: 60, height: 60, borderRadius: 999, alignItems: "center", justifyContent: "center" },
  stepTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  stepSub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  idOption: { flexDirection: "row", alignItems: "center", padding: 14, borderWidth: 1, gap: 12 },
  idOptionText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  idStatus: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  sandboxNote: { flexDirection: "row", gap: 8, padding: 12, borderWidth: 1, borderRadius: 8, alignItems: "flex-start" },
  selfieBox: { height: 200, alignItems: "center", justifyContent: "center", borderWidth: 2, borderStyle: "dashed" },
  reviewRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 12, borderWidth: 1 },
  navRow: { flexDirection: "row", gap: 10, padding: 20, paddingTop: 8 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  successCircle: { width: 100, height: 100, borderRadius: 999, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  doneTitle: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 8 },
  doneSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
});
