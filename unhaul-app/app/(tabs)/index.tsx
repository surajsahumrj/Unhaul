import { cart } from "../../pause/model";
import { Spotlight, openWant } from "../../pause/shared";
import { inr } from "../../finance/ledger";
import { Summary, Recent } from "../../finance/components";
import { useFinance, useReport } from "../../finance/context";
import { router } from "expo-router";
import { View } from "react-native";
import {
  Page,

  Label,
  Copy,
  Panel,
  Row,
  Action,

  Logo,
  ink,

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
      {!prefs.discreet && (
        <>
          <Panel backgroundColor={ink}>
            <Row>
              <Label color={colors.mutedOnDark}>Monthly spending</Label>

            </Row>
            <Summary compact data={data} />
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
                [inr(avoided), "Avoided · all time"],
                [String(active.length), "On pause"],
              ].map(([figure, caption]) => (
                <View key={caption} style={{ flexGrow: 1, flexBasis: 105, maxWidth: "100%" }}>
                  <Copy bold size={22} color={lime}>
                    {figure}
                  </Copy>
                  <Copy size={13} color={colors.mutedOnDark}>
                    {caption}
                  </Copy>
                </View>
              ))}
            </View>
          </Panel>

        </>
      )}
      <Action
        title="Add expense"
        icon="credit-card"
        onPress={() =>
          router.push({
            pathname: "/entry",
            params: { kind: "expense", month: day.slice(0, 7) },
          })
        }
      />
      <Action tone="accent" title="Pause a want" icon="pause-circle" onPress={() => openWant()} />
      {!prefs.discreet && active.length > 0 && <Spotlight item={active[0]} />}
      {prefs.reminder && <Copy size={13} color={colors.muted}>{prompts[today.getDay()]}</Copy>}
      {!prefs.discreet && <Recent rows={data.rows} />}
      {prefs.discreet && (
        <Copy size={13} color={colors.muted}>
          Discreet Home is on. Spending and products are hidden here; turn it
          off in Profile → Privacy & data.
        </Copy>
      )}

    </Page>
  );
}
