import { View } from "react-native";
import { router } from "expo-router";
import { usePrefs } from "../../preferences";
import { useAuth } from "../../auth/context";
import {
  Mark,
  Row,
  ink,
  Page,
  Title,
  Label,
  Panel,
  Copy,
  Action,
  lime,
} from "../../ui";
const links = [
  ["Personal goals & settings", "settings", "settings"],
  ["Challenges & history", "challenges", "award"],
  ["Already Own", "inventory", "package"],
  ["Local reminders", "reminders", "bell"],
  ["Privacy & data", "privacy", "lock"],
  ["Help & FAQ", "help", "help-circle"],
  ["About UNHAUL & SDG 12", "about", "info"],
] as const;
export default function Profile() {
  const { prefs } = usePrefs();
  const { user } = useAuth();
  return (
    <Page>
      <Row>
        <Label>PROFILE</Label>
        <View style={{ backgroundColor: ink, borderRadius: 8, padding: 10 }}>
          <Mark size={42} />
        </View>
      </Row>
      <Title>YOUR SPACE.</Title>
      <Panel backgroundColor={lime}>
        <Label>ON THIS DEVICE</Label>
        <Copy bold size={24}>
          {prefs.name || "Guest"}
        </Copy>
        {user?.email && <Copy>Signed in as {user.email}</Copy>}
        {!!prefs.goals && (
          <>
            <Label>MY GOALS</Label>
            <Copy>{prefs.goals}</Copy>
          </>
        )}
        <Copy>Daily dashboard reminder {prefs.reminder ? "on" : "off"}</Copy>
      </Panel>
      <Action
        title={user ? "Cloud account & security" : "Sign in or create account"}
        icon="user"
        plain={!!user}
        onPress={() => router.push("/account")}
      />
      {links.map(([title, path, icon], i) => (
        <Action
          key={path}
          title={title}
          icon={icon}
          plain={i !== 1}
          onPress={() => router.push("/" + path)}
        />
      ))}
      <Label>UNHAUL / v1.0.0 · RC 1</Label>
    </Page>
  );
}
