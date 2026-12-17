import { Share, Alert } from "react-native";
import { useState } from "react";
import { Page, Logo, Label, Title, Copy, Action, Panel, Row, ink } from "../ui";
import {
  Back,
  Month,
  Choices,
  Summary,
  Breakdown,
} from "../finance/components";

import { shift } from "../finance/ledger";
import { colors } from "../theme";
import { useFinance } from "../finance/context";
import { metrics, monthly, summary } from "../impact/analytics";
import { Figures, Triggers } from "../impact/charts";
export default function Insights() {
  const { db, month } = useFinance(),
    [privacy, choose] = useState("Counts only");
  const { finance, impact } = monthly(db, month);
  const message = summary(
    month,
    impact,
    finance.spent,
    privacy === "Include totals",
  );
  return (
    <Page full>
      <Row><Back /><Logo width={104} /></Row>
      <Title>MONTHLY REPORT.</Title>
      <Month />
      <Panel backgroundColor={ink}>
        <Label color={colors.mutedOnDark}>SPENT THIS MONTH</Label>
        <Summary data={finance} />
      </Panel>
      <Figures m={impact} />
      <Triggers m={impact} />
      <Panel>
        <Label color={ink}>THREE MONTHS / URGES VS PURCHASES</Label>
        {[-2, -1, 0].map((n) => {
          const period = shift(month, n),
            m = n ? metrics(db, period) : impact;
          return (
            <Row key={n}>
              <Copy bold>{period}</Copy>
              <Copy>
                {m.urges} / {m.purchases}
              </Copy>
              <Copy size={13}>{m.top.join(" · ") || "No leading trigger"}</Copy>
            </Row>
          );
        })}
      </Panel>
      <Breakdown data={finance} />
      <Label color={ink}>SHARE A SUMMARY</Label>
      <Choices
        label="INCLUDE IN TEXT"
        items={["Counts only", "Include totals"]}
        value={privacy}
        change={choose}
      />
      <Panel>
        <Copy>{message}</Copy>
      </Panel>
      <Action
        icon="share-2"
        title="Share preview as text"
        onPress={() =>
          Share.share({ message }).catch(() =>
            Alert.alert("Sharing unavailable", "Try again from your phone."),
          )
        }
      />
    </Page>
  );
}
