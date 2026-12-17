import { router } from "expo-router";
import Constants from "expo-constants";
import { usePrefs } from "../../preferences";
import { useAuth } from "../../auth/context";
import { useFinance } from "../../finance/context";
import { Page, Row, Mark, Title, Label, Panel, Copy, Action, ink } from "../../ui";
import { colors } from "../../theme";
const sections = [
  {
    label: "Goals & activity",
    links: [
      ["Name, goals & home reminder", "settings", "settings"],
      ["Challenges & history", "challenges", "award"],
      ["Already Own inventory", "inventory", "package"],
    ],
  },
  {
    label: "Notifications",
    links: [["Local reminders", "reminders", "bell"]],
  },
  {
    label: "Privacy & data",
    links: [["Privacy, export & erase", "privacy", "lock"]],
  },
  {
    label: "Help & information",
    links: [
      ["Help & FAQ", "help", "help-circle"],
      ["About UNHAUL & SDG 12", "about", "info"],
    ],
  },
] as const;
export default function Profile() {
  const { prefs } = usePrefs();
  const { user } = useAuth();
  const { syncStatus } = useFinance();
  const version = Constants.expoConfig?.version ?? "1.0.0";
  return (
    <Page>
      <Row><Title>Profile</Title><Mark alternate size={44} /></Row>
      <Panel>
        <Label color={ink}>{user ? "SIGNED IN" : "GUEST · THIS DEVICE ONLY"}</Label>
        <Copy bold size={22}>
          {prefs.name || (user ? "Your account" : "Guest")}
        </Copy>
        {user?.email && <Copy>{user.email}</Copy>}
        {user && (
          <Copy size={13}>
            Cloud backup:{" "}
            {syncStatus === "synced"
              ? "up to date"
              : syncStatus === "syncing"
                ? "syncing…"
                : syncStatus === "error"
                  ? "needs attention"
                  : "waiting"}
          </Copy>
        )}
        {!!prefs.goals && (
          <>
            <Label color={ink}>MY GOALS</Label>
            <Copy>{prefs.goals}</Copy>
          </>
        )}
      </Panel>
      <Action
        title={user ? "Account, sync & security" : "Sign in or create account"}
        icon="user"
        plain={!!user}
        onPress={() => router.push("/account")}
      />
      {sections.map((section) => (
        <Panel key={section.label}>
          <Label color={ink}>{section.label}</Label>
          {section.links.map(([title, path, icon]) => (
            <Action
              key={path}
              title={title}
              icon={icon}
              tone="link"
              onPress={() => router.push(("/" + path) as never)}
            />
          ))}
        </Panel>
      ))}

      <Copy size={13} color={colors.muted}>
        Version {version} · Release candidate 3
      </Copy>
    </Page>
  );
}
