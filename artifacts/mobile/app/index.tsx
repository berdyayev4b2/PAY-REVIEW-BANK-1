import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, View } from "react-native";

import colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

export default function Index() {
  const { user, hydrated } = useAuth();

  if (!hydrated) {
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

  if (!user) {
    return <Redirect href="/login" />;
  }

  return <Redirect href="/(tabs)" />;
}
