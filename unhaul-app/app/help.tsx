import { Share, Alert } from "react-native";
import { Page, Title, Label, Panel, Copy, Action, Heading, ink } from "../ui";
import { Back } from "../finance/components";
const faq = [
  [
    "When does a pause end?",
    "After 21 full days. On Day 21, one day may still remain. You can end early, exempt urgent needs or extend once the wait is complete.",
  ],
  [
    "Where is my purchase?",
    "A buy decision starts no payment. Once you have paid, open the archived product and link an existing expense or record a new one.",
  ],
  [
    "Is avoided spending money saved?",
    "It estimates what you chose not to buy. Your bank balance is unchanged.",
  ],
  [
    "Can I miss a check-in?",
    "Yes. Weekly challenges count seven separate days at your pace. Missed days keep previous progress.",
  ],
  [
    "Who sees my progress?",
    "Only you. There is no public feed. With an account, your backup is private to your sign-in. Anyone who can unlock your phone, or a copy you choose to share, can also see it.",
  ],
  [
    "Do I need an account?",
    "No. Guest mode works fully offline on this phone. An account adds a private cloud backup so you can restore your records after reinstalling or on a new phone. Guest records are never uploaded.",
  ],
  [
    "Why didn’t I get an alert?",
    "Check Profile → Reminders, phone permission, battery restrictions and the scheduled time. Open UNHAUL to refresh upcoming reminders.",
  ],
  [
    "Will I lose records if I uninstall?",
    "Guest records: yes, unless you export a copy first (Profile → Privacy & data). Account records: changes that finished backing up come back when you sign in again; check Account shows “up to date” before uninstalling. Installing an update of the same app keeps your data.",
  ],
];
export default function Help() {
  return (
    <Page full>
      <Back />
      <Title>NEED HELP?</Title>
      {faq.map(([q, a]) => (
        <Panel key={q}>
          <Heading>{q}</Heading>
          <Copy>{a}</Copy>
        </Panel>
      ))}
      <Label color={ink}>TAKE THE CAMPAIGN WITH YOU</Label>
      <Action
        title="Share campaign message"
        icon="share-2"
        onPress={() =>
          Share.share({
            message:
              "UNHAUL. DON’T BUY THE HYPE. Before your next non-essential purchase, pause and ask what you already own. BUY LESS. MEAN IT. #MyUnhaul",
          }).catch(() => Alert.alert("Sharing unavailable"))
        }
      />
    </Page>
  );
}
