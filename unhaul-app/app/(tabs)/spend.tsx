import { router } from "expo-router";
import { Page, Title, Label, Panel, Action, ink } from "../../ui";
import { colors } from "../../theme";
import { useFinance, useReport } from "../../finance/context";
import { Month, Summary, Breakdown, Recent } from "../../finance/components";
export default function Spend() {
  const { month } = useFinance();
  const data = useReport(month);
  function open(kind: string) {
    router.push({ pathname: "/entry", params: { month, kind } });
  }
  return (
    <Page>
      <Title>Spend</Title>
      <Month />
      <Panel backgroundColor={ink}>
        <Label color={colors.mutedOnDark}>Monthly spending</Label>
        <Summary data={data} />
      </Panel>
      <Action title="Add expense" icon="plus" onPress={() => open("expense")} />
      <Panel>
      <Action
        tone="link"
        title="Add income"
        icon="plus"
        onPress={() => open("income")}
      />
      <Action
        tone="link"
        title={data.limit ? "Update monthly budget" : "Set monthly budget"}
        icon="sliders"
        onPress={() => open("budget")}
      />
      <Action
        tone="link"
        title="Search transaction history"
        icon="search"
        onPress={() => router.push("/history")}
      />
      </Panel>
      <Recent rows={data.rows} />
      <Breakdown data={data} />
    </Page>
  );
}
