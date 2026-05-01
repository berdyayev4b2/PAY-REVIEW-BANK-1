import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AUTH_KEY = "payreview.auth.v1";

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  avatarColor: string;
  memberSince: string;
}

interface AuthState {
  user: UserProfile | null;
  hydrated: boolean;
}

interface AuthContextValue extends AuthState {
  signIn: (name: string, email: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
}

const AVATAR_COLORS = [
  "#2a7fff",
  "#f5b800",
  "#34d399",
  "#a78bfa",
  "#f472b6",
  "#fb923c",
];

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, hydrated: false });

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(AUTH_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (raw) {
          setState({ user: JSON.parse(raw) as UserProfile, hydrated: true });
        } else {
          setState({ user: null, hydrated: true });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ user: null, hydrated: true });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (name: string, email: string) => {
    const profile: UserProfile = {
      name: name.trim() || "User",
      email: email.trim(),
      phone: "",
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]!,
      memberSince: new Date().getFullYear().toString(),
    };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(profile));
    setState({ user: profile, hydrated: true });
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setState({ user: null, hydrated: true });
  }, []);

  const updateProfile = useCallback(async (patch: Partial<UserProfile>) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const updated = { ...prev.user, ...patch };
      AsyncStorage.setItem(AUTH_KEY, JSON.stringify(updated)).catch(() => {});
      return { ...prev, user: updated };
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, signIn, signOut, updateProfile }),
    [state, signIn, signOut, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return (name[0] ?? "U").toUpperCase();
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good evening";
}
