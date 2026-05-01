import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { useFonts } from "expo-font";
import { setBaseUrl } from "@workspace/api-client-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { InAppNotification } from "@/components/InAppNotification";
import { WalletProvider } from "@/contexts/WalletContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import colors from "@/constants/colors";

SplashScreen.preventAutoHideAsync();

const apiDomain = process.env.EXPO_PUBLIC_DOMAIN;
if (apiDomain) {
  setBaseUrl(`https://${apiDomain}`);
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function RootLayoutNav() {
  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerBackTitle: "Back",
          contentStyle: { backgroundColor: colors.light.background },
          headerStyle: { backgroundColor: colors.light.background },
          headerTintColor: colors.light.foreground,
          headerTitleStyle: { fontFamily: "Inter_600SemiBold" },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add-funds"
          options={{ presentation: "modal", title: "Add Funds" }}
        />
        <Stack.Screen
          name="transaction/[id]"
          options={{ presentation: "modal", title: "Transaction" }}
        />
        <Stack.Screen
          name="payment-result"
          options={{ presentation: "modal", title: "Deposit" }}
        />
        <Stack.Screen
          name="bitcoin"
          options={{ presentation: "modal", title: "Buy Bitcoin" }}
        />
        <Stack.Screen
          name="loan"
          options={{ presentation: "modal", title: "Loan Application" }}
        />
        <Stack.Screen
          name="tax"
          options={{ presentation: "modal", title: "Tax Center" }}
        />
        <Stack.Screen
          name="kyc"
          options={{ presentation: "modal", title: "KYC Verification" }}
        />
        <Stack.Screen
          name="notifications"
          options={{ presentation: "modal", title: "Notifications" }}
        />
      </Stack>
      {/* Floating banner — rendered above everything */}
      <InAppNotification />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <WalletProvider>
              <NotificationsProvider>
                <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.light.background }}>
                  <KeyboardProvider>
                    <StatusBar style="light" />
                    <RootLayoutNav />
                  </KeyboardProvider>
                </GestureHandlerRootView>
              </NotificationsProvider>
            </WalletProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
