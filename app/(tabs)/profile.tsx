import { router } from "expo-router";
import { usePrefs } from "../../preferences";
import { Page, Title, Label, Panel, Copy, Action, lime } from "../../ui";
export default function Profile() {
  const { prefs } = usePrefs();
  return (
    <Page>
      <Label>UNHAUL. / PROFILE</Label>
      <Title>YOUR SPACE.</Title>
      <Panel backgroundColor={lime}>
        <Label>ON THIS DEVICE</Label>
        <Copy bold size={24}>
          {prefs.name || "Guest"}
        </Copy>
        <Copy>Daily dashboard reminder {prefs.reminder ? "on" : "off"}</Copy>
      </Panel>
      <Action
        title="Settings"
        icon="settings"
        plain
        onPress={() => router.push("/settings")}
      />
      <Action
        title="About UNHAUL & SDG 12"
        icon="info"
        plain
        onPress={() => router.push("/about")}
      />
      <Label>UNHAUL / v0.4.0</Label>
    </Page>
  );
}
