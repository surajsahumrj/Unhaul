import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  migrate,
  save,
  remove,
  report,
  options,
  budget,
  paise,
  inr,
  valid,
  localDate,
  shift,
  filter,
  clear,
  classes,
} from "./finance/ledger.ts";
function connect(path = ":memory:") {
  const sql = new DatabaseSync(path);
  const db = {
    execSync: (s) => sql.exec(s),
    getFirstSync: (s, ...a) => sql.prepare(s).get(...a) ?? null,
    getAllSync: (s, ...a) => sql.prepare(s).all(...a),
    runSync: (s, ...a) => sql.prepare(s).run(...a),
    withTransactionSync: (fn) => {
      sql.exec("BEGIN");
      try {
        fn();
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
    close: () => sql.close(),
  };
  migrate(db);
  return db;
}
const month = "2026-12";
const lunch = {
  kind: "expense",
  date: "2026-12-31",
  name: "Lunch",
  amount: "120.45",
  classification: "Essential",
  category: "Food",
  method: "UPI",
  motivation: "Actual need",
  notes: "Campus cafe",
};
const pay = {
  ...lunch,
  kind: "income",
  amount: "25000",
  name: "Internship",
  notes: "",
};
test("migration repeats safely and empty reports have no invented budget", () => {
  const db = connect();
  migrate(db);
  assert.equal(options(db, "categories").length, 10);
  assert.equal(options(db, "motivations").length, 9);
  const r = report(db, month);
  assert.deepEqual(
    [r.rows.length, r.remaining, r.spent, r.income],
    [0, null, 0, 0],
  );
  db.execSync("PRAGMA user_version=2");
  assert.throws(() => migrate(db));
  db.close();
});
test("integer paise, Indian formatting and invalid input", () => {
  assert.equal(paise("0.10") + paise("0.2"), 30);
  assert.equal(inr(123456789), "₹12,34,567.89");
  for (const s of [
    "",
    "0",
    "-1",
    "1e3",
    "1.222",
    "1,000",
    "NaN",
    "1.",
    "10000000000",
  ])
    assert.throws(() => paise(s));
});
test("income add, source/date/amount edit and delete", () => {
  const db = connect();
  save(db, pay);
  const r = report(db, month);
  assert.equal(r.income, 2500000);
  assert.equal(r.rows[0].category, null);
  save(
    db,
    { ...pay, name: "Stipend", amount: "18000", date: "2027-01-01" },
    r.rows[0].id,
  );
  assert.equal(report(db, month).income, 0);
  const jan = report(db, "2027-01");
  assert.equal(jan.income, 1800000);
  assert.equal(jan.rows[0].name, "Stipend");
  remove(db, jan.rows[0].id);
  assert.equal(report(db, "2027-01").rows.length, 0);
  db.close();
});
test("budget and expense changes refresh totals, classification and grouped amounts", () => {
  const db = connect();
  budget(db, month, "200");
  save(db, lunch);
  const first = report(db, month);
  assert.equal(first.remaining, 7955);
  budget(db, month, "100");
  assert.equal(report(db, month).remaining, -2045);
  save(
    db,
    { ...lunch, classification: classes[1], category: "Books", amount: "80" },
    first.rows[0].id,
  );
  save(db, {
    ...lunch,
    classification: classes[2],
    category: "books",
    amount: "20",
  });
  const r = report(db, month);
  assert.deepEqual([...r.types.values()], [0, 8000, 2000]);
  assert.deepEqual([...r.groups], [["Books", 10000]]);
  assert.equal(r.remaining, 0);
  assert.equal(r.triggers.get("Actual need"), 2);
  remove(db, r.rows[0].id);
  assert.equal(report(db, month).remaining, 2000);
  db.close();
});
test("reject invalid records and roll back category creation on failed update", () => {
  const db = connect();
  for (const bad of [
    { date: "2026-02-29" },
    { amount: "0" },
    { method: "" },
    { classification: "Other" },
    { name: " " },
    { motivation: "" },
    { category: "" },
  ])
    assert.throws(() => save(db, { ...lunch, ...bad }));
  assert.throws(() => budget(db, month, "-1"));
  assert.throws(() => save(db, { ...lunch, category: "Sports" }, 55));
  assert.equal(options(db, "categories").includes("Sports"), false);
  assert.equal(report(db, month).rows.length, 0);
  db.close();
});
test("local month boundaries, leap day and indexed dates", () => {
  assert.equal(localDate(new Date(2027, 0, 1, 0, 1)), "2027-01-01");
  assert.equal(shift(month, 1), "2027-01");
  assert.equal(shift("2027-01", -1), month);
  assert.ok(valid("2024-02-29"));
  assert.ok(!valid("2026-04-31"));
  const db = connect();
  save(db, lunch);
  save(db, { ...lunch, date: "2027-01-01", amount: "5" });
  assert.equal(report(db, month).spent, 12045);
  assert.equal(report(db, "2027-01").spent, 500);
  db.close();
});
test("history matches combined filters, inclusive dates and case-insensitive search", () => {
  const db = connect();
  save(db, pay);
  save(db, lunch);
  save(db, {
    ...lunch,
    name: "Bus",
    category: "Transportation",
    date: "2026-12-15",
    notes: "",
  });
  const rows = report(db, month).rows;
  for (const [f, n] of [
    [
      {
        query: "CAFE",
        category: "Food",
        classification: "Essential",
        from: lunch.date,
        to: lunch.date,
      },
      1,
    ],
    [{ query: "intern" }, 1],
    [{ kind: "income" }, 1],
    [{ category: "Food" }, 1],
    [{ classification: "Essential" }, 2],
    [{ to: "2026-12-30" }, 1],
    [{ from: "2026-12-31" }, 2],
    [{ query: "unmatched" }, 0],
  ])
    assert.equal(filter(rows, { ...clear, ...f }).length, n);
  db.close();
});
test("SQLite file survives close, reopen and migration", () => {
  const dir = mkdtempSync(join(tmpdir(), "unhaul-")),
    path = join(dir, "test.db");
  let db = connect(path);
  budget(db, month, "1500");
  save(db, pay);
  save(db, { ...lunch, category: "Canteen" });
  db.close();
  db = connect(path);
  const r = report(db, month);
  assert.deepEqual(
    [r.limit, r.income, r.spent, r.rows[0].category],
    [150000, 2500000, 12045, "Canteen"],
  );
  db.close();
  unlinkSync(path);
  rmdirSync(dir);
});
