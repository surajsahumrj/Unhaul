import { router } from "expo-router";
import {
  BrandHeader,
  Page,
  Title,
  Label,
  Panel,
  Action,
  ink,
  paper,
} from "../../ui";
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
      <BrandHeader label="SPEND" />
      <Title>TRACK IT.</Title>
      <Month />
      <Panel backgroundColor={ink}>
        <Label color={paper}>MONTHLY SPENDING</Label>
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
        title="Transaction history"
        icon="search"
        onPress={() => router.push("/history")}
      />
      <Recent rows={data.rows} />
      <Breakdown data={data} />
    </Page>
  );
}
