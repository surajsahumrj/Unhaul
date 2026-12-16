import { Share, Alert } from "react-native";
import { BrandHeader, Page, Title, Label, Panel, Copy, Action } from "../ui";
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
    "Only people who can access your device or a copy you choose to share. There is no public feed.",
  ],
  [
    "Why didn’t I get an alert?",
    "Check Profile → Reminders, phone permission, battery restrictions and the scheduled time. Open UNHAUL to refresh upcoming reminders.",
  ],
  [
    "Will I lose records if I uninstall?",
    "Yes. Export a private copy from Profile first. Updates signed with the same app identity normally preserve local data. Expo Go data is separate.",
  ],
];
export default function Help() {
  return (
    <Page full>
      <Back />
      <BrandHeader label="HELP & FAQ" />
      <Title>NEED HELP?</Title>
      {faq.map(([q, a]) => (
        <Panel key={q}>
          <Copy bold>{q}</Copy>
          <Copy>{a}</Copy>
        </Panel>
      ))}
      <Label>TAKE THE CAMPAIGN WITH YOU</Label>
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
