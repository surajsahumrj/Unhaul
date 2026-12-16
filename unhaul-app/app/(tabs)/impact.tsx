import { router } from "expo-router";
import { Page, Label, Title, Action, ink } from "../../ui";
import { useFinance } from "../../finance/context";
import { metrics } from "../../impact/analytics";
import { Figures, Triggers } from "../../impact/charts";
export default function Impact() {
  const { db } = useFinance();
  const m = metrics(db);
  return (
    <Page>
      <Label>UNHAUL / RETHINK</Label>
      <Title>RETHINK IT.</Title>
      <Label color={ink}>YOUR IMPACT / ALL TIME</Label>
      <Figures m={m}>
        <Action
          title="UNHAUL receipts"
          icon="file-text"
          onPress={() => router.push("/receipts")}
        />
        <Action
          title="Monthly reports & triggers"
          plain
          icon="bar-chart-2"
          onPress={() => router.push("/insights")}
        />
        <Action
          title="Real Cost Calculator"
          plain
          icon="percent"
          onPress={() => router.push("/calculator")}
        />
        <Action
          title="Use What You Own"
          plain
          icon="refresh-cw"
          onPress={() => router.push("/reuse")}
        />
        <Action
          title="Purchase reflections"
          plain
          icon="message-circle"
          onPress={() => router.push("/reviews")}
        />
        <Action
          title="Challenges & history"
          plain
          icon="award"
          onPress={() => router.push("/challenges")}
        />
      </Figures>
      <Triggers m={m} />
    </Page>
  );
}
