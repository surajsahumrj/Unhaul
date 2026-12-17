import { useState } from "react";
import { router } from "expo-router";
import { Page, Panel, Title, Action } from "../../ui";
import { useFinance } from "../../finance/context";
import { metrics } from "../../impact/analytics";
import { Figures, Triggers } from "../../impact/charts";
export default function Impact() {
  const { db } = useFinance();
  const [expanded, toggle] = useState(false);
  const m = metrics(db);
  return (
    <Page>
      <Title>Impact</Title>
      <Figures m={m} compact={!expanded}>
        <Action
          title="UNHAUL receipts"
          icon="file-text"
          onPress={() => router.push("/receipts")}
        />
        <Panel>
        <Action
          title="Monthly reports & triggers"
          tone="link"
          icon="bar-chart-2"
          onPress={() => router.push("/insights")}
        />
        <Action
          title="Real Cost Calculator"
          tone="link"
          icon="percent"
          onPress={() => router.push("/calculator")}
        />
        <Action
          title="Use What You Own"
          tone="link"
          icon="refresh-cw"
          onPress={() => router.push("/reuse")}
        />
        <Action
          title="Purchase reflections"
          tone="link"
          icon="message-circle"
          onPress={() => router.push("/reviews")}
        />
        <Action
          title="Challenges & history"
          tone="link"
          icon="award"
          onPress={() => router.push("/challenges")}
        />
        <Action tone="link" title="Already Own inventory" icon="package" onPress={() => router.push("/inventory")} />
        </Panel>
        <Action plain title={expanded ? "Hide details" : "See decisions, activities & triggers"} icon={expanded ? "chevron-up" : "chevron-down"} onPress={() => toggle(!expanded)} />
      </Figures>
      {expanded && <Triggers m={m} />}
    </Page>
  );
}
