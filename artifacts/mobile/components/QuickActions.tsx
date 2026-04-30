import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

export type QuickActionKey = "send" | "request" | "topup" | "bills";

interface Action {
  key: QuickActionKey;
  label: string;
  icon: keyof typeof Feather.glyphMap;
}

const ACTIONS: Action[] = [
  { key: "send", label: "Send", icon: "arrow-up-right" },
  { key: "request", label: "Request", icon: "arrow-down-left" },
  { key: "topup", label: "Add Funds", icon: "plus" },
  { key: "bills", label: "Pay Bills", icon: "file-text" },
];

interface Props {
  onPress: (key: QuickActionKey) => void;
}

export function QuickActions({ onPress }: Props) {
  const colors = useColors();

  const handle = (key: QuickActionKey) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress(key);
  };

  return (
    <View style={styles.row}>
      {ACTIONS.map((action) => (
        <Pressable
          key={action.key}
          testID={`action-${action.key}`}
          onPress={() => handle(action.key)}
          style={({ pressed }) => [
            styles.item,
            { opacity: pressed ? 0.75 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: colors.cardElevated,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Feather name={action.icon} size={20} color={colors.primary} />
          </View>
          <Text style={[styles.label, { color: colors.foreground }]}>{action.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  item: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  iconWrap: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
});
