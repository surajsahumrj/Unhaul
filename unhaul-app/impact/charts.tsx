import { View } from "react-native";
import {
  colors,
  Panel,
  Label,
  Copy,
  Row,
  ink,
  paper,
  lime,
  Empty,
} from "../ui";
import { inr } from "../finance/ledger";
import { Metrics } from "./analytics";
export function Figures({
  m,
  children,
}: {
  m: Metrics;
  children?: React.ReactNode;
}) {
  return (
    <>
      <Panel backgroundColor={ink}>
        <Label color={lime}>ESTIMATED SPENDING AVOIDED</Label>
        <Copy display size={39} color={paper}>
          {inr(m.avoided)}
        </Copy>
        <Copy color={paper}>
          Based on {m.abandoned} unpurchased items, including {m.reused} reuse
          decisions. No money is deposited.
        </Copy>
      </Panel>
      {children}
      <Panel>
        <Label>PAUSE / DECISIONS</Label>
        {[
          ["Purchases abandoned", m.abandoned],
          ["Purchases delayed", m.delayed],
          ["Challenge rounds started", m.started],
          ["Full waits completed", m.completed],
          ["Extensions", m.extended],
          ["Decisions to buy", m.buy],
          ["Intentional purchases logged", m.intentional],
        ].map(([title, n]) => (
          <Row key={title}>
            <Copy>{title}</Copy>
            <Copy bold>{n}</Copy>
          </Row>
        ))}
        <Copy size={13}>
          Each product entering a wait counts once as delayed. Extensions start
          new rounds. A decision to buy only becomes an expense once recorded.
        </Copy>
      </Panel>
      <Panel backgroundColor={lime}>
        <Label>AVERAGE URGE / OUT OF 5</Label>
        {m.pairs ? (
          <>
            <Copy display size={34}>
              {m.before} → {m.after}
            </Copy>
            <Copy>Initial to final · {m.pairs} paired ratings</Copy>
          </>
        ) : (
          <Copy>
            Compare your initial and final ratings once you’ve recorded both for
            a pause.
          </Copy>
        )}
      </Panel>
      <Panel>
        <Label>USE WHAT YOU OWN / {m.actionCount} ACTIVITIES</Label>
        {m.activities.map((a) => (
          <Row key={a.kind}>
            <Copy>{a.kind}</Copy>
            <Copy bold>{a.n}</Copy>
          </Row>
        ))}
      </Panel>
    </>
  );
}
function Bar({ n, max, color }: { n: number; max: number; color: string }) {
  return (
    <View style={{ height: 9, backgroundColor: colors.track }}>
      <View
        style={{
          height: 9,
          backgroundColor: color,
          width: `${(100 * n) / Math.max(max, 1)}%`,
        }}
      />
    </View>
  );
}
export function Triggers({ m }: { m: Metrics }) {
  if (!m.distribution.length)
    return (
      <Empty
        title="No triggers recorded"
        detail="Log an expense or pause a want to explore this period."
      />
    );
  const max = Math.max(m.purchases, m.urges);
  return (
    <>
      <Panel backgroundColor={ink}>
        <Label color={lime}>TRIGGERS / FREQUENCY</Label>
        <Copy color={lime} bold>
          {m.urges} recorded urges
        </Copy>
        <Copy color={paper} bold>
          {m.purchases} actual purchases
        </Copy>
        {m.distribution.map((t) => (
          <View key={t.name} style={{ gap: 6, paddingVertical: 6 }}>
            <Row>
              <Copy color={paper}>{t.name}</Copy>
              <Copy color={lime} bold>
                {t.urges} / {t.purchases}
              </Copy>
            </Row>
            <Bar color={lime} n={t.urges} max={max} />
            <Bar color={paper} n={t.purchases} max={max} />
          </View>
        ))}
        <Copy color={paper} size={13}>
          Urges first, purchases second. Paused items and standalone expenses
          each count once as a motivation. Linked payments appear only in the
          purchase series on the payment date.
        </Copy>
      </Panel>
      {!!m.top.length && (
        <Panel>
          <Label>MOST FREQUENT / {m.top.join(" · ")}</Label>
          <Copy>
            {m.top.includes("Discounts and sales")
              ? "Would you put it on your list at full price? Try checking the price per use."
              : m.top.includes("FOMO")
                ? "Try closing the shopping app and writing down what you would use the item for."
                : m.top.includes("Actual need")
                  ? "Which purchases do you expect to repeat? Leave room for those in your next budget."
                  : "Think of your most recent choice. What helped you decide whether it fit your plans?"}
          </Copy>
        </Panel>
      )}
    </>
  );
}
