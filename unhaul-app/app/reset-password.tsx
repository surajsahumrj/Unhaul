import { useState } from "react";
import { router } from "expo-router";
import { Back } from "../finance/components";
import { useAuth } from "../auth/context";
import { AccountPasswordInput } from "../auth/components";
import { supabase } from "../auth/supabase";
import { Action, Copy, Page, Title } from "../ui";

export default function ResetPassword() {
  const auth = useAuth();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function updatePassword() {
    if (busy || !supabase) return;
    setError("");
    setMessage("");
    if (!auth.user) {
      setError("Open a valid password recovery link before changing the password.");
      return;
    }
    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      setMessage("Password updated for this account.");
      setPassword("");
      setConfirmation("");
      router.replace("/account");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not update the password.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page full>
      <Back />
      <Title>RESET PASSWORD.</Title>
      {auth.user ? (
        <>
          <Copy>Choose a new password for {auth.user.email}.</Copy>
          <AccountPasswordInput
            label="NEW PASSWORD"
            value={password}
            change={setPassword}
          />
          <AccountPasswordInput
            label="CONFIRM NEW PASSWORD"
            value={confirmation}
            change={setConfirmation}
          />
          <Action
            title={busy ? "Updating…" : "Update password"}
            icon="lock"
            onPress={() => void updatePassword()}
          />
        </>
      ) : (
        <Copy>
          The recovery link has not established a secure session. Return to
          Account and request a new link.
        </Copy>
      )}
      {!!auth.linkError && <Copy>Recovery link error: {auth.linkError}</Copy>}
      {!!error && <Copy>{error}</Copy>}
      {!!message && <Copy>{message}</Copy>}
      <Action
        title="Back to account"
        plain
        icon="arrow-left"
        onPress={() => router.replace("/account")}
      />
    </Page>
  );
}
