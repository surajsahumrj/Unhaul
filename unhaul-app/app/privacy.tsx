import { Alert, Switch, Modal, View, ActivityIndicator } from "react-native";
import { useState } from "react";
import { Directory, FileMode } from "expo-file-system";
import { usePrefs } from "../preferences";
import {
  BrandHeader,
  Page,
  Title,
  Label,
  Copy,
  Action,
  Row,
  Panel,
  lime,
  ink,
  paper,
} from "../ui";
import { Back } from "../finance/components";
import { useFinance } from "../finance/context";
import { exportData, reset } from "../personal/model";
import { sync } from "../personal/notifications";
export default function Privacy() {
  const { prefs, save, busy } = usePrefs(),
    { db, refresh, select } = useFinance();
  const [loading, set] = useState(false);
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
      <BrandHeader label="PRIVACY" />
      <Title>YOUR DATA.</Title>
      <Copy>
        Records stay in this app on your device. There is no UNHAUL account,
        cloud sync or recovery service. Your phone lock helps keep your data
        private.
      </Copy>
      <Panel>
        {(["discreet", "mask"] as const).map((key, i) => {
          const title = i
            ? "Hide receipt details by default"
            : "Keep Home discreet";
          return (
            <Row key={key}>
              <Copy bold>{title}</Copy>
              <Switch
                accessibilityLabel={title}
                disabled={busy}
                value={!!prefs[key]}
                trackColor={{ true: lime }}
                thumbColor={ink}
                onValueChange={(value) => save({ ...prefs, [key]: value })}
              />
            </Row>
          );
        })}
        <Copy size={13}>
          Discreet Home hides your greeting, financial details, products and
          activity. Other screens remain accessible. Receipt privacy starts new
          previews without names, dates or amounts.
        </Copy>
      </Panel>
      <Label>PORTABLE JSON</Label>
      <Copy>
        The full export includes your name, notes, photos, financial records and
        preferences. It is unencrypted. Choose a private local folder. There is
        no in-app import yet.
      </Copy>
      <Action
        title="Export all records"
        icon="download"
        onPress={() =>
          Alert.alert(
            "Save private data outside the app?",
            "Other apps with folder access may read this file.",
            [{ text: "Cancel" }, { text: "Choose folder", onPress: download }],
          )
        }
      />
      <Action
        plain
        title="Erase data & reset"
        icon="trash-2"
        onPress={() =>
          Alert.alert(
            "Erase all UNHAUL data?",
            "This permanently deletes your local records, photos, saved receipts, challenge history, goals and settings. Reminders will be cancelled. Copies you exported or shared remain outside the app.",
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
          <ActivityIndicator color={ink} />
          <Copy>Updating your data…</Copy>
        </View>
      </Modal>
    </Page>
  );
}
