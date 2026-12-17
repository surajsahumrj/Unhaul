import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  unlinkSync,
  rmdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connect } from "./sqlite-test.mjs";
import { save, remove, migrate, localDate } from "./finance/ledger.ts";
import { product, get, cart, decide, record, dayMs } from "./pause/model.ts";
import { metrics, monthly, summary } from "./impact/analytics.ts";
import {
  eligible,
  archive,
  redact,
  total,
  full,
  output,
  writePNG,
} from "./impact/receipt.ts";
import {
  calculate,
  logAction,
  review,
  due,
  kinds,
  own,
  feedback,
} from "./impact/records.ts";
const time = new Date(2024, 0, 5, 12).getTime(),
  end = time + 21 * dayMs;
const d = {
  name: "Private coat",
  price: "2499.50",
  category: "Clothing",
  motivation: "FOMO",
  reason: "Secret",
  link: "",
  urgency: "Can wait",
  urge: 4,
};
const expense = {
  ...d,
  kind: "expense",
  amount: "300",
  classification: "Essential",
  method: "UPI",
  date: "2024-01-05",
  notes: "Secret note",
};
const add = (db, fields = {}, at = time) =>
  get(db, product(db, { ...d, ...fields }, undefined, "", [], at));
const action = {
  kind: "Repair",
  item: "Coat",
  date: "2024-01-07",
  notes: "Zip",
  photo: "abc",
};
test("v2 populated upgrade, reopen and receipt history remain independent", () => {
  const dir = mkdtempSync(join(tmpdir(), "unhaul4-")),
    path = join(dir, "v2.db");
  let db = connect(path, 2);
  assert.equal(db.getFirstSync("PRAGMA user_version").user_version, 2);
  save(db, expense);
  decide(db, add(db), "UNHAUL IT", 2, false, end);
  db.close();
  db = connect(path);
  migrate(db);
  assert.equal(db.getFirstSync("PRAGMA user_version").user_version, 5);
  assert.equal(monthly(db, "2024-01").finance.spent, 30000);
  const s = eligible(db);
  archive(db, s);
  archive(db, s);
  logAction(db, action);
  own(db, "Coat");
  db.close();
  db = connect(path);
  assert.equal(db.getAllSync("SELECT * FROM receipts").length, 2);
  assert.equal(metrics(db).avoided, 249950);
  assert.equal(cart(db).avoided, 249950);
  assert.equal(db.getFirstSync("SELECT photo FROM actions").photo, "abc");
  assert.equal(db.getFirstSync("SELECT name FROM possessions").name, "Coat");
  assert.deepEqual(db.getAllSync("PRAGMA foreign_key_check"), []);
  db.close();
  unlinkSync(path);
  rmdirSync(dir);
});
test("receipt eligibility, selection, hidden fields and regeneration", () => {
  const db = connect();
  assert.throws(() => archive(db, eligible(db)));
  add(db);
  add(db, { urgency: "Urgent" });
  decide(db, add(db), "BUY INTENTIONALLY", null, false, end);
  decide(db, add(db), "UNHAUL IT", 1, false, end);
  decide(
    db,
    add(db, { name: "Cable", price: "100" }),
    "REUSE INSTEAD",
    2,
    false,
    end + 1,
  );
  const s = eligible(db);
  assert.equal(s.lines.length, 2);
  assert.equal(total(s), 259950);
  assert.equal(total(redact(s, [1], full)), 10000);
  const hidden = redact(s, [0], { names: false, prices: false, date: false });
  assert.equal(total(hidden), null);
  archive(db, hidden);
  const saved = JSON.parse(
    db.getFirstSync("SELECT snapshot FROM receipts").snapshot,
  );
  assert.deepEqual(saved, {
    date: "",
    lines: [{ name: "Item 1", price: null }],
  });
  assert.equal(metrics(db).avoided, 259950);
  assert.equal(metrics(db).reused, 1);
  db.close();
});
test("capture routes only to selected destination, unavailable and cancelled operations", async () => {
  const calls = [];
  const adapter = {
    available: async () => true,
    capture: async () => {
      calls.push("capture");
      return "file:///ticket.png";
    },
    save: async (uri) => {
      calls.push("save " + uri);
      return true;
    },
    share: async (uri) => {
      calls.push("share " + uri);
    },
  };
  assert.equal(await output("save", adapter), "saved");
  assert.deepEqual(calls, ["capture", "save file:///ticket.png"]);
  assert.equal(await output("share", adapter), "opened");
  assert.equal(calls.at(-1), "share file:///ticket.png");
  assert.equal(
    await output("save", { ...adapter, save: async () => false }),
    "cancelled",
  );
  await assert.rejects(
    output("share", { ...adapter, available: async () => false }),
  );
  await assert.rejects(
    output("share", { ...adapter, capture: async () => "" }),
  );
  assert.equal(calls.filter((c) => c.startsWith("share")).length, 1);
});
test("linked expenses and standalone purchases across months count once per series", () => {
  const db = connect(),
    w = add(db);
  decide(db, w, "BUY INTENTIONALLY", 2, false, end);
  record(db, w.id, { method: "UPI", date: "2024-02-03", amount: "1000" });
  save(db, { ...expense, motivation: "Boredom" });
  const jan = metrics(db, "2024-01"),
    feb = metrics(db, "2024-02"),
    all = metrics(db);
  assert.deepEqual(
    [jan.urges, jan.purchases, feb.urges, feb.purchases],
    [2, 1, 0, 1],
  );
  assert.deepEqual(
    [all.urges, all.purchases, all.intentional, all.buy],
    [2, 2, 1, 1],
  );
  assert.deepEqual(all.top.sort(), ["Boredom", "FOMO"]);
  assert.equal(all.distribution.find((t) => t.name === "FOMO").urges, 1);
  assert.deepEqual([jan.before, jan.after, jan.pairs], ["4.0", "2.0", 1]);
  db.close();
});
test("rounds, extensions, early exits, unpaired ratings and exemptions", () => {
  const db = connect(),
    w = add(db);
  decide(db, w, "EXTEND PAUSE", 3, false, end);
  add(db, { urgency: "Essential" });
  decide(db, add(db), "UNHAUL IT", null, false, time + 10);
  const jan = metrics(db, "2024-01", end + 1);
  assert.deepEqual(
    [
      jan.started,
      jan.completed,
      jan.delayed,
      jan.extended,
      jan.pairs,
      jan.abandoned,
    ],
    [3, 1, 2, 1, 0, 1],
  );
  assert.equal(metrics(db, "2024-02", end + 21 * dayMs).completed, 1);
  assert.equal(metrics(db, "2024-02", end + 20 * dayMs).completed, 0);
  db.close();
});
test("discount formula, rupee fractions, 100 percent and invalid inputs", () => {
  assert.deepEqual(calculate("3000", "50", "5"), {
    final: 150000,
    perUse: 30000,
    potential: 150000,
  });
  assert.equal(calculate("0.01", "50", "1").final, 1);
  assert.equal(calculate("99.99", "12.50", "3").perUse, 2916);
  assert.equal(calculate("100", "100", "2").final, 0);
  for (const args of [
    ["0", "10", "2"],
    ["1", "-5", "1"],
    ["20", "101", "1"],
    ["20", "1.234", "2"],
    ["20", "", "1"],
    ["20", "0", "0"],
    ["20", "0", "2.1"],
    ["-10", "10", "2"],
    ["1e3", "0", "1"],
  ])
    assert.throws(() => calculate(...args));
});
test("activity kinds, monthly summary and counts-only export", () => {
  const db = connect();
  for (const kind of kinds) logAction(db, { ...action, kind });
  logAction(db, { ...action, date: "2024-02-01" });
  save(db, expense);
  decide(db, add(db), "UNHAUL IT", 2, false, end);
  const { impact, finance } = monthly(db, "2024-01");
  assert.equal(impact.actionCount, 6);
  assert.ok(impact.activities.every((a) => a.n === 1));
  assert.equal(metrics(db).actionCount, 7);
  assert.throws(() => logAction(db, { ...action, kind: "Buy" }));
  assert.throws(() => logAction(db, { ...action, date: "2099-01-01" }));
  const text = summary("2024-01", impact, finance.spent);
  assert.doesNotMatch(text, /₹|Private|Secret|Coat|FOMO/);
  assert.match(text, /6 use-what-you-own/);
  assert.match(summary("2024-01", impact, finance.spent, true), /₹2,499.50/);
  db.close();
});
test("calendar review windows, answer validation, feedback, history and cascade", () => {
  const db = connect(),
    a = ["No", "Unsure", "Yes", "No"];
  save(db, expense);
  assert.equal(due("2024-02-23", 7), "2024-03-01");
  assert.equal(due("2024-12-10", 30), "2025-01-09");
  assert.throws(() => review(db, 1, 7, a, "2024-01-11"));
  assert.throws(() => review(db, 1, 7, ["Yes"], "2024-01-12"));
  review(db, 1, 7, a, "2024-01-12");
  assert.throws(() => review(db, 1, 7, a, "2024-01-13"));
  assert.throws(() => review(db, 1, 30, a, "2024-02-03"));
  review(db, 1, 30, a, "2024-02-04");
  assert.match(feedback(a), /lend/);
  assert.equal(db.getAllSync("SELECT * FROM reviews").length, 2);
  remove(db, 1);
  assert.equal(db.getAllSync("SELECT * FROM reviews").length, 0);
  assert.equal(metrics(db, localDate().slice(0, 7)).purchases, 0);
  db.close();
});

test("PNG export preserves the bundled logo bytes and rejects non-PNG content", async () => {
  const dir = mkdtempSync(join(tmpdir(), "ticket-")),
    src = "assets/branding/unhaul-logo.png";
  let file;
  const files = {
    read: async (p) => readFileSync(p, "base64"),
    create: async (name, mime) => {
      assert.equal(mime, "image/png");
      file = join(dir, name + ".png");
      return file;
    },
    write: async (path, data) => writeFileSync(path, data, "base64"),
  };
  await writePNG(src, files);
  assert.deepEqual(readFileSync(src), readFileSync(file));
  await assert.rejects(writePNG("package.json", files));
  unlinkSync(file);
  rmdirSync(dir);
});
