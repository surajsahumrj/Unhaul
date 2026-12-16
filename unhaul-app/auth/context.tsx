import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { AppState } from "react-native";
import * as Linking from "expo-linking";
import type { EmailOtpType, User } from "@supabase/supabase-js";
import { AuthDialog, type Feedback } from "./components";
import { authDiagnostic, friendlyAuthError } from "./errors";
import { authCallback } from "./validation";
import { supabase } from "./supabase";

const emailOtpTypes = [
  "signup",
  "email",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
] as const satisfies readonly EmailOtpType[];

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return emailOtpTypes.some((type) => type === value);
}

export async function consumeAuthLink(url: string) {
  const link = authCallback(url);
  if (!supabase || !link) return null;
  const { code, token, access, refresh, type, recovery } = link;
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    if (
      !data.session ||
      ("redirectType" in data && data.redirectType === "recovery") !== recovery
    )
      throw Error("Invalid callback");
    return { user: data.user, recovery };
  }
  if (token && isEmailOtpType(type)) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: token,
      type,
    });
    if (error) throw error;
    if (!data.session || !data.user) throw Error("Incomplete verification");
    return { user: data.user, recovery };
  }
  if (access && refresh && isEmailOtpType(type) && !recovery) {
    const { data, error } = await supabase.auth.setSession({
      access_token: access,
      refresh_token: refresh,
    });
    if (error) throw error;
    if (!data.session || !data.user) throw Error("Invalid session");
    return { user: data.user, recovery };
  }
  throw Error("Invalid link");
}

type AuthState = {
  user: User | null;
  ready: boolean;
  sessionError: string | null;
  notify: (feedback: Feedback) => void;
  recovering: boolean;
  checkingLink: boolean;
  finishRecovery: () => void;
  signOut: () => Promise<void>;
  retry: () => void;
  continueAsGuest: () => void;
};

const Context = createContext<AuthState | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [readyAttempt, setReadyAttempt] = useState(-1);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [feedback, notify] = useState<Feedback | null>(null);
  const [recoveryUser, recover] = useState<string | null>(null);
  const [checkingLink, checking] = useState(false);
  const signingOut = useRef(false);
  const signedIn = useRef(false);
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
      if (_event === "SIGNED_OUT") {
        if (signedIn.current && !signingOut.current)
          notify({ text: "Your session expired. Log in again.", error: true });
        recover(null);
      }
      signedIn.current = !!session;
      setUser(session?.user ?? null);
      setSessionError(null);
      if (session) setGuestOverride(false);
      setReadyAttempt(attempt);
    });
    let handling = false;
    const handleUrl = async (url: string) => {
      if (
        !active ||
        handling ||
        handledUrls.has(url) ||
        !/^unhaul:\/\/(?:\/)?(?:account|reset-password)(?:[?#/]|$)/i.test(url)
      )
        return;
      handling = true;
      checking(true);
      recover(null);
      try {
        const result = await consumeAuthLink(url);
        if (!active || !result) return;
        handledUrls.add(url);
        if (result.recovery) recover(result.user.id);
        else
          notify({
            text: result.user.email_confirmed_at
              ? "Email verified. You’re signed in."
              : "Sign-in completed.",
          });
      } catch (error) {
        if (active)
          notify({
            error: true,
            text: friendlyAuthError(
              error,
              "This link is invalid or expired. Request a new one on this phone.",
            ),
            diagnostic: authDiagnostic(error),
          });
      } finally {
        handling = false;
        if (active) checking(false);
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
        if (active)
          notify({
            error: true,
            text: friendlyAuthError(error, "Unable to open this link."),
            diagnostic: authDiagnostic(error),
          });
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
        setSessionError(friendlyAuthError(error, "Try signing in again."));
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
      notify,
      checkingLink,
      recovering: !!user && !guestOverride && recoveryUser === user.id,
      finishRecovery: () => recover(null),
      signOut: async () => {
        if (!supabase) throw Error();
        signingOut.current = true;
        try {
          const { error } = await supabase.auth.signOut({ scope: "local" });
          if (error) throw error;
        } finally {
          signingOut.current = false;
        }
      },
      retry: () => {
        setGuestOverride(false);
        setSessionError(null);
        setAttempt((current) => current + 1);
      },
      continueAsGuest: () => {
        setGuestOverride(true);
        setSessionError(null);
      },
    }),
    [guestOverride, recoveryUser, checkingLink, ready, sessionError, user],
  );
  return (
    <Context.Provider value={value}>
      {children}
      {feedback && (
        <AuthDialog feedback={feedback} close={() => notify(null)} />
      )}
    </Context.Provider>
  );
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw Error("Authentication context is unavailable.");
  return value;
}
