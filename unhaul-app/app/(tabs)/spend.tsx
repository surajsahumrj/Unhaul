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
      <Label>UNHAUL / TRACK</Label>
      <Title>TRACK IT.</Title>
      <Month />
      <Panel backgroundColor={ink}>
        <Label color={colors.mutedOnDark}>SPENT THIS MONTH</Label>
        <Summary data={data} />
      </Panel>
      <Action title="Add expense" icon="plus" onPress={() => open("expense")} />
      <Action
        plain
        title="Add income"
        icon="plus"
        onPress={() => open("income")}
      />
      <Action
        plain
        title={data.limit ? "Update monthly budget" : "Set monthly budget"}
        icon="sliders"
        onPress={() => open("budget")}
      />
      <Action
        plain
        title="Search transaction history"
        icon="search"
        onPress={() => router.push("/history")}
      />
      <Recent rows={data.rows} />
      <Breakdown data={data} />
    </Page>
  );
}
