import { useState } from "react";
import { router } from "expo-router";
import { useAuth } from "../auth/context";
import { AuthField, AuthProgress, useAuthForm } from "../auth/components";
import { supabase } from "../auth/supabase";
import { Action, Copy, Logo, Notice, Page, Title } from "../ui";
import { usePrefs } from "../preferences";

export default function ResetPassword() {
  const auth = useAuth();
  const { prefs } = usePrefs();
  const form = useAuthForm(auth.notify);
  const [password, change] = useState("");
  const [confirmation, confirm] = useState("");
  const busy = form.busy || auth.checkingLink;
  function leave() {
    auth.finishRecovery();
    router.replace(prefs.complete ? "/account" : "/welcome");
  }
  function update() {
    if (!supabase || busy || !auth.recovering || !auth.user) return;
    if (!form.check("reset", "", password, confirmation)) return;
    const client = supabase.auth;
    void form.run(async () => {
      const { data, error } = await client.updateUser({ password });
      if (error) throw error;
      if (!data.user) throw Error();
      change("");
      confirm("");
      leave();
      return "Password updated. Use the new password next time you log in.";
    });
  }
  return (
    <Page full>
      <Logo />
      <Title>RESET PASSWORD.</Title>
      {busy && <AuthProgress />}
      {auth.recovering && auth.user ? (
        <>
          <Copy>Choose a new password for {auth.user.email}.</Copy>
          <AuthField
            form={form}
            field="password"
            label="New password"
            value={password}
            change={change}
            creating
            next="confirmation"
          />
          <AuthField
            form={form}
            field="confirmation"
            label="Confirm new password"
            value={confirmation}
            change={confirm}
            creating
            submit={update}
          />
          <Action tone="accent"
            disabled={busy}
            title={busy ? "Updating…" : "Update password"}
            icon="lock"
            onPress={update}
          />
        </>
      ) : (
        !busy && (
          <Notice tone="warning">
            Open the latest password recovery link on the phone where you
            requested it.
          </Notice>
        )
      )}
      <Action
        disabled={busy}
        title={
          !prefs.complete
            ? "Continue"
            : auth.user
              ? "Back to account"
              : "Back to log in"
        }
        plain
        icon="arrow-left"
        onPress={leave}
      />
    </Page>
  );
}
