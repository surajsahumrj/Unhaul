import { Field, Back } from "../finance/components";

import { useState } from "react";
import { Toggle, Page, Title, NameField, Action, Copy, Notice } from "../ui";
import { colors } from "../theme";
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
      <Title>SETTINGS</Title>
      <NameField
        value={name}
        change={(v) => {
          mark(false);
          change(v);
        }}
      />
      <Copy size={13} color={colors.muted}>
        Leave blank to stay anonymous.
      </Copy>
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
      <Toggle
        label="Campaign message on Home"
        value={reminder}
        change={(v) => {
          mark(false);
          toggle(v);
        }}
      />
      <Copy size={13} color={colors.muted}>
        Shows a daily campaign message on Home. This does not send
        notifications; set those in Profile → Local reminders.
      </Copy>
      <Action
        disabled={busy}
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
        prefs.reminder === reminder && (
          <Notice tone="success">Settings saved.</Notice>
        )}
    </Page>
  );
}
