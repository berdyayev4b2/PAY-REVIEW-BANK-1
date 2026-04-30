import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Dimensions,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { ONBOARDING_STORAGE_KEY } from "@/contexts/WalletContext";
import { useColors } from "@/hooks/useColors";

const FEATURES = [
  {
    icon: "lock" as const,
    title: "Secure",
    text: "Multi-layer encryption to protect every payment.",
  },
  {
    icon: "search" as const,
    title: "Transparent",
    text: "Real-time tracking with clear status updates.",
  },
  {
    icon: "zap" as const,
    title: "Fast",
    text: "Instant transfers to keep your money moving.",
  },
  {
    icon: "users" as const,
    title: "Reliable",
    text: "Built on KYC + AML compliance you can trust.",
  },
];

export default function Welcome() {
  const colors = useColors();
  const { width } = Dimensions.get("window");

  const finish = async () => {
    await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    router.replace("/(tabs)");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ImageBackground
        source={require("../assets/images/welcome.png")}
        style={[styles.hero, { height: width * 0.66 }]}
        imageStyle={styles.heroImg}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["rgba(5, 11, 31, 0)", "rgba(5, 11, 31, 0.6)", colors.background]}
          style={StyleSheet.absoluteFill}
        />
      </ImageBackground>

      <SafeAreaView style={styles.body} edges={["bottom"]}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.logo}
              contentFit="contain"
            />
          </View>

          <Text style={[styles.title, { color: colors.foreground }]}>
            Banking <Text style={{ color: colors.primary }}>You Can Trust</Text>
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Pay Review Secure Banking is a next-generation digital platform built for safe,
            fast, and compliant financial services.
          </Text>

          <View style={styles.grid}>
            {FEATURES.map((f) => (
              <View
                key={f.title}
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <View
                  style={[
                    styles.cardIcon,
                    { backgroundColor: "rgba(42, 127, 255, 0.12)" },
                  ]}
                >
                  <Feather name={f.icon} size={18} color={colors.primary} />
                </View>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                  {f.title.toUpperCase()}
                </Text>
                <Text style={[styles.cardText, { color: colors.mutedForeground }]}>
                  {f.text}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.commitment}>
            <Feather name="shield" size={16} color={colors.accent} />
            <Text style={[styles.commitmentText, { color: colors.accent }]}>
              YOUR SECURITY. OUR COMMITMENT.
            </Text>
          </View>
        </ScrollView>

        <View style={styles.cta}>
          <Button label="Enter Your Vault" onPress={finish} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hero: { width: "100%" },
  heroImg: { resizeMode: "cover" },
  body: { flex: 1, marginTop: -40 },
  scroll: { paddingHorizontal: 20, paddingBottom: 12 },
  brandRow: { alignItems: "center", marginBottom: 12 },
  logo: { width: 220, height: 60, backgroundColor: "transparent" },
  title: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 21,
    paddingHorizontal: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 20,
  },
  card: {
    width: "47.5%",
    padding: 14,
    borderWidth: 1,
    gap: 8,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 12,
    letterSpacing: 1.2,
    fontFamily: "Inter_700Bold",
  },
  cardText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  commitment: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 18,
  },
  commitmentText: {
    fontSize: 11,
    letterSpacing: 1.6,
    fontFamily: "Inter_700Bold",
  },
  cta: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
});
