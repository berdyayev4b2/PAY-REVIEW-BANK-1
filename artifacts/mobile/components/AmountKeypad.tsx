import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  value: string;
  onChange: (next: string) => void;
}

const KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "back"],
];

export function AmountKeypad({ value, onChange }: Props) {
  const colors = useColors();

  const press = (k: string) => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => {});
    }
    if (k === "back") {
      onChange(value.length <= 1 ? "0" : value.slice(0, -1));
      return;
    }
    if (k === ".") {
      if (value.includes(".")) return;
      onChange(value + ".");
      return;
    }
    if (value.includes(".")) {
      const [, dec = ""] = value.split(".");
      if (dec.length >= 2) return;
    }
    if (value === "0") {
      onChange(k);
    } else {
      onChange(value + k);
    }
  };

  return (
    <View style={styles.pad}>
      {KEYS.map((row, i) => (
        <View key={i} style={styles.row}>
          {row.map((k) => (
            <Pressable
              key={k}
              onPress={() => press(k)}
              style={({ pressed }) => [
                styles.key,
                {
                  opacity: pressed ? 0.5 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                },
              ]}
            >
              {k === "back" ? (
                <Feather name="delete" size={24} color={colors.mutedForeground} />
              ) : (
                <Text style={[styles.label, { color: colors.foreground }]}>{k}</Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: 4 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  key: {
    flex: 1,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontSize: 26, fontFamily: "Inter_500Medium" },
});
