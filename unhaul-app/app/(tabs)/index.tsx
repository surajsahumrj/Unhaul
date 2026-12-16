import { cart } from "../../pause/model";
import { Spotlight, Decisions, openWant } from "../../pause/shared";
import { inr } from "../../finance/ledger";
import { Summary, Recent } from "../../finance/components";
import { useFinance, useReport } from "../../finance/context";
import { router } from "expo-router";
import { View } from "react-native";
import {
  Page,
  Statement,
  Label,
  Copy,
  Panel,
  Row,
  Action,
  Mark,
  Logo,
  ink,
  paper,
  lime,
} from "../../ui";
import { colors } from "../../theme";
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
        <Logo width={120} />
        <Label>
          {today
            .toLocaleDateString("en-IN", { month: "short", year: "numeric" })
            .toUpperCase()}
        </Label>
      </Row>
      {!prefs.discreet && prefs.name ? (
        <Copy bold size={17}>
          Hello, {prefs.name}.
        </Copy>
      ) : null}
      <Statement>BUY LESS.{"\n"}MEAN IT.</Statement>
      {!prefs.discreet && (
        <>
          <Panel backgroundColor={ink}>
            <Row>
              <Label color={colors.mutedOnDark}>SPENT THIS MONTH</Label>
              <Mark size={34} />
            </Row>
            <Summary data={data} />
            <View
              style={{
                borderTopWidth: 1,
                borderColor: colors.trackOnDark,
                paddingTop: 14,
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 16,
              }}
            >
              {[
                [inr(avoided), "Estimated spending avoided · all time"],
                [String(active.length), "Products on pause"],
              ].map(([figure, caption]) => (
                <View key={caption} style={{ flexGrow: 1, flexBasis: 130 }}>
                  <Copy display size={28} color={lime}>
                    {figure}
                  </Copy>
                  <Copy size={13} color={colors.mutedOnDark}>
                    {caption}
                  </Copy>
                </View>
              ))}
            </View>
          </Panel>
          <Spotlight item={active[0]} />
        </>
      )}
      <Label color={ink}>QUICK ACTIONS</Label>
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
        <Panel backgroundColor={lime}>
          <Label color={ink}>TODAY’S REMINDER</Label>
          <Statement>{prompts[today.getDay()]}</Statement>
        </Panel>
      )}
      {!prefs.discreet && <Decisions />}
      {!prefs.discreet && <Recent rows={data.rows} />}
      {prefs.discreet && (
        <Copy size={13} color={colors.muted}>
          Discreet Home is on. Spending and products are hidden here; turn it
          off in Profile → Privacy & data.
        </Copy>
      )}
      <View style={{ height: 4, backgroundColor: paper }} />
    </Page>
  );
}
