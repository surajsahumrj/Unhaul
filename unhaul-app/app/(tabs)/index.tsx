import { cart } from "../../pause/model";
import { Spotlight, Decisions, openWant } from "../../pause/shared";
import { inr } from "../../finance/ledger";
import { Summary, Recent } from "../../finance/components";
import { useFinance, useReport } from "../../finance/context";
import { router } from "expo-router";
import { View } from "react-native";

import {
  Wordmark,
  colors,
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
  const { today: day, db } = useFinance();
  const { active, avoided } = cart(db);
  const data = useReport(day.slice(0, 7));
  const { prefs } = usePrefs();
  const today = new Date(day + "T12:00:00");
  return (
    <Page>
      <Row>
        <Wordmark width={150} />
        <Label>
          {today
            .toLocaleDateString("en-IN", { month: "short", year: "numeric" })
            .toUpperCase()}
        </Label>
      </Row>
      {!prefs.discreet && prefs.name && <Copy bold>Hello, {prefs.name}</Copy>}
      <Title>BUY LESS.{"\n"}MEAN IT.</Title>
      {!prefs.discreet && (
        <>
          <Panel backgroundColor={ink}>
            <Row>
              <Label color={paper}>MONTHLY SPENDING</Label>
              <Mark />
            </Row>
            <Summary data={data} />
            <View
              style={{
                borderTopWidth: 1,
                borderColor: colors.divider,
                paddingTop: 14,
                flexDirection: "row",
                gap: 12,
              }}
            >
              {["Estimated avoided · all time", "Products on pause"].map(
                (s, i) => (
                  <View key={s} style={{ flex: 1 }}>
                    <Copy display size={30} color={lime}>
                      {i ? active.length : inr(avoided)}
                    </Copy>
                    <Copy size={13} color={paper}>
                      {s}
                    </Copy>
                  </View>
                ),
              )}
            </View>
          </Panel>
          <Spotlight item={active[0]} />
        </>
      )}
      <Label>QUICK ACTIONS</Label>
      <Action
        title="Pause a want"
        icon="pause-circle"
        onPress={() => openWant()}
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
      <Action
        title="Personal challenges"
        plain
        icon="award"
        onPress={() => router.push("/challenges")}
      />
      {prefs.reminder && (
        <>
          <Label>TODAY’S REMINDER</Label>
          <Copy display size={32}>
            {prompts[today.getDay()]}
          </Copy>
        </>
      )}
      {!prefs.discreet && <Decisions />}
      {!prefs.discreet && <Recent rows={data.rows} />}
    </Page>
  );
}
