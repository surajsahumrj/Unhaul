import { useState } from "react";
import { Alert, Switch, Linking } from "react-native";
import { Back, Choices, Field } from "../finance/components";
import { useFinance } from "../finance/context";
import { InputError } from "../finance/ledger";
import {
  settings,
  defaults,
  messages,
  validate,
  enabled,
  Settings,
} from "../personal/planner";
import { permission, sync } from "../personal/notifications";
import { Title, Copy, Action, Row, Page, lime, ink } from "../ui";
export default function Reminders() {
  const { db } = useFinance();
  const [p, set] = useState(() => settings(db)),
    [busy, wait] = useState(false);
  async function apply(next: Settings) {
    wait(true);
    try {
      validate(next);
      if (enabled(next) && !(await permission())) {
        set(settings(db));
        Alert.alert(
          "Notifications are off",
          "You can allow them in Android settings. Everything else still works.",
        );
        return;
      }
      db.runSync(
        "INSERT OR REPLACE INTO reminders(id,settings) VALUES(1,?)",
        JSON.stringify(next),
      );
      set(next);
      const allowed = await sync(db);
      Alert.alert(
        allowed ? "Reminder settings saved" : "Scheduled reminders cancelled",
      );
    } catch (e) {
      Alert.alert(
        "Check reminders",
        e instanceof InputError
          ? e.message
          : "Check phone permissions and try saving again.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Page full>
      <Back />
      <Title>REMINDERS.</Title>
      <Copy>
        Optional, local and private. Alerts omit amounts and product names. Your
        phone controls delivery time.
      </Copy>
      {(["pause", "finish", "reviews", "daily"] as const).map((k, i) => {
        const label = [
          "Pause milestones",
          "Challenge completions",
          "7 and 30-day reviews",
          "Daily mindful reminder",
        ][i];
        return (
          <Row key={k}>
            <Copy bold>{label}</Copy>
            <Switch
              disabled={busy}
              accessibilityLabel={label}
              value={p[k]}
              trackColor={{ true: lime }}
              thumbColor={ink}
              onValueChange={(v) => set({ ...p, [k]: v })}
            />
          </Row>
        );
      })}
      {(p.daily || p.reviews) && (
        <Field
          label="LOCAL TIME · DAILY & REVIEWS · HH:MM"
          value={p.time}
          change={(time) => set({ ...p, time })}
        />
      )}
      {p.daily && (
        <Choices
          label="DAILY MESSAGE"
          items={messages}
          value={p.message}
          change={(message) => set({ ...p, message })}
        />
      )}
      {busy ? (
        <Copy>Updating local reminders…</Copy>
      ) : (
        <>
          <Action title="Save reminders" icon="bell" onPress={() => apply(p)} />
          <Action
            plain
            title="Disable & cancel all"
            icon="bell-off"
            onPress={() => apply(defaults)}
          />
        </>
      )}
      <Action
        plain
        title="Phone settings"
        icon="settings"
        onPress={() =>
          Linking.openSettings().catch(() =>
            Alert.alert("Open your phone settings manually."),
          )
        }
      />
    </Page>
  );
}
