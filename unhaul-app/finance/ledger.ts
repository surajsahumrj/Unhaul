import { personalSchema } from "../personal/schema.ts";
import { impactSchema } from "../impact/schema.ts";
import { schema } from "../pause/schema.ts";
import { migrateSyncSchema } from "../personal/sync-schema.ts";
export const classes = ["Essential", "Intentional want", "Impulse purchase"];
export const methods = [
  "UPI",
  "Cash",
  "Debit card",
  "Credit card",
  "Bank transfer",
  "Wallet",
  "Other",
];
export const categories = [
  "Food",
  "Transportation",
  "Education",
  "Healthcare",
  "Clothing",
  "Entertainment",
  "Electronics",
  "Subscriptions",
  "Shopping",
  "Other",
];
const motivations = [
  "Actual need",
  "Discounts and sales",
  "Influencer recommendation",
  "Social media trends",
  "FOMO",
  "Peer pressure",
  "Boredom",
  "Emotional shopping",
  "Other reasons",
];
type Bind = string | number | null;
export interface DB {
  execSync(sql: string): void;
  runSync(sql: string, ...args: Bind[]): { changes: number };
  getFirstSync<T>(sql: string, ...args: Bind[]): T | null;
  getAllSync<T>(sql: string, ...args: Bind[]): T[];
  withTransactionSync(work: () => void): void;
}
export class InputError extends Error {}
export function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new InputError(message);
}
export function paise(raw: string) {
  const match = /^(\d{1,10})(?:\.(\d{1,2}))?$/.exec(raw.trim());
  const n = match
    ? Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"))
    : 0;
  check(
    n > 0,
    "Enter a positive amount with up to 10 digits and two decimal places. Leave out commas and ₹.",
  );
  return n;
}
export function decimal(n: number) {
  return Math.floor(n / 100) + "." + String(n % 100).padStart(2, "0");
}
export function inr(n: number) {
  const [whole, fraction] = decimal(Math.abs(n)).split(".");
  return (
    (n < 0 ? "−" : "") +
    "₹" +
    Number(whole).toLocaleString("en-IN") +
    (fraction === "00" ? "" : "." + fraction)
  );
}
const two = (n: number) => String(n).padStart(2, "0");
export function localDate(d = new Date()) {
  return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
}
export function valid(s: string) {
  return (
    /^[1-9]\d{3}-\d\d-\d\d$/.test(s) &&
    new Date(s + "T12:00:00Z").toJSON()?.slice(0, 10) === s
  );
}
export function shift(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const next = localDate(new Date(y, m - 1 + delta, 1)).slice(0, 7);
  return valid(next + "-01") ? next : month;
}
export function migrate(db: DB, targetVersion = 5) {
  if (!Number.isInteger(targetVersion) || targetVersion < 1 || targetVersion > 5)
    throw Error("Unsupported target schema");
  db.execSync("PRAGMA foreign_keys=ON");
  const v = db.getFirstSync<{ user_version: number }>(
    "PRAGMA user_version",
  )!.user_version;
  if (v > 5) throw Error("Newer schema");
  if (v === 0)
    db.withTransactionSync(() => {
      db.execSync(`
CREATE TABLE categories(name TEXT PRIMARY KEY COLLATE NOCASE NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE motivations(name TEXT PRIMARY KEY NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE budgets(month TEXT PRIMARY KEY NOT NULL CHECK(length(month)=7), amount INTEGER NOT NULL CHECK(typeof(amount)='integer' AND amount BETWEEN 1 AND 999999999999), created TEXT DEFAULT CURRENT_TIMESTAMP, updated TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE entries(
 id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL CHECK(kind IN ('income','expense')),
 name TEXT NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 80),
 amount INTEGER NOT NULL CHECK(typeof(amount)='integer' AND amount BETWEEN 1 AND 999999999999),
 date TEXT NOT NULL CHECK(length(date)=10),
 category TEXT COLLATE NOCASE REFERENCES categories(name), motivation TEXT REFERENCES motivations(name),
 classification TEXT, method TEXT, notes TEXT NOT NULL DEFAULT '',
 created TEXT DEFAULT CURRENT_TIMESTAMP, updated TEXT DEFAULT CURRENT_TIMESTAMP,
 CHECK((kind='income' AND category IS NULL AND motivation IS NULL AND classification IS NULL AND method IS NULL)
 OR (kind='expense' AND category IS NOT NULL AND motivation IS NOT NULL AND method IS NOT NULL AND classification IS NOT NULL AND classification IN ('Essential','Intentional want','Impulse purchase')))
);
CREATE INDEX entries_date ON entries(date DESC,id DESC);
PRAGMA user_version=1;`);
      for (const c of categories)
        db.runSync("INSERT INTO categories(name) VALUES(?)", c);
      for (const m of motivations)
        db.runSync("INSERT INTO motivations(name) VALUES(?)", m);
    });
  if (v < 2 && targetVersion >= 2)
    db.withTransactionSync(() => db.execSync(schema));
  if (v < 3 && targetVersion >= 3)
    db.withTransactionSync(() => db.execSync(impactSchema));
  if (v < 4 && targetVersion >= 4)
    db.withTransactionSync(() => db.execSync(personalSchema));
  if (v < 5 && targetVersion >= 5) migrateSyncSchema(db);
}
export type Draft = {
  kind: "income" | "expense";
  name: string;
  amount: string;
  date: string;
  category: string;
  classification: string;
  method: string;
  motivation: string;
  notes: string;
};
export type Entry = Omit<
  Draft,
  "amount" | "category" | "classification" | "method" | "motivation"
> & {
  id: number;
  amount: number;
  category: string | null;
  classification: string | null;
  method: string | null;
  motivation: string | null;
};
export function options(db: DB, table: "categories" | "motivations") {
  return db
    .getAllSync<{ name: string }>(
      "SELECT name FROM " + table + " ORDER BY rowid",
    )
    .map((r) => r.name);
}
export function budget(db: DB, month: string, raw: string) {
  check(valid(month + "-01"), "Choose a valid month.");
  db.runSync(
    "INSERT INTO budgets(month,amount) VALUES(?,?) ON CONFLICT(month) DO UPDATE SET amount=excluded.amount,updated=CURRENT_TIMESTAMP",
    month,
    paise(raw),
  );
}
export function save(db: DB, d: Draft, id?: number) {
  const amount = paise(d.amount),
    name = d.name.trim(),
    expense = d.kind === "expense";
  check(
    name && name.length <= 80,
    expense ? "Enter an expense name." : "Enter an income source.",
  );
  check(valid(d.date), "Use a real date in YYYY-MM-DD format.");
  check(d.notes.length <= 500, "Limit notes to 500 characters.");
  let category = d.category.trim();
  if (expense) {
    check(category && category.length <= 32, "Choose or enter a category.");
    check(classes.includes(d.classification), "Choose a classification.");
    check(methods.includes(d.method), "Choose a payment method.");
    check(motivations.includes(d.motivation), "Choose a motivation.");
  }
  db.withTransactionSync(() => {
    if (expense) {
      category =
        options(db, "categories").find(
          (c) => c.toLowerCase() === category.toLowerCase(),
        ) ?? category;
      db.runSync("INSERT OR IGNORE INTO categories(name) VALUES(?)", category);
    }
    const args = [
      name,
      amount,
      d.date,
      expense ? category : null,
      expense ? d.classification : null,
      expense ? d.method : null,
      expense ? d.motivation : null,
      d.notes.trim(),
    ];
    if (id === undefined)
      db.runSync(
        "INSERT INTO entries(name,amount,date,category,classification,method,motivation,notes,kind) VALUES(?,?,?,?,?,?,?,?,?)",
        ...args,
        d.kind,
      );
    else
      check(
        db.runSync(
          "UPDATE entries SET name=?,amount=?,date=?,category=?,classification=?,method=?,motivation=?,notes=?,updated=CURRENT_TIMESTAMP WHERE id=? AND kind=?",
          ...args,
          id,
          d.kind,
        ).changes,
        "Entry no longer available.",
      );
    report(db, d.date.slice(0, 7));
  });
}
export function remove(db: DB, id: number) {
  check(
    db.runSync("DELETE FROM entries WHERE id=?", id).changes,
    "Entry no longer available.",
  );
}
export function report(db: DB, month: string) {
  const rows = db.getAllSync<Entry>(
    "SELECT * FROM entries WHERE date BETWEEN ? AND ? ORDER BY date DESC,id DESC",
    month + "-01",
    month + "-31",
  );
  const limit =
    db.getFirstSync<{ amount: number }>(
      "SELECT amount FROM budgets WHERE month=?",
      month,
    )?.amount ?? 0;
  let spent = 0,
    income = 0;
  const types = new Map(classes.map((c) => [c, 0])),
    groups = new Map<string, number>(),
    triggers = new Map<string, number>();
  for (const r of rows) {
    if (r.kind === "income") {
      income += r.amount;
      continue;
    }
    spent += r.amount;
    for (const [map, key] of [
      [types, r.classification!],
      [groups, r.category!],
    ] as const)
      map.set(key, (map.get(key) ?? 0) + r.amount);
    triggers.set(r.motivation!, (triggers.get(r.motivation!) ?? 0) + 1);
  }
  check(
    Number.isSafeInteger(spent) && Number.isSafeInteger(income),
    "Monthly total exceeds the supported range.",
  );
  return {
    rows,
    limit,
    income,
    spent,
    remaining: limit ? limit - spent : null,
    types,
    groups,
    triggers,
  };
}
export type Filters = {
  query: string;
  from: string;
  to: string;
  category: string;
  classification: string;
  kind: string;
};
export const clear = {
  query: "",
  from: "",
  to: "",
  category: "",
  classification: "",
  kind: "",
};
export function filter(rows: Entry[], f: Filters) {
  return rows.filter(
    (r) =>
      (!f.from || r.date >= f.from) &&
      (!f.to || r.date <= f.to) &&
      (!f.kind || r.kind === f.kind) &&
      (!f.category || r.category === f.category) &&
      (!f.classification || r.classification === f.classification) &&
      [r.name, r.notes, r.method, r.motivation, r.category, r.classification]
        .join(" ")
        .toLowerCase()
        .includes(f.query.trim().toLowerCase()),
  );
}
