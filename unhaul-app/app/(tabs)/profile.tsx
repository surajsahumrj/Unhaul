import { router } from "expo-router";
import Constants from "expo-constants";
import { usePrefs } from "../../preferences";
import { useAuth } from "../../auth/context";
import { useFinance } from "../../finance/context";
import { Page, Title, Label, Panel, Copy, Action, Logo, ink, lime } from "../../ui";
import { colors } from "../../theme";
const sections = [
  {
    label: "YOU",
    links: [
      ["Name, goals & home reminder", "settings", "settings"],
      ["Challenges & history", "challenges", "award"],
      ["Already Own inventory", "inventory", "package"],
    ],
  },
  {
    label: "NOTIFICATIONS",
    links: [["Local reminders", "reminders", "bell"]],
  },
  {
    label: "PRIVACY & DATA",
    links: [["Privacy, export & erase", "privacy", "lock"]],
  },
  {
    label: "SUPPORT",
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
      <Label>UNHAUL / PROFILE</Label>
      <Title>YOUR SPACE.</Title>
      <Panel backgroundColor={lime}>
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
              plain
              onPress={() => router.push(("/" + path) as never)}
            />
          ))}
        </Panel>
      ))}
      <Logo width={110} />
      <Copy size={13} color={colors.muted}>
        Version {version} · Release candidate 2
      </Copy>
    </Page>
  );
}
