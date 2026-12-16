import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { AppState } from "react-native";
import * as Linking from "expo-linking";
import type { EmailOtpType, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

const emailOtpTypes = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
] as const satisfies readonly EmailOtpType[];

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return emailOtpTypes.some((type) => type === value);
}

export async function consumeAuthLink(url: string) {
  if (!supabase) throw Error("Cloud authentication is not configured.");
  const parsed = new URL(url);
  const fragment = new URLSearchParams(parsed.hash.replace(/^#/, ""));
  const parameter = (name: string) =>
    parsed.searchParams.get(name) ?? fragment.get(name);
  const code = parameter("code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return;
  }
  const tokenHash = parameter("token_hash");
  const type = parameter("type");
  if (tokenHash && isEmailOtpType(type)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error) throw error;
    return;
  }
  const accessToken = parameter("access_token");
  const refreshToken = parameter("refresh_token");
  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) throw error;
  }
}

type AuthState = {
  user: User | null;
  ready: boolean;
  sessionError: string | null;
  linkError: string | null;
  retry: () => void;
  continueAsGuest: () => void;
  clearLinkError: () => void;
};

const Context = createContext<AuthState | null>(null);

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "An unexpected auth error occurred.";
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [readyAttempt, setReadyAttempt] = useState(-1);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [guestOverride, setGuestOverride] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const ready = !supabase || readyAttempt === attempt;

  useEffect(() => {
    let active = true;
    const handledUrls = new Set<string>();
    const client = supabase;
    if (!client) return;

    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setSessionError(null);
      if (session) setGuestOverride(false);
      setReadyAttempt(attempt);
    });
    const handleUrl = async (url: string) => {
      if (handledUrls.has(url)) return;
      handledUrls.add(url);
      try {
        await consumeAuthLink(url);
        if (active) setLinkError(null);
      } catch (error) {
        if (active) setLinkError(errorText(error));
      }
    };
    const linkSubscription = Linking.addEventListener("url", ({ url }) => {
      void handleUrl(url);
    });
    void Linking.getInitialURL()
      .then((url) => {
        if (url) return handleUrl(url);
      })
      .catch((error: unknown) => {
        if (active) setLinkError(errorText(error));
      });

    void client.auth
      .getSession()
      .then(({ data: sessionData, error }) => {
        if (error) throw error;
        if (!active) return;
        setUser(sessionData.session?.user ?? null);
        setGuestOverride(false);
        setReadyAttempt(attempt);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setSessionError(errorText(error));
        setReadyAttempt(attempt);
      });

    return () => {
      active = false;
      data.subscription.unsubscribe();
      linkSubscription.remove();
    };
  }, [attempt]);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const refresh = (state: string | null | undefined) => {
      if (state === "active") client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    };
    refresh(AppState.currentState);
    const subscription = AppState.addEventListener("change", refresh);
    return () => {
      subscription.remove();
      client.auth.stopAutoRefresh();
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user: guestOverride ? null : user,
      ready,
      sessionError,
      linkError,
      retry: () => {
        setGuestOverride(false);
        setSessionError(null);
        setAttempt((current) => current + 1);
      },
      continueAsGuest: () => {
        setGuestOverride(true);
        setSessionError(null);
      },
      clearLinkError: () => setLinkError(null),
    }),
    [guestOverride, linkError, ready, sessionError, user],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw Error("Authentication context is unavailable.");
  return value;
}
