import {
  type DB,
  localDate,
  type Entry,
  report,
  inr,
} from "../finance/ledger.ts";
import { type Want, type Decision, dayMs } from "../pause/model.ts";
import { kinds } from "./records.ts";
export function metrics(db: DB, month = "", now = Date.now()) {
  const inPeriod = (at: number) => localDate(new Date(at)).startsWith(month);
  const wants = db.getAllSync<Want>("SELECT * FROM wants");
  const byId = new Map(wants.map((w) => [w.id, w]));
  const linked = new Set(wants.map((w) => w.expense));
  const decisions = db.getAllSync<Decision>("SELECT * FROM decisions");
  const entries = db.getAllSync<
    Pick<Entry, "id" | "motivation" | "classification" | "amount">
  >(
    "SELECT id,motivation,classification,amount FROM entries WHERE kind='expense' AND date LIKE ?",
    month + "%",
  );
  const triggers = new Map<string, { urges: number; purchases: number }>();
  function count(name: string, key: "urges" | "purchases") {
    const row = triggers.get(name) ?? { urges: 0, purchases: 0 };
    row[key]++;
    triggers.set(name, row);
  }
  for (const w of wants) if (inPeriod(w.created)) count(w.motivation, "urges");
  for (const e of entries) {
    if (!linked.has(e.id)) count(e.motivation!, "urges");
    count(e.motivation!, "purchases");
  }
  const distribution = [...triggers]
    .map(([name, t]) => ({ name, ...t }))
    .sort((a, b) => b.urges - a.urges || b.purchases - a.purchases);
  const urges = distribution.reduce((n, t) => n + t.urges, 0);
  const top = distribution
    .filter((t) => t.urges > 0 && t.urges === distribution[0].urges)
    .map((t) => t.name);
  let started = 0,
    completed = 0,
    abandoned = 0,
    avoided = 0,
    extended = 0,
    reused = 0,
    buy = 0;
  const delayed = new Set<number>(),
    pairs: { before: number; after: number }[] = [];
  function round(id: number, start: number | null, n: number, until: number) {
    if (start === null) return;
    if (inPeriod(start)) {
      started++;
      if (n === 1) delayed.add(id);
    }
    const end = start + 21 * dayMs;
    if (end <= until && inPeriod(end)) completed++;
  }
  for (const w of wants)
    if (w.status === "Active" || w.status === "Exempt")
      round(w.id, w.start, w.round, w.status === "Active" ? now : w.updated);
  for (const d of decisions) {
    const w = byId.get(d.want)!;
    round(w.id, d.start, d.round, d.at);
    if (!inPeriod(d.at)) continue;
    if (d.choice === "EXTEND PAUSE") {
      extended++;
      continue;
    }
    if (d.choice === "BUY INTENTIONALLY") buy++;
    else {
      abandoned++;
      avoided += w.price;
      if (d.choice === "REUSE INSTEAD") reused++;
    }
    if (w.urge !== null && d.urge !== null && d.start !== null)
      pairs.push({ before: w.urge, after: d.urge });
  }
  const actions = db.getAllSync<{ kind: string; n: number }>(
    "SELECT kind,count(*) n FROM actions WHERE date LIKE ? GROUP BY kind",
    month + "%",
  );
  const activities = kinds.map((kind) => ({
    kind,
    n: actions.find((a) => a.kind === kind)?.n ?? 0,
  }));
  const average = (key: "before" | "after") =>
    pairs.length
      ? (pairs.reduce((n, p) => n + p[key], 0) / pairs.length).toFixed(1)
      : null;
  return {
    started,
    completed,
    delayed: delayed.size,
    abandoned,
    avoided,
    extended,
    reused,
    buy,
    activities,
    actionCount: actions.reduce((n, a) => n + a.n, 0),
    pairs: pairs.length,
    before: average("before"),
    after: average("after"),
    distribution,
    urges,
    top,
    purchases: entries.length,
    intentional: entries.filter(
      (e) => e.classification === "Intentional want" || linked.has(e.id),
    ).length,
  };
}
export type Metrics = ReturnType<typeof metrics>;
export function summary(
  month: string,
  m: Metrics,
  spent: number,
  money = false,
) {
  return [
    "UNHAUL. / " + month,
    m.purchases + " purchases",
    m.urges + " recorded motivations",
    m.started + " pause rounds started · " + m.completed + " completed",
    m.abandoned + " purchases reconsidered and skipped",
    m.actionCount + " use-what-you-own activities",
    ...(money
      ? [
          "Expenses " + inr(spent),
          "Estimated spending avoided " + inr(m.avoided),
        ]
      : []),
    "PAUSE. QUESTION. CHOOSE.",
  ].join("\n");
}
export function monthly(db: DB, month: string) {
  return { impact: metrics(db, month), finance: report(db, month) };
}
