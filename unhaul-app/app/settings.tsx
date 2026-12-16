import { Field, Back } from "../finance/components";

import { useState } from "react";
import { Switch } from "react-native";
import {
  BrandHeader,
  Page,
  Title,
  NameField,
  Action,
  Copy,
  Row,
  lime,
  ink,
} from "../ui";
import { usePrefs } from "../preferences";
export default function Settings() {
  const { prefs, save, busy } = usePrefs();
  const [goals, goal] = useState(prefs.goals ?? "");
  const [name, change] = useState(prefs.name);
  const [reminder, toggle] = useState(prefs.reminder);
  const [submitted, mark] = useState(false);
  return (
    <Page full>
      <Back />
      <BrandHeader label="PREFERENCES" />
      <Title>SETTINGS</Title>
      <NameField
        value={name}
        change={(v) => {
          mark(false);
          change(v);
        }}
      />
      <Copy>Leave blank to use Guest.</Copy>
      <Field
        label="PERSONAL GOALS · OPTIONAL"
        hint="Use up what I have before replacing it"
        max={500}
        value={goals}
        change={(v) => {
          mark(false);
          goal(v);
        }}
      />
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
          save({ ...prefs, name: name.trim(), goals: goals.trim(), reminder });
        }}
      />
      {submitted &&
        !busy &&
        (prefs.goals ?? "") === goals.trim() &&
        prefs.name === name.trim() &&
        prefs.reminder === reminder && <Copy bold>Saved on this device.</Copy>}
    </Page>
  );
}
