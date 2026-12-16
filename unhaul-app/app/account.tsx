import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { Back } from "../finance/components";
import { useFinance } from "../finance/context";
import { useAuth } from "../auth/context";
import { supabase, supabaseConfigured } from "../auth/supabase";
import { friendlyAuthError } from "../auth/errors";
import {
  Action,
  Copy,
  Logo,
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

import { AuthField, AuthProgress, useAuthForm } from "../auth/components";

type Mode = "login" | "register" | "recovery";
let nextRequest = 0;

export default function Account() {
  const auth = useAuth();
  const finance = useFinance();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState(auth.user?.email ?? "");
  const [newEmail, setNewEmail] = useState(auth.user?.email ?? "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const form = useAuthForm(auth.notify);
  const busy = form.busy || auth.checkingLink;
  const [remaining, countdown] = useState(() =>
    Math.max(0, Math.ceil((nextRequest - Date.now()) / 1000)),
  );
  useEffect(() => {
    if (!remaining) return;
    const timer = setTimeout(
      () =>
        countdown(Math.max(0, Math.ceil((nextRequest - Date.now()) / 1000))),
      1000,
    );
    return () => clearTimeout(timer);
  }, [remaining]);
  function cooldown() {
    nextRequest = Date.now() + 60000;
    countdown(60);
  }
  function switchMode(next: Mode) {
    if (busy) return;
    form.setIssues({});
    setPassword("");
    setConfirmation("");
    setMode(next);
  }
  function submit(resend = false) {
    if (
      !supabase ||
      busy ||
      ((resend || mode !== "login") && Date.now() < nextRequest)
    )
      return;
    if (!form.check(resend ? "email" : mode, email, password, confirmation))
      return;
    const client = supabase.auth;
    const address = email.trim().toLowerCase();
    const options = { emailRedirectTo: "unhaul://account" };
    void form.run(
      async () => {
        if (mode === "recovery") {
          const { error } = await client.resetPasswordForEmail(address, {
            redirectTo: "unhaul://reset-password",
          });
          if (error) throw error;
          cooldown();
          return "Password reset requested. If eligible, check your inbox and spam folder. Open the latest link on this phone.";
        }
        if (resend) {
          const { error } = await client.resend({
            type: "signup",
            email: address,
            options,
          });
          if (error) throw error;
          cooldown();
          return "Confirmation requested. If verification is needed, check your inbox and spam folder.";
        }
        const credentials = { email: address, password };
        const { data, error } =
          mode === "register"
            ? await client.signUp({ ...credentials, options })
            : await client.signInWithPassword(credentials);
        if (error) throw error;
        if (!data.user) throw Error();
        setPassword("");
        setConfirmation("");
        if (data.session)
          return "You’re signed in. Guest records remain separate.";
        if (mode !== "register") throw Error();
        cooldown();
        setMode("login");
        return "Request accepted. If verification is needed, check your email and open the latest link on this phone.";
      },
      (cause) => {
        if (
          cause &&
          typeof cause === "object" &&
          "status" in cause &&
          cause.status === 429
        )
          cooldown();
      },
    );
  }
  function updateEmail() {
    if (!supabase || busy || !form.check("email", newEmail)) return;
    const client = supabase.auth;
    void form.run(async () => {
      const { error } = await client.updateUser(
        { email: newEmail.trim().toLowerCase() },
        { emailRedirectTo: "unhaul://account" },
      );
      if (error) throw error;
      return "Email change requested. Check both inboxes for any required confirmation.";
    });
  }

  return (
    <Page full>
      <Back />
      <Logo />
      {busy && <AuthProgress />}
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
            title={finance.syncStatus === "syncing" ? "Syncing…" : "Sync now"}
            icon="refresh-cw"
            onPress={finance.syncNow}
          />
          <AuthField
            form={form}
            field="email"
            label="CHANGE EMAIL ADDRESS"
            value={newEmail}
            change={setNewEmail}
            submit={updateEmail}
          />
          <Action
            disabled={busy}
            title="Request email change"
            icon="mail"
            onPress={updateEmail}
          />
          <Action
            disabled={busy || remaining > 0 || !auth.user.email}
            title={
              remaining
                ? "Request reset in " + remaining + "s"
                : "Request password reset"
            }
            plain
            icon="lock"
            onPress={() => {
              const address = auth.user?.email;
              if (!address || !supabase || Date.now() < nextRequest) return;
              const client = supabase.auth;
              void form.run(async () => {
                const { error } = await client.resetPasswordForEmail(address, {
                  redirectTo: "unhaul://reset-password",
                });
                if (error) throw error;
                cooldown();
                return "Password reset requested. Check your email and open the latest link on this phone.";
              });
            }}
          />
          <Action
            title="Sign out on this phone"
            plain
            icon="log-out"
            disabled={busy}
            onPress={() =>
              void form.run(async () => {
                await auth.signOut();
                return "Signed out. Your records remain on this phone.";
              })
            }
          />
          <Copy size={13} color={colors.muted}>
            Signing out keeps this account’s records on the phone, ready for
            next time. Changes not yet backed up upload after you sign in again.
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
                disabled={busy}
                onPress={() => switchMode(next)}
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
          <AuthField
            form={form}
            field="email"
            label="EMAIL ADDRESS"
            value={email}
            change={setEmail}
            next={mode === "recovery" ? undefined : "password"}
            submit={() => submit()}
          />
          {mode !== "recovery" && (
            <AuthField
              key={mode}
              form={form}
              field="password"
              label="PASSWORD"
              value={password}
              change={setPassword}
              creating={mode === "register"}
              next={mode === "register" ? "confirmation" : undefined}
              submit={() => submit()}
            />
          )}
          {mode === "register" && (
            <AuthField
              form={form}
              field="confirmation"
              label="CONFIRM PASSWORD"
              value={confirmation}
              change={setConfirmation}
              creating
              submit={() => submit()}
            />
          )}
          <Action
            disabled={
              busy || !supabaseConfigured || (mode !== "login" && remaining > 0)
            }
            title={
              busy
                ? "Please wait…"
                : mode === "login"
                  ? "Log in"
                  : remaining
                    ? "Try again in " + remaining + "s"
                    : mode === "register"
                      ? "Create account"
                      : "Request recovery link"
            }
            onPress={() => submit()}
          />
          {mode !== "recovery" && (
            <Action
              disabled={busy || !supabaseConfigured || remaining > 0}
              plain
              icon="mail"
              title={
                remaining
                  ? "Resend confirmation in " + remaining + "s"
                  : "Resend confirmation email"
              }
              onPress={() => submit(true)}
            />
          )}
          <Action
            disabled={busy}
            plain
            icon={mode === "recovery" ? "arrow-left" : "help-circle"}
            title={mode === "recovery" ? "Back to log in" : "Forgot password?"}
            onPress={() =>
              switchMode(mode === "recovery" ? "login" : "recovery")
            }
          />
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
    </Page>
  );
}
