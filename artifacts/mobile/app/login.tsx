import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function Login() {
  const colors = useColors();
  const { signIn } = useAuth();
  const [tab, setTab] = useState<"signin" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim() && tab === "signup") {
      Alert.alert("Name required", "Please enter your full name.");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Email required", "Please enter your email address.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Password too short", "Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await signIn(tab === "signin" ? email.split("@")[0]! : name, email);
      router.replace("/(tabs)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.gradientStart, colors.background]}
        style={styles.topGradient}
      />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.brandWrap}>
              <View style={styles.logoShield}>
                <Image
                  source={require("../assets/images/logo.png")}
                  style={styles.logo}
                  contentFit="contain"
                />
              </View>
              <Text style={[styles.brandName, { color: colors.foreground }]}>
                PAY REVIEW
              </Text>
              <Text style={[styles.brandSub, { color: colors.accent }]}>
                — SECURE BANKING —
              </Text>
            </View>

            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius + 4,
                },
              ]}
            >
              <View style={[styles.toggle, { backgroundColor: colors.background, borderRadius: colors.radius }]}>
                {(["signin", "signup"] as const).map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => setTab(t)}
                    style={[
                      styles.toggleBtn,
                      {
                        backgroundColor: tab === t ? colors.primary : "transparent",
                        borderRadius: colors.radius - 2,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.toggleText,
                        { color: tab === t ? colors.primaryForeground : colors.mutedForeground },
                      ]}
                    >
                      {t === "signin" ? "Sign In" : "Sign Up"}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                {tab === "signin" ? "Welcome back" : "Create your account"}
              </Text>
              <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                {tab === "signin"
                  ? "Sign in to access your Pay Review wallet."
                  : "Join Pay Review for secure, instant banking."}
              </Text>

              {tab === "signup" && (
                <View style={styles.field}>
                  <Text style={[styles.label, { color: colors.mutedForeground }]}>Full name</Text>
                  <View
                    style={[
                      styles.inputWrap,
                      { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius - 4 },
                    ]}
                  >
                    <Feather name="user" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
                    <TextInput
                      value={name}
                      onChangeText={setName}
                      placeholder="John Doe"
                      placeholderTextColor={colors.mutedForeground}
                      autoCapitalize="words"
                      style={[styles.input, { color: colors.foreground }]}
                    />
                  </View>
                </View>
              )}

              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>Email address</Text>
                <View
                  style={[
                    styles.inputWrap,
                    { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius - 4 },
                  ]}
                >
                  <Feather name="mail" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor={colors.mutedForeground}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={[styles.input, { color: colors.foreground }]}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>Password</Text>
                <View
                  style={[
                    styles.inputWrap,
                    { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius - 4 },
                  ]}
                >
                  <Feather name="lock" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor={colors.mutedForeground}
                    secureTextEntry={!showPw}
                    style={[styles.input, { color: colors.foreground, flex: 1 }]}
                  />
                  <Pressable onPress={() => setShowPw((v) => !v)} style={styles.eyeBtn}>
                    <Feather name={showPw ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
                  </Pressable>
                </View>
              </View>

              <Button
                label={tab === "signin" ? "Sign In" : "Create Account"}
                onPress={submit}
                loading={loading}
                style={{ marginTop: 8 }}
              />

              <View style={styles.divider}>
                <View style={[styles.divLine, { backgroundColor: colors.border }]} />
                <Text style={[styles.divText, { color: colors.mutedForeground }]}>or continue with</Text>
                <View style={[styles.divLine, { backgroundColor: colors.border }]} />
              </View>

              <View style={styles.socialRow}>
                {(["Google", "Apple"] as const).map((p) => (
                  <Pressable
                    key={p}
                    onPress={submit}
                    style={[
                      styles.socialBtn,
                      { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius - 4 },
                    ]}
                  >
                    <Feather
                      name={p === "Google" ? "globe" : "smartphone"}
                      size={18}
                      color={colors.foreground}
                    />
                    <Text style={[styles.socialText, { color: colors.foreground }]}>{p}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.trustRow}>
              <Feather name="shield" size={12} color={colors.accent} />
              <Text style={[styles.trustText, { color: colors.mutedForeground }]}>
                Bank-grade encryption • FDIC compliant • 24/7 support
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topGradient: { position: "absolute", top: 0, left: 0, right: 0, height: 300 },
  scroll: { padding: 24, gap: 20, paddingTop: 40, paddingBottom: 40 },
  brandWrap: { alignItems: "center", gap: 8 },
  logoShield: {
    width: 100,
    height: 110,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    shadowColor: "#2a7fff",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
  },
  logo: { width: 90, height: 100 },
  brandName: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: 3 },
  brandSub: { fontSize: 11, letterSpacing: 2, fontFamily: "Inter_600SemiBold" },
  card: { padding: 24, borderWidth: 1, gap: 16 },
  toggle: {
    flexDirection: "row",
    padding: 4,
    gap: 4,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  toggleText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  cardTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginTop: 4 },
  cardSub: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  field: { gap: 6 },
  label: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 0.4 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 13,
    gap: 8,
  },
  inputIcon: {},
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  eyeBtn: { padding: 2 },
  divider: { flexDirection: "row", alignItems: "center", gap: 8 },
  divLine: { flex: 1, height: 1 },
  divText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  socialRow: { flexDirection: "row", gap: 10 },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderWidth: 1,
  },
  socialText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  trustText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
