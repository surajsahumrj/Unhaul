import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connect } from "./sqlite-test.mjs";
import { budget, report, remove, save, migrate } from "./finance/ledger.ts";
import {
  clock,
  cart,
  product,
  photo,
  get,
  erase,
  decide,
  record,
  questions,
  milestones,
  reflect,
  dayMs,
} from "./pause/model.ts";
const start = Date.UTC(2026, 11, 24, 12),
  finish = start + 21 * dayMs;
const d = {
  name: "Trainers",
  price: "2499.50",
  category: "Clothing",
  motivation: "FOMO",
  reason: "Running",
  link: "https://example.com/run",
  urgency: "Can wait",
  urge: 4,
};
const add = (db, v = d, at = start) =>
  get(db, product(db, v, undefined, "", [], at));
const replies = ["Yes", "Unsure", "No", "Yes", "Unsure"];
const payment = { date: "2025-01-02", amount: "2499.50", method: "UPI" };
test("v1 to v2 preserves expense and budget, reopen retains photo, answers and clock", () => {
  const dir = mkdtempSync(join(tmpdir(), "pause-")),
    file = join(dir, "test.db");
  let db = connect(file, true);
  assert.equal(db.getFirstSync("PRAGMA user_version").user_version, 1);
  budget(db, "2025-01", "3000");
  save(db, {
    ...payment,
    ...d,
    kind: "expense",
    classification: "Essential",
    notes: "",
  });
  db.close();
  db = connect(file);
  migrate(db);
  assert.equal(db.getFirstSync("PRAGMA user_version").user_version, 2);
  assert.equal(report(db, "2025-01").remaining, 50050);
  const id = product(db, d, undefined, "/9j/2Q==", replies, start);
  db.close();
  db = connect(file);
  assert.equal(photo(db, id), "/9j/2Q==");
  assert.deepEqual(
    JSON.parse(db.getFirstSync("SELECT response FROM reflections").response),
    replies,
  );
  assert.equal(clock(get(db, id).start, start + 6 * dayMs).day, 7);
  product(db, { ...d, price: "1.25", name: "Socks" }, id, "");
  assert.equal(get(db, id).start, start);
  assert.equal(photo(db, id), "");
  assert.equal(cart(db).pending, 125);
  erase(db, id);
  assert.equal(db.getFirstSync("SELECT count(*) n FROM reflections").n, 0);
  db.close();
  unlinkSync(file);
  rmdirSync(dir);
});
test("independent timers, pre-start clamp, 21st day and full wait", () => {
  const db = connect(),
    a = add(db),
    b = add(db, { ...d, name: "Cap" }, start + 3 * dayMs);
  assert.equal(clock(a.start, start - 100).percent, 0);
  assert.equal(clock(a.start, finish - 1).day, 21);
  assert.equal(clock(a.start, finish - 1).ready, false);
  assert.deepEqual(clock(a.start, finish), {
    day: 21,
    percent: 100,
    remaining: 0,
    ready: true,
    end: finish,
  });
  assert.equal(clock(b.start, finish).remaining, 3);
  assert.equal(cart(db).pending, 499900);
  assert.equal(cart(db).avoided, 0);
  db.close();
});
test("seven timed reflections, five answers per stage and valid extension", () => {
  const db = connect(),
    w = add(db);
  assert.equal(questions.length, 5);
  assert.deepEqual(
    milestones.map((m) => m[0]),
    [1, 3, 7, 10, 14, 18, 21],
  );
  for (const [n] of milestones) {
    const now = start + (n - 1) * dayMs;
    if (n > 1) assert.throws(() => reflect(db, w, String(n), "early", now - 1));
    reflect(db, w, String(n), "Reflection " + n, now);
  }
  assert.throws(() => reflect(db, w, "Initial", ["Yes"]));
  assert.throws(() => reflect(db, w, "Final", [...replies.slice(1), "Maybe"]));
  reflect(db, w, "Initial", replies, start);
  reflect(db, w, "Final", [...replies].reverse(), finish);
  assert.equal(db.getAllSync("SELECT * FROM reflections").length, 9);
  assert.throws(() => decide(db, w, "EXTEND PAUSE", 2, false, finish - 1));
  decide(db, w, "EXTEND PAUSE", 2, false, finish);
  assert.throws(() => decide(db, w, "EXTEND PAUSE", 2, false, finish));
  const next = get(db, w.id);
  assert.equal(next.round, 2);
  assert.equal(clock(next.start, finish).end, finish + 21 * dayMs);
  assert.equal(cart(db).avoided, 0);
  decide(db, next, "REUSE INSTEAD", 1, false, finish + 21 * dayMs);
  assert.equal(cart(db).avoided, 249950);
  assert.equal(db.getAllSync("SELECT * FROM decisions").length, 2);
  assert.equal(
    db.getFirstSync("SELECT urge FROM decisions WHERE round=2").urge,
    1,
  );
  db.close();
});
test("early abandonment counts once, settled product immutable, deletion recalculates", () => {
  const db = connect(),
    w = add(db);
  decide(db, w, "UNHAUL IT", null, false, start);
  assert.throws(() => decide(db, w, "REUSE INSTEAD", null));
  assert.throws(() => product(db, d, w.id));
  assert.equal(cart(db).avoided, 249950);
  assert.equal(cart(db).pending, 0);
  assert.equal(db.getFirstSync("SELECT early FROM decisions").early, 1);
  erase(db, w.id);
  assert.equal(cart(db).avoided, 0);
  db.close();
});
test("urgent and essential bypass with no automatic spending", () => {
  const db = connect();
  for (const urgency of ["Essential", "Urgent"]) {
    const w = add(db, { ...d, urgency });
    assert.equal(w.start, null);
    assert.throws(() => decide(db, w, "UNHAUL IT", null));
    decide(db, w, "BUY INTENTIONALLY", null);
  }
  assert.equal(cart(db).active.length, 0);
  assert.equal(cart(db).avoided, 0);
  assert.equal(report(db, "2025-01").spent, 0);
  db.close();
});
test("override confirmation, creating a linked expense, same-day duplicate prevention and unlink", () => {
  const db = connect(),
    a = add(db),
    b = add(db);
  assert.throws(() => decide(db, a, "BUY INTENTIONALLY", 2, false, start));
  decide(db, a, "BUY INTENTIONALLY", 2, true, start);
  decide(db, b, "BUY INTENTIONALLY", null, false, finish);
  record(db, a.id, payment);
  const id = get(db, a.id).expense;
  assert.ok(id);
  assert.throws(() => record(db, a.id, payment));
  assert.throws(() => record(db, b.id, id));
  assert.throws(() => record(db, b.id, payment));
  assert.equal(report(db, "2025-01").spent, 249950);
  erase(db, a.id);
  record(db, b.id, id);
  assert.equal(report(db, "2025-01").rows.length, 1);
  remove(db, id);
  assert.equal(get(db, b.id).expense, null);
  assert.equal(cart(db).avoided, 0);
  db.close();
});
test("reject invalid product, oversized image, incomplete initial answers and bad urge", () => {
  const db = connect();
  for (const bad of [
    { price: "-2" },
    { link: "javascript:x" },
    { urge: 7 },
    { reason: "" },
    { motivation: "bad" },
  ])
    assert.throws(() => add(db, { ...d, ...bad }));
  assert.throws(() => product(db, d, undefined, "x".repeat(1200001)));
  assert.throws(() => product(db, d, undefined, "", ["Yes"]));
  assert.equal(cart(db).active.length, 0);
  db.close();
});
