import { Summary, Recent } from "../../finance/components";
import { useFinance, useReport } from "../../finance/context";
import { router } from "expo-router";
import { View } from "react-native";

import {
  Page,
  Title,
  Label,
  Copy,
  Panel,
  Row,
  Action,
  Mark,
  ink,
  paper,
  lime,
} from "../../ui";
import { usePrefs } from "../../preferences";
const prompts = [
  "TREND ≠ NEED.",
  "YOUR CART CAN WAIT.",
  "WEAR IT AGAIN.",
  "WOULD YOU PAY FULL PRICE?",
  "BORROW BEFORE YOU BUY.",
  "WHAT DO YOU ALREADY OWN?",
  "BUY LESS. MEAN IT.",
];
export default function Home() {
  const { today: day } = useFinance();
  const data = useReport(day.slice(0, 7));
  const { prefs } = usePrefs();
  const today = new Date(day + "T12:00:00");
  return (
    <Page>
      <Row>
        <Label>UNHAUL. / HOME</Label>
        <Label>
          {today
            .toLocaleDateString("en-IN", { month: "short", year: "numeric" })
            .toUpperCase()}
        </Label>
      </Row>
      {prefs.name && <Copy bold>Hello, {prefs.name}</Copy>}
      <Title>BUY LESS.{"\n"}MEAN IT.</Title>
      <Panel backgroundColor={ink}>
        <Row>
          <Label color={paper}>MONTHLY SPENDING</Label>
          <Mark />
        </Row>
        <Summary data={data} />
        <View
          style={{
            borderTopWidth: 1,
            borderColor: "#595752",
            paddingTop: 14,
            flexDirection: "row",
            gap: 12,
          }}
        >
          {["Estimated spending avoided", "Products on pause"].map((s, i) => (
            <View key={s} style={{ flex: 1 }}>
              <Copy display size={30} color={lime}>
                {i ? "0" : "₹0"}
              </Copy>
              <Copy size={13} color={paper}>
                {s}
              </Copy>
            </View>
          ))}
        </View>
      </Panel>
      <Panel backgroundColor={lime}>
        <Label>21-DAY PAUSE</Label>
        <Copy display size={28}>
          NO ACTIVE CHALLENGE
        </Copy>
        <View style={{ flexDirection: "row", gap: 3 }}>
          {Array.from({ length: 21 }, (_, i) => (
            <View key={i} style={{ height: 15, flex: 1, borderWidth: 1 }} />
          ))}
        </View>
      </Panel>
      <Label>QUICK ACTIONS</Label>
      <Action
        title="Explore the Pause Cart"
        icon="pause-circle"
        onPress={() => router.navigate("/pause")}
      />
      <Action
        plain
        title="Add expense"
        icon="credit-card"
        onPress={() =>
          router.push({
            pathname: "/entry",
            params: { kind: "expense", month: day.slice(0, 7) },
          })
        }
      />
      {prefs.reminder && (
        <>
          <Label>TODAY’S REMINDER</Label>
          <Copy display size={32}>
            {prompts[today.getDay()]}
          </Copy>
        </>
      )}
      <Recent rows={data.rows} />
    </Page>
  );
}
