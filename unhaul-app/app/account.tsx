import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Back } from "../finance/components";
import { useFinance } from "../finance/context";
import { useAuth } from "../auth/context";
import { supabase, supabaseConfigured } from "../auth/supabase";
import {
  BrandHeader,
  colors,
  Action,
  Copy,
  Label,
  Page,
  Panel,
  Title,
  ink,
  lime,
} from "../ui";

type Mode = "login" | "register" | "recovery";

function AccountInput({
  label,
  value,
  change,
  password = false,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
  password?: boolean;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={change}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={password ? "password" : "email"}
        keyboardType={password ? "default" : "email-address"}
        secureTextEntry={password}
        maxLength={password ? 128 : 254}
        placeholder={password ? "At least 8 characters" : "you@example.com"}
        placeholderTextColor={colors.textSecondary}
        style={{
          fontFamily: "Body",
          fontSize: 17,
          color: ink,
          padding: 12,
          borderWidth: 1.5,
          borderColor: colors.border,
          borderRadius: 5,
          minHeight: 52,
        }}
      />
    </View>
  );
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function Account() {
  const auth = useAuth();
  const finance = useFinance();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState(auth.user?.email ?? "");
  const [newEmail, setNewEmail] = useState(auth.user?.email ?? "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function clearFeedback() {
    setMessage("");
    setError("");
    auth.clearLinkError();
  }

  async function submit() {
    if (busy) return;
    clearFeedback();
    const normalizedEmail = email.trim().toLowerCase();
    if (!supabaseConfigured || !supabase) {
      setError("Cloud authentication is not configured in this build.");
      return;
    }
    if (!validEmail(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode === "recovery") {
      setBusy(true);
      try {
        const { error: requestError } =
          await supabase.auth.resetPasswordForEmail(normalizedEmail, {
            redirectTo: "unhaul://reset-password",
          });
        if (requestError) throw requestError;
        setMessage(
          "If the address belongs to an account and email delivery is configured, a recovery message should arrive. Delivery has not been verified.",
        );
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not request password recovery.",
        );
      } finally {
        setBusy(false);
      }
      return;
    }
    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (mode === "register" && password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "register") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { emailRedirectTo: "unhaul://account" },
        });
        if (signUpError) throw signUpError;
        setMessage(
          data.session
            ? "Account created and signed in. Your existing Guest records remain separate."
            : "The account request was accepted. Email confirmation may be required; delivery is not verified. A project admin can manually confirm private test accounts.",
        );
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (signInError) throw signInError;
        setMessage(
          "Signed in. This account uses separate local records; check the sync status below.",
        );
      }
      setPassword("");
      setConfirmation("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Authentication failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function updateEmail() {
    if (busy || !supabase) return;
    clearFeedback();
    const normalizedEmail = newEmail.trim().toLowerCase();
    if (!validEmail(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        email: normalizedEmail,
      });
      if (updateError) throw updateError;
      setMessage(
        "Email change requested. If confirmation is enabled, confirm it from the new address. The change is not verified yet.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not update the email.",
      );
    } finally {
      setBusy(false);
    }
  }

  function requestAccountPasswordReset() {
    if (busy || !supabase || !auth.user?.email) return;
    clearFeedback();
    setEmail(auth.user.email);
    setMode("recovery");
  }

  async function signOut() {
    if (busy || !supabase) return;
    clearFeedback();
    setBusy(true);
    try {
      const { error: signOutError } = await supabase.auth.signOut({
        scope: "local",
      });
      if (signOutError) throw signOutError;
      setMessage("Signed out. Account and Guest records remain separate.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign out.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page full>
      <Back />
      <BrandHeader label="ACCOUNT" />
      <Title>{auth.user ? "YOUR ACCOUNT." : "YOUR CHOICE."}</Title>
      {!supabaseConfigured && (
        <Panel backgroundColor={lime}>
          <Copy bold>Cloud sign-in is unavailable in this build.</Copy>
          <Copy>Offline Guest mode remains available on this device.</Copy>
        </Panel>
      )}
      {auth.user ? (
        <>
          <Panel backgroundColor={lime}>
            <Label>SECURE ACCOUNT</Label>
            <Copy bold>{auth.user.email ?? "Signed-in account"}</Copy>
            <Copy>
              Records on this device are stored separately from Guest and other
              accounts. Cloud sync requires the Supabase database setup to be
              complete. Guest data is never uploaded.
            </Copy>
            <Copy>
              Sync status:{" "}
              {finance.syncStatus === "syncing"
                ? "Syncing…"
                : finance.syncStatus === "synced"
                  ? "Synced"
                  : finance.syncStatus === "error"
                    ? "Needs attention"
                    : "Waiting"}
            </Copy>
            {!!finance.syncError && <Copy>{finance.syncError}</Copy>}
          </Panel>
          <Action
            title={finance.syncStatus === "syncing" ? "Syncing…" : "Sync now"}
            icon="refresh-cw"
            onPress={finance.syncNow}
          />
          <AccountInput
            label="CHANGE EMAIL ADDRESS"
            value={newEmail}
            change={setNewEmail}
          />
          <Action
            title={busy ? "Please wait…" : "Request email change"}
            icon="mail"
            onPress={() => void updateEmail()}
          />
          <Action
            title="Request password reset"
            plain
            icon="lock"
            onPress={() => void requestAccountPasswordReset()}
          />
          {mode === "recovery" && (
            <Copy>
              Enter the account email below to request a password reset link.
            </Copy>
          )}
          {mode === "recovery" && (
            <>
              <AccountInput
                label="ACCOUNT EMAIL"
                value={email}
                change={setEmail}
              />
              <Action
                title={busy ? "Requesting…" : "Send recovery request"}
                icon="mail"
                onPress={() => void submit()}
              />
            </>
          )}
          <Action
            title={busy ? "Please wait…" : "Sign out on this device"}
            plain
            icon="log-out"
            onPress={() => void signOut()}
          />
        </>
      ) : (
        <>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {(["login", "register"] as const).map((next) => (
              <Pressable
                key={next}
                accessibilityRole="button"
                accessibilityState={{ selected: mode === next }}
                onPress={() => {
                  clearFeedback();
                  setMode(next);
                }}
                style={{
                  flex: 1,
                  padding: 12,
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  borderRadius: 5,
                  backgroundColor: mode === next ? lime : undefined,
                }}
              >
                <Copy bold>{next === "login" ? "LOG IN" : "REGISTER"}</Copy>
              </Pressable>
            ))}
          </View>
          {mode === "recovery" && (
            <Copy>
              Request a one-time recovery link for the email address below.
            </Copy>
          )}
          <AccountInput label="EMAIL ADDRESS" value={email} change={setEmail} />
          {mode !== "recovery" && (
            <AccountInput
              label="PASSWORD"
              value={password}
              change={setPassword}
              password
            />
          )}
          {mode === "register" && (
            <AccountInput
              label="CONFIRM PASSWORD"
              value={confirmation}
              change={setConfirmation}
              password
            />
          )}
          <Action
            title={
              busy
                ? "Please wait…"
                : mode === "login"
                  ? "Log in"
                  : mode === "register"
                    ? "Create account"
                    : "Request recovery link"
            }
            onPress={() => void submit()}
          />
          {mode !== "recovery" && (
            <Action
              title="Forgot password?"
              plain
              icon="help-circle"
              onPress={() => {
                clearFeedback();
                setMode("recovery");
              }}
            />
          )}
          {mode === "recovery" && (
            <Action
              title="Back to log in"
              plain
              icon="arrow-left"
              onPress={() => {
                clearFeedback();
                setMode("login");
              }}
            />
          )}
          <Copy>
            Offline Guest mode keeps its data on this device. Signing in does
            not upload or merge Guest records.
          </Copy>
          <Panel>
            <Label>PRIVATE TEST ACCOUNTS</Label>
            <Copy>
              Supabase’s built-in email service currently sends only to
              project-team addresses and is limited to 2 messages per hour.
              Project admins can manually confirm test accounts in
              Authentication → Users. General registration and recovery need
              custom SMTP or a Send Email hook.
            </Copy>
          </Panel>
        </>
      )}
      {!!auth.linkError && (
        <Copy color={colors.error}>Sign-in link error: {auth.linkError}</Copy>
      )}
      {!!error && <Copy color={colors.error}>{error}</Copy>}
      {!!message && <Copy color={colors.success}>{message}</Copy>}
    </Page>
  );
}
