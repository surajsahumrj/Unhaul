import {
  type DB,
  check,
  localDate,
  valid,
  paise,
  options,
  categories,
} from "../finance/ledger.ts";
import { dayMs } from "../pause/model.ts";
const week = (verb: string) =>
  Array.from({ length: 7 }, (_, i) => "Day " + (i + 1) + " · " + verb);
export const catalogue = [
  {
    title: "7-Day Rewear",
    description:
      "Give a piece you already own another outing on seven different days.",
    steps: week("What did you wear again?"),
  },
  {
    title: "Use It Up",
    description: "Finish a product you already own before replacing it.",
    steps: [
      "Choose something partly used",
      "Make it easy to reach",
      "Finish it and reconsider replacing it",
    ],
  },
  {
    title: "Repair Before Replace",
    description: "Give a worn item another chance.",
    steps: [
      "Identify what needs attention",
      "Find a repair option",
      "Record what you repaired or learned",
    ],
  },
  {
    title: "No-Hype Week",
    description:
      "Take seven days to notice shopping pressure. Needs and urgent purchases come first.",
    steps: week("Pause before following a trend. What did you notice?"),
  },
  {
    title: "Declutter Responsibly",
    description: "Find a useful next home for something you rarely use.",
    steps: [
      "Choose one unused item",
      "Decide whether to donate, exchange or resell",
      "Hand it on or arrange responsible recycling",
    ],
  },
  {
    title: "My UNHAUL",
    description: "Turn a personal consumption goal into one practical change.",
    steps: [
      "Choose a habit to rethink",
      "Try one alternative",
      "Reflect on what changed",
    ],
  },
];
export type Run = {
  id: number;
  title: string;
  started: number;
  finished: number | null;
  ended: number | null;
};
export type Step = {
  challenge: number;
  day: string;
  note: string;
  step: number;
};
export function join(db: DB, title: string, now = Date.now()) {
  check(
    catalogue.some((c) => c.title === title),
    "Choose a challenge.",
  );
  check(
    db.runSync(
      "INSERT OR IGNORE INTO challenges(title,started) VALUES(?,?)",
      title,
      now,
    ).changes,
    "Already active.",
  );
}
export function progress(
  db: DB,
  id: number,
  step: number,
  note: string,
  now = Date.now(),
) {
  const day = localDate(new Date(now));
  let completed = false;
  db.withTransactionSync(() => {
    const run = db.getFirstSync<Run>(
      "SELECT * FROM challenges WHERE id=? AND ended IS NULL",
      id,
    );
    const spec = catalogue.find((c) => c.title === run?.title);
    check(
      run && spec && now >= run.started,
      "Check the current challenge and date.",
    );
    const last = db.getFirstSync<Step>(
      "SELECT * FROM checkins WHERE challenge=? ORDER BY step DESC LIMIT 1",
      id,
    );
    check(
      step === (last?.step ?? 0) + 1 && step <= spec.steps.length,
      "This milestone has already changed.",
    );
    check(
      spec.steps.length !== 7 || !last || last.day < day,
      "Your next check-in opens tomorrow.",
    );
    check(
      note.trim().length <= 500,
      "Keep the reflection within 500 characters.",
    );
    db.runSync(
      "INSERT INTO checkins(challenge,step,day,note,created) VALUES(?,?,?,?,?)",
      id,
      step,
      day,
      note.trim(),
      now,
    );
    completed = step === spec.steps.length;
    if (completed)
      db.runSync(
        "UPDATE challenges SET finished=?,ended=? WHERE id=?",
        now,
        now,
        id,
      );
  });
  return completed;
}
export function pauseHistory(db: DB, now = Date.now()) {
  return db
    .getAllSync<{ want: number; round: number; start: number; until: number }>(
      `SELECT id want,round,start,CASE WHEN status='Active' THEN ? ELSE updated END until FROM wants WHERE status IN ('Active','Exempt') AND start IS NOT NULL UNION ALL SELECT want,round,start,at FROM decisions WHERE start IS NOT NULL ORDER BY start DESC`,
      now,
    )
    .filter((r) => r.until >= r.start + 21 * dayMs);
}
export const conditions = ["New", "Good", "Worn", "Needs repair"];
export type ItemForm = {
  name: string;
  category: string;
  condition: string;
  purchased: string;
  cost: string;
  photo: string;
};
export type Item = Omit<ItemForm, "cost" | "purchased"> & {
  id: number;
  cost: number | null;
  purchased: string | null;
};
export function inventory(db: DB, q = "", category = "", condition = "") {
  return db
    .getAllSync<Omit<Item, "photo"> & { times: number; last: string | null }>(
      `SELECT p.id,p.name,p.category,p.condition,p.cost,p.purchased,COUNT(u.id) times,MAX(u.day) last FROM possessions p LEFT JOIN uses u ON p.id=u.item WHERE (?='' OR p.category=?) AND (?='' OR p.condition=?) GROUP BY p.id ORDER BY p.id DESC`,
      category,
      category,
      condition,
      condition,
    )
    .filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()));
}
export function storeItem(db: DB, d: ItemForm, id?: number) {
  const name = d.name.trim(),
    date = d.purchased.trim();
  check(name && name.length <= 80, "Name your item.");
  check(
    options(db, "categories").includes(d.category) &&
      conditions.includes(d.condition),
    "Choose a category and condition.",
  );
  check(
    !date || (valid(date) && date <= localDate()),
    "Enter a valid purchase date up to today.",
  );
  check(d.photo.length <= 1200000, "Choose a smaller photo.");
  const args = [
    name,
    d.category,
    d.condition,
    date || null,
    d.cost.trim() ? paise(d.cost) : null,
    d.photo,
    Date.now(),
  ];
  if (id) {
    check(
      !date ||
        !db.getFirstSync("SELECT 1 FROM uses WHERE item=? AND day<?", id, date),
      "Purchase date must precede usage.",
    );
    check(
      db.runSync(
        "UPDATE possessions SET name=?,category=?,condition=?,purchased=?,cost=?,photo=?,updated=? WHERE id=?",
        ...args,
        id,
      ).changes,
      "Item unavailable.",
    );
  } else
    db.runSync(
      "INSERT INTO possessions(name,category,condition,purchased,cost,photo,created) VALUES(?,?,?,?,?,?,?)",
      ...args,
    );
}
export function logUse(db: DB, id: number, day = localDate()) {
  const item = db.getFirstSync<{ purchased: string | null }>(
    "SELECT purchased FROM possessions WHERE id=?",
    id,
  );
  check(
    item &&
      valid(day) &&
      day <= localDate() &&
      (!item.purchased || day >= item.purchased),
    "Choose a usage date between purchase and today.",
  );
  db.runSync(
    "INSERT INTO uses(item,day,created) VALUES(?,?,?)",
    id,
    day,
    Date.now(),
  );
}
export function alternative(db: DB, want: number, item: number | null) {
  check(
    db.runSync(
      "UPDATE wants SET alternative=? WHERE id=? AND status='Active'",
      item,
      want,
    ).changes,
    "Choose an active pause.",
  );
}
export const tables = [
  "categories",
  "motivations",
  "budgets",
  "entries",
  "wants",
  "photos",
  "reflections",
  "decisions",
  "receipts",
  "possessions",
  "actions",
  "reviews",
  "uses",
  "challenges",
  "checkins",
  "reminders",
];
export function reset(db: DB) {
  db.withTransactionSync(() => {
    for (const table of [
      "wants",
      "entries",
      "budgets",
      "actions",
      "receipts",
      "possessions",
      "challenges",
      "reminders",
    ])
      db.execSync("DELETE FROM " + table);
    db.runSync(
      "DELETE FROM categories WHERE name NOT IN (" +
        categories.map(() => "?").join(",") +
        ")",
      ...categories,
    );
  });
}
export function* exportData(db: DB, preferences: unknown) {
  yield '{"schema":5,"preferences":' + JSON.stringify(preferences);
  for (const table of tables) {
    yield ',"' + table + '":[';
    let cursor = 0;
    while (true) {
      const row = db.getFirstSync<{ cursor: number } & Record<string, unknown>>(
        "SELECT rowid AS cursor,* FROM " +
          table +
          " WHERE rowid>? ORDER BY rowid LIMIT 1",
        cursor,
      );
      if (!row) break;
      const { cursor: key, ...data } = row;
      yield (cursor ? "," : "") + JSON.stringify(data);
      cursor = key;
    }
    yield "]";
  }
  yield "}";
}
