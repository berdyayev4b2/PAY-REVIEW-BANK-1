import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useNotifications, type PushNotification } from "@/contexts/NotificationsContext";
import { useColors } from "@/hooks/useColors";

const DURATION = 4000;

function iconFor(type: PushNotification["type"]) {
  if (type === "credit") return "arrow-down-left";
  if (type === "debit") return "arrow-up-right";
  return "bell";
}

function colorFor(type: PushNotification["type"], colors: ReturnType<typeof useColors>) {
  if (type === "credit") return colors.success;
  if (type === "debit") return "#f472b6";
  return colors.primary;
}

export function InAppNotification() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { banner, clearBanner } = useNotifications();
  const slideY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!banner) return;

    if (timer.current) clearTimeout(timer.current);

    // Slide in
    Animated.parallel([
      Animated.spring(slideY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 60,
        friction: 10,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss
    timer.current = setTimeout(() => {
      dismiss();
    }, DURATION);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [banner]);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(slideY, {
        toValue: -120,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => clearBanner());
  };

  if (!banner) return null;

  const iconColor = colorFor(banner.type, colors);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          top: insets.top + 8,
          transform: [{ translateY: slideY }],
          opacity,
        },
      ]}
    >
      <Pressable onPress={dismiss}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: iconColor + "60",
            },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: iconColor + "20" }]}>
            <Feather name={iconFor(banner.type)} size={18} color={iconColor} />
          </View>

          <View style={styles.textWrap}>
            <View style={styles.titleRow}>
              <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
                {banner.title}
              </Text>
              {banner.mode === "sandbox" && (
                <View style={[styles.sandboxPill, { backgroundColor: "#f5b80020" }]}>
                  <Text style={styles.sandboxText}>SANDBOX</Text>
                </View>
              )}
            </View>
            <Text style={[styles.body, { color: colors.mutedForeground }]} numberOfLines={2}>
              {banner.body}
            </Text>
          </View>

          <Pressable onPress={dismiss} hitSlop={8} style={styles.closeBtn}>
            <Feather name="x" size={14} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 12,
    right: 12,
    zIndex: 9999,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  textWrap: { flex: 1, gap: 2 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  title: { fontSize: 14, fontFamily: "Inter_700Bold", flex: 1 },
  body: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
  sandboxPill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    flexShrink: 0,
  },
  sandboxText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#f5b800" },
  closeBtn: { padding: 2, flexShrink: 0 },
});
