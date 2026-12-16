import { router } from "expo-router";
import { useState } from "react";
import { Switch } from "react-native";
import { Page, Title, NameField, Action, Copy, Row, lime, ink } from "../ui";
import { usePrefs } from "../preferences";
export default function Settings() {
  const { prefs, save, busy } = usePrefs();
  const [name, change] = useState(prefs.name);
  const [reminder, toggle] = useState(prefs.reminder);
  const [submitted, mark] = useState(false);
  return (
    <Page full>
      <Action
        title="Back"
        plain
        icon="arrow-left"
        onPress={() => router.back()}
      />
      <Title>SETTINGS</Title>
      <NameField
        value={name}
        change={(v) => {
          mark(false);
          change(v);
        }}
      />
      <Copy>Leave blank to use Guest.</Copy>
      <Row>
        <Copy bold>Daily reminder</Copy>
        <Switch
          accessibilityLabel="Daily reminder"
          trackColor={{ true: lime }}
          thumbColor={ink}
          value={reminder}
          onValueChange={(v) => {
            mark(false);
            toggle(v);
          }}
        />
      </Row>
      <Copy>
        Show a campaign message on Home. This does not send notifications.
      </Copy>
      <Action
        title={busy ? "Saving…" : "Save settings"}
        icon="check"
        onPress={() => {
          mark(true);
          save({ ...prefs, name: name.trim(), reminder });
        }}
      />
      {submitted &&
        !busy &&
        prefs.name === name.trim() &&
        prefs.reminder === reminder && <Copy bold>Saved on this device.</Copy>}
    </Page>
  );
}
