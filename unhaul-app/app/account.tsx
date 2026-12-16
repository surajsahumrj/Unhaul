import { useState } from "react";
import { Pressable, View } from "react-native";
import { Back } from "../finance/components";
import { useFinance } from "../finance/context";
import { useAuth } from "../auth/context";
import { supabase, supabaseConfigured } from "../auth/supabase";
import { friendlyAuthError } from "../auth/errors";
import {
  Action,
  Copy,
  Input,
  Label,
  Notice,
  Page,
  Panel,
  Title,
  ink,
  lime,
  paper,
} from "../ui";
import { colors } from "../theme";

type Mode = "login" | "register" | "recovery";

function AccountInput({
  label,
  value,
  change,
  password = false,
  newPassword = false,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
  password?: boolean;
  newPassword?: boolean;
}) {
  return (
    <Input
      label={label}
      value={value}
      change={change}
      secure={password}
      autoCapitalize="none"
      autoComplete={password ? (newPassword ? "new-password" : "password") : "email"}
      keyboardType={password ? "default" : "email-address"}
      max={password ? 128 : 254}
      hint={password ? "At least 8 characters" : "you@example.com"}
    />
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
          "If an account uses this address, a password reset link is on its way. Check your inbox and spam folder. Delivery can take a few minutes.",
        );
      } catch (cause) {
        setError(friendlyAuthError(cause, "Could not request password recovery."));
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
            ? "Account created and signed in. Your Guest records stay separate on this phone."
            : "Account created. Check your email for a confirmation link, then log in.",
        );
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (signInError) throw signInError;
        setMessage(
          "Signed in. This account keeps its own records, separate from Guest.",
        );
      }
      setPassword("");
      setConfirmation("");
    } catch (cause) {
      setError(friendlyAuthError(cause, "Authentication failed."));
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
        "Email change requested. Confirm it using the link sent to your new address.",
      );
    } catch (cause) {
      setError(friendlyAuthError(cause, "Could not update the email."));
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
      setMessage("Signed out. You’re now using Guest mode on this phone.");
    } catch (cause) {
      setError(friendlyAuthError(cause, "Could not sign out."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page full>
      <Back />
      <Label>UNHAUL / ACCOUNT</Label>
      <Title>{auth.user ? "YOUR ACCOUNT." : "YOUR CHOICE."}</Title>
      {!supabaseConfigured && (
        <Notice tone="warning">
          Accounts aren’t available in this version. Guest mode keeps working
          fully offline on this phone.
        </Notice>
      )}
      {auth.user ? (
        <>
          <Panel backgroundColor={lime}>
            <Label color={ink}>SIGNED IN</Label>
            <Copy bold size={17}>
              {auth.user.email ?? "Signed-in account"}
            </Copy>
            <Copy>
              Your records are saved on this phone first and backed up privately
              to your account when you are online. Guest records are never
              uploaded.
            </Copy>
            <Copy bold>
              Cloud backup:{" "}
              {finance.syncStatus === "syncing"
                ? "syncing…"
                : finance.syncStatus === "synced"
                  ? "up to date"
                  : finance.syncStatus === "error"
                    ? "needs attention"
                    : "waiting"}
            </Copy>
          </Panel>
          {!!finance.syncError && (
            <Notice tone="warning">
              {friendlyAuthError(
                Error(finance.syncError),
                "Backup paused. Your changes are kept on this phone and will upload automatically when the connection returns.",
              )}
            </Notice>
          )}
          <Action
            title={
              finance.syncStatus === "syncing" ? "Syncing…" : "Sync now"
            }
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
            title={busy ? "Please wait…" : "Sign out on this phone"}
            plain
            icon="log-out"
            disabled={busy}
            onPress={() => void signOut()}
          />
          <Copy size={13} color={colors.muted}>
            Signing out keeps this account’s records on the phone, ready for
            next time. Changes not yet backed up upload after you sign in
            again.
          </Copy>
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
                  minHeight: 48,
                  justifyContent: "center",
                  alignItems: "center",
                  padding: 12,
                  borderWidth: 1.5,
                  borderColor: ink,
                  borderRadius: 6,
                  backgroundColor: mode === next ? ink : undefined,
                }}
              >
                <Copy bold color={mode === next ? paper : ink}>
                  {next === "login" ? "LOG IN" : "CREATE ACCOUNT"}
                </Copy>
              </Pressable>
            ))}
          </View>
          {mode === "recovery" && (
            <Copy>
              Request a one-time recovery link for the email address below.
            </Copy>
          )}
          <AccountInput
            label="EMAIL ADDRESS"
            value={email}
            change={setEmail}
          />
          {mode !== "recovery" && (
            <AccountInput
              label="PASSWORD"
              value={password}
              change={setPassword}
              password
              newPassword={mode === "register"}
            />
          )}
          {mode === "register" && (
            <AccountInput
              label="CONFIRM PASSWORD"
              value={confirmation}
              change={setConfirmation}
              password
              newPassword
            />
          )}
          <Action
            disabled={busy}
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
          <Panel>
            <Label color={ink}>NO ACCOUNT NEEDED</Label>
            <Copy>
              Guest mode works fully offline and keeps everything on this phone.
              An account adds private cloud backup. Signing in never uploads or
              merges your Guest records.
            </Copy>
            <Copy size={13} color={colors.muted}>
              Confirmation and reset emails can take a few minutes. Check your
              spam folder if one doesn’t arrive.
            </Copy>
          </Panel>
        </>
      )}
      {!!auth.linkError && (
        <Notice tone="error">
          {friendlyAuthError(
            Error(auth.linkError),
            "That link has expired or was already used. Request a new one.",
          )}
        </Notice>
      )}
      {!!error && <Notice tone="error">{error}</Notice>}
      {!!message && <Notice tone="success">{message}</Notice>}
    </Page>
  );
}
