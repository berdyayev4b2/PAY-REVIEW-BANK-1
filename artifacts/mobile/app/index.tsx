import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import colors from "@/constants/colors";
import { ONBOARDING_STORAGE_KEY } from "@/contexts/WalletContext";

export default function Index() {
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_STORAGE_KEY)
      .then((v) => setTarget(v === "1" ? "/(tabs)" : "/welcome"))
      .catch(() => setTarget("/welcome"));
  }, []);

  if (!target) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.light.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color={colors.light.primary} />
      </View>
    );
  }

  return <Redirect href={target as "/welcome" | "/(tabs)"} />;
}
