import { useState } from "react";
import { router } from "expo-router";
import { Back } from "../finance/components";
import { useAuth } from "../auth/context";
import { AccountPasswordInput } from "../auth/components";
import { supabase } from "../auth/supabase";
import { friendlyAuthError } from "../auth/errors";
import { Action, Copy, Notice, Page, Title } from "../ui";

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
      setError(friendlyAuthError(cause, "Could not update the password. Try again."));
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
            disabled={busy}
            title={busy ? "Updating…" : "Update password"}
            icon="lock"
            onPress={() => void updatePassword()}
          />
        </>
      ) : (
        <Notice tone="warning">
          Open the reset link from your email on this phone to choose a new
          password. If it has expired, request a new one from Account.
        </Notice>
      )}
      {!!auth.linkError && (
        <Notice tone="error">
          {friendlyAuthError(
            Error(auth.linkError),
            "That reset link has expired or was already used. Request a new one from Account.",
          )}
        </Notice>
      )}
      {!!error && <Notice tone="error">{error}</Notice>}
      {!!message && <Notice tone="success">{message}</Notice>}
      <Action
        title="Back to account"
        plain
        icon="arrow-left"
        onPress={() => router.replace("/account")}
      />
    </Page>
  );
}
