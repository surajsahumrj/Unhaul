import { useState } from "react";
import { Alert } from "react-native";
import { Page, Title, Panel, Copy, Label, Action, Empty, ink, lime } from "../ui";
import { Back, Choices } from "../finance/components";
import { useFinance } from "../finance/context";
import { inr } from "../finance/ledger";
import { answers } from "../pause/model";
import { stamp, useWrite } from "../pause/shared";
import { due, feedback, prompts, review } from "../impact/records";
type Slot = {
  entry: number;
  name: string;
  date: string;
  amount: number;
  days: number;
  answers: string | null;
  created: number | null;
};
function Card({ r }: { r: Slot }) {
  const { db, today } = useFinance(),
    write = useWrite();
  const [open, show] = useState(false),
    [values, set] = useState(["", "", "", ""]);
  const saved: string[] | null = r.answers ? JSON.parse(r.answers) : null;
  const date = due(r.date, r.days);
  return (
    <Panel>
      <Label color={ink}>
        {r.days}-DAY CHECK / PURCHASED {r.date}
      </Label>
      <Copy bold>
        {r.name} · {inr(r.amount)}
      </Copy>
      {saved ? (
        <>
          <Label>REVIEWED {stamp(r.created!)}</Label>
          {prompts.map((q, i) => (
            <Copy key={q}>
              {q} · {saved[i]}
            </Copy>
          ))}
          <Panel backgroundColor={lime}>
            <Copy>{feedback(saved)}</Copy>
          </Panel>
          <Action
            plain
            title="Delete review"
            icon="trash-2"
            tone="danger"
            onPress={() =>
              Alert.alert(
                "Delete this review?",
                "Your expense stays in Spend.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: () =>
                      write(() =>
                        db.runSync(
                          "DELETE FROM reviews WHERE entry=? AND days=?",
                          r.entry,
                          r.days,
                        ),
                      ),
                  },
                ],
              )
            }
          />
        </>
      ) : date > today ? (
        <Copy>Available {date}</Copy>
      ) : (
        <>
          <Action
            title={open ? "Close" : "Reflect on this purchase"}
            onPress={() => show(!open)}
          />
          {open && (
            <>
              {prompts.map((q, i) => (
                <Choices
                  key={q}
                  label={q}
                  items={answers}
                  value={values[i]}
                  change={(v) => set(values.map((x, j) => (i === j ? v : x)))}
                />
              ))}
              <Action
                title="Save reflection"
                icon="check"
                onPress={() => {
                  if (write(() => review(db, r.entry, r.days, values, today)))
                    Alert.alert("Saved to History", feedback(values));
                }}
              />
            </>
          )}
        </>
      )}
    </Panel>
  );
}
export default function Reviews() {
  const { db, today } = useFinance();
  const [tab, choose] = useState("Available"),
    [limit, more] = useState(15);
  const all = db.getAllSync<Slot>(
    `SELECT e.id entry,e.name,e.amount,e.date,s.days,r.answers,r.created FROM entries e CROSS JOIN (SELECT 7 days UNION ALL SELECT 30) s LEFT JOIN reviews r ON r.entry=e.id AND r.days=s.days WHERE e.kind='expense' ORDER BY r.created DESC,e.date DESC,s.days`,
  );
  const list = all.filter((r) =>
    r.answers
      ? tab === "History"
      : due(r.date, r.days) <= today
        ? tab === "Available"
        : tab === "Upcoming",
  );
  return (
    <Page full>
      <Back />
      <Title>WORTH IT?</Title>
      <Copy>
        Check in after 7 and 30 days. Both reflections are optional and
        private to you.
      </Copy>
      <Choices
        label="PURCHASE REVIEWS"
        items={["Available", "Upcoming", "History"]}
        value={tab}
        change={(v) => {
          choose(v);
          more(15);
        }}
      />
      {!list.length && (
        <Empty
          title="No reviews here yet"
          detail="Look in Upcoming for dates or record a purchase in Spend."
        />
      )}
      {list.slice(0, limit).map((r) => (
        <Card key={r.entry + "-" + r.days} r={r} />
      ))}
      {list.length > limit && (
        <Action title="Show more" onPress={() => more(limit + 15)} />
      )}
    </Page>
  );
}
