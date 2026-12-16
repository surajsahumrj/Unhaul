import { Alert, Modal, View, ActivityIndicator } from "react-native";
import { useState } from "react";
import { Directory, FileMode } from "expo-file-system";
import { usePrefs } from "../preferences";
import {
  Toggle,
  Page,
  Title,
  Label,
  Copy,
  Action,
  Panel,
  ink,
  paper,
} from "../ui";
import { Back } from "../finance/components";
import { useFinance } from "../finance/context";
import { useAuth } from "../auth/context";
import { colors } from "../theme";
import { exportData, reset } from "../personal/model";
import { sync } from "../personal/notifications";
export default function Privacy() {
  const { prefs, save, busy } = usePrefs(),
    { db, refresh, select } = useFinance();
  const [loading, set] = useState(false);
  const { user } = useAuth();
  async function download() {
    set(true);
    try {
      const folder = await Directory.pickDirectoryAsync();
      const file = folder.createFile(
        "UNHAUL-" + Date.now() + ".json",
        "application/json",
      );
      const handle = file.open(FileMode.WriteOnly);
      try {
        const encoder = new TextEncoder();
        let buffer = "";
        for (const part of exportData(db, prefs)) {
          buffer += part;
          if (buffer.length >= 65536) {
            await handle.writeBytes(encoder.encode(buffer));
            buffer = "";
          }
        }
        if (buffer) await handle.writeBytes(encoder.encode(buffer));
      } finally {
        handle.close();
      }
      Alert.alert("Export saved", file.name);
    } catch {
      Alert.alert(
        "Export incomplete",
        "If you cancelled, no further action is needed. Otherwise check space and folder access. Remove any incomplete copy before retrying.",
      );
    } finally {
      set(false);
    }
  }
  async function erase() {
    set(true);
    try {
      reset(db);
      select("");
      refresh();
      try {
        await sync(db);
      } catch {
        Alert.alert(
          "Check phone settings",
          "Local records cleared. Disable notifications in phone settings if an alert remains.",
        );
      }
      await save({ complete: false, name: "", reminder: true });
    } catch {
      Alert.alert(
        "Reset failed",
        "Close and reopen UNHAUL before trying again.",
      );
    } finally {
      set(false);
    }
  }
  return (
    <Page full>
      <Back />
      <Title>YOUR DATA.</Title>
      {user ? (
        <Copy>
          You are signed in as {user.email ?? "your account"}. Records are saved
          on this phone and backed up privately to your account, where only you
          can read them. Guest records on this phone stay separate and are never
          uploaded.
        </Copy>
      ) : (
        <Copy>
          You are using Guest mode. Records stay in this app on this phone and
          are not backed up anywhere. Your phone lock helps keep them private.
          Create an account in Profile if you want a private cloud backup.
        </Copy>
      )}
      <Panel>
        {(["discreet", "mask"] as const).map((key, i) => {
          const title = i
            ? "Hide receipt details by default"
            : "Keep Home discreet";
          return (
            <Toggle
              key={key}
              label={title}
              disabled={busy}
              value={!!prefs[key]}
              change={(value) => save({ ...prefs, [key]: value })}
            />
          );
        })}
        <Copy size={13} color={colors.muted}>
          Discreet Home hides your greeting, financial details, products and
          activity. Other screens remain accessible. Receipt privacy starts new
          previews without names, dates or amounts.
        </Copy>
      </Panel>
      <Label color={ink}>EXPORT A COPY</Label>
      <Copy>
        Saves everything as a JSON file: your name, notes, photos, financial
        records and preferences. The file is not encrypted, so anyone who can
        open it can read your personal information. Choose a private folder and
        don’t share it. There is no in-app import yet.
      </Copy>
      <Action
        title="Export all records"
        icon="download"
        onPress={() =>
          Alert.alert(
            "Save private data outside the app?",
            "Other apps with folder access may read this file.",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Choose folder", onPress: download },
            ],
          )
        }
      />
      <Label color={colors.danger}>DANGER ZONE</Label>
      <Action
        tone="danger"
        title={user ? "Erase this account’s data" : "Erase Guest data & reset"}
        icon="trash-2"
        onPress={() =>
          Alert.alert(
            "Erase all UNHAUL data?",
            (user
              ? "This permanently deletes this account’s records, photos, saved receipts, challenge history, goals and settings on this phone AND in your cloud backup the next time it syncs. "
              : "This permanently deletes your Guest records, photos, saved receipts, challenge history, goals and settings on this phone. ") +
              "Reminders will be cancelled. This cannot be undone. Copies you exported or shared remain outside the app.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Erase everything",
                style: "destructive",
                onPress: erase,
              },
            ],
          )
        }
      />
      <Modal visible={loading} transparent onRequestClose={() => {}}>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: paper,
          }}
        >
          <ActivityIndicator color={ink} size="large" />
          <Copy>Working on your data… please keep UNHAUL open.</Copy>
        </View>
      </Modal>
    </Page>
  );
}
