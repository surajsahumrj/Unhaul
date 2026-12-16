import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { connect } from "./sqlite-test.mjs";
import { migrate, save, report, options, budget } from "./finance/ledger.ts";
import { product, get, decide, dayMs, reflect } from "./pause/model.ts";
import { own, logAction } from "./impact/records.ts";
import { archive, eligible } from "./impact/receipt.ts";
import {
  catalogue,
  join,
  progress,
  pauseHistory,
  inventory,
  storeItem,
  logUse,
  alternative,
  exportData,
  reset,
  tables,
} from "./personal/model.ts";
import {
  plan,
  defaults,
  settings,
  enabled,
  changes,
} from "./personal/planner.ts";
const time = new Date(2025, 0, 1, 11).getTime();
const want = {
  name: "Private trainers",
  price: "2499.99",
  category: "Clothing",
  motivation: "FOMO",
  reason: "Secret",
  link: "",
  urgency: "Can wait",
  urge: 4,
};
const expense = {
  ...want,
  kind: "expense",
  date: "2025-01-01",
  amount: "100",
  method: "UPI",
  classification: "Essential",
  notes: "",
};
const add = (db) => get(db, product(db, want, undefined, "", [], time));
const item = {
  name: "Blue shirt",
  condition: "Good",
  category: "Clothing",
  purchased: "2024-03-01",
  cost: "100.01",
  photo: "base64",
};
test("upgrade a populated schema 3 including legacy inventory without losing links or impact", () => {
  const db = connect(":memory:", 3);
  assert.equal(db.getFirstSync("PRAGMA user_version").user_version, 3);
  own(db, "Coat");
  save(db, expense);
  budget(db, "2025-01", "1500");
  const w = add(db);
  decide(db, w, "UNHAUL IT", 1, false, time + 22 * dayMs);
  archive(db, eligible(db));
  migrate(db);
  migrate(db);
  assert.equal(db.getFirstSync("PRAGMA user_version").user_version, 5);
  assert.equal(inventory(db)[0].category, "Other");
  assert.equal(inventory(db)[0].name, "Coat");
  assert.equal(report(db, "2025-01").remaining, 140000);
  assert.equal(db.getFirstSync("SELECT count(*) n FROM receipts").n, 1);
  assert.deepEqual(db.getAllSync("PRAGMA foreign_key_check"), []);
  db.close();
});
test("all six additional challenges enforce private steps, daily limits and repeatable history", () => {
  const db = connect();
  assert.equal(catalogue.length, 6);
  for (const c of catalogue) {
    join(db, c.title, time);
    assert.throws(() => join(db, c.title, time));
    const id = db.getFirstSync(
      "SELECT id FROM challenges WHERE ended IS NULL",
    ).id;
    assert.throws(() => progress(db, id, 2, "", time));
    for (let n = 1; n <= c.steps.length; n++) {
      if (n === 2 && c.steps.length === 7)
        assert.throws(() => progress(db, id, n, "", time));
      assert.equal(
        progress(db, id, n, "Private " + n, time + n * dayMs),
        n === c.steps.length,
      );
    }
    assert.throws(() => progress(db, id, 1, ""));
  }
  assert.equal(
    db.getFirstSync(
      "SELECT count(*) n FROM challenges WHERE finished IS NOT NULL",
    ).n,
    6,
  );
  join(db, catalogue[0].title);
  assert.equal(db.getAllSync("SELECT * FROM checkins").length, 26);
  db.close();
});
test("pause round history excludes early and exempt and retains extension", () => {
  const db = connect(),
    w = add(db);
  decide(db, add(db), "UNHAUL IT", null, false, time);
  product(db, { ...want, urgency: "Urgent" });
  assert.equal(pauseHistory(db, time + 21 * dayMs - 1).length, 0);
  decide(db, w, "EXTEND PAUSE", null, false, time + 21 * dayMs);
  assert.equal(pauseHistory(db, time + 21 * dayMs).length, 1);
  assert.equal(pauseHistory(db, time + 42 * dayMs).length, 2);
  db.close();
});
test("inventory validation, dates, photos, usage, search, filters and alternative unlink", () => {
  const db = connect(),
    w = add(db);
  storeItem(db, item);
  const p = inventory(db, "BLUE", "Clothing", "Good")[0];
  assert.equal(p.cost, 10001);
  assert.equal(inventory(db, "", "Food").length, 0);
  assert.equal(
    db.getFirstSync("SELECT photo FROM possessions").photo,
    item.photo,
  );
  assert.throws(() => storeItem(db, { ...item, cost: "-1" }));
  assert.throws(() => logUse(db, p.id, "2024-02-01"));
  logUse(db, p.id, "2025-01-01");
  assert.throws(() =>
    storeItem(db, { ...item, purchased: "2025-01-02" }, p.id),
  );
  storeItem(db, { ...item, name: "Shirt", condition: "Worn" }, p.id);
  assert.equal(inventory(db, "shirt", "", "Worn")[0].times, 1);
  alternative(db, w.id, p.id);
  assert.equal(get(db, w.id).alternative, p.id);
  db.runSync("DELETE FROM possessions WHERE id=?", p.id);
  assert.equal(get(db, w.id).alternative, null);
  assert.equal(db.getFirstSync("SELECT count(*) n FROM uses").n, 0);
  db.close();
});
test("local planner milestones, privacy, reviewed and closed cancellation, clock validation", () => {
  const db = connect(),
    w = add(db),
    cfg = { ...defaults, pause: true, finish: true, reviews: true };
  save(db, expense);
  save(db, expense);
  assert.equal(enabled(settings(db)), false);
  assert.equal(plan(db, defaults, time).length, 0);
  const events = plan(db, cfg, time);
  assert.equal(events.length, 10);
  assert.equal(events[0].at, time + 60000);
  assert.ok(events.some((e) => e.at === time + 21 * dayMs));
  assert.equal(
    events.filter((e) => e.id.startsWith("unhaul-review")).length,
    2,
  );
  assert.doesNotMatch(JSON.stringify(events), /Private trainers|Secret|FOMO|₹/);
  reflect(db, w, "1", "note", time);
  assert.equal(plan(db, cfg, time).length, 9);
  decide(db, w, "UNHAUL IT", 1, false, time);
  assert.equal(plan(db, cfg, time).length, 2);
  assert.throws(() => plan(db, { ...cfg, time: "24:10" }));
  assert.equal(plan(db, cfg, time + 31 * dayMs).length, 0);
  db.close();
});
test("export and local reset clear data and retain reference tables", () => {
  const db = connect();
  storeItem(db, item);
  logUse(db, 1);
  add(db);
  join(db, "My UNHAUL");
  progress(db, 1, 1, "📝");
  logAction(db, {
    item: "Coat",
    kind: "Reuse",
    notes: "test",
    photo: "abc",
    date: "",
  });
  save(db, { ...expense, category: "Custom" });
  budget(db, "2025-01", "500");
  db.runSync(
    "INSERT INTO reminders(id,settings) VALUES(1,?)",
    JSON.stringify({ ...defaults, daily: true }),
  );
  const json = JSON.parse([...exportData(db, { name: "शालू" })].join(""));
  assert.equal(json.schema, 5);
  assert.equal(json.preferences.name, "शालू");
  assert.equal(json.checkins[0].note, "📝");
  assert.equal(json.possessions[0].photo, "base64");
  reset(db);
  for (const t of tables.filter(
    (t) => !["categories", "motivations"].includes(t),
  ))
    assert.equal(db.getFirstSync("SELECT count(*) n FROM " + t).n, 0);
  assert.equal(options(db, "categories").length, 10);
  assert.equal(options(db, "motivations").length, 9);
  assert.deepEqual(db.getAllSync("PRAGMA foreign_key_check"), []);
  db.close();
});
test("release assets and EAS profiles", () => {
  const { expo } = JSON.parse(readFileSync("app.json")),
    eas = JSON.parse(readFileSync("eas.json"));
  assert.equal(expo.android.package, "app.unhaul.cyclebreaker");
  assert.equal(expo.version, "1.0.0");
  assert.equal(eas.build.preview.distribution, "internal");
  assert.equal(eas.build.preview.developmentClient, false);
  assert.equal(eas.build.preview.environment, "preview");
  assert.equal(eas.build.preview.android.buildType, "apk");
  assert.equal(eas.build.production.android.buildType, "app-bundle");
  for (const name of [
    expo.icon,
    expo.android.adaptiveIcon.foregroundImage,
    expo.android.adaptiveIcon.monochromeImage,
    expo.plugins.find(([name]) => name === "expo-splash-screen")[1].image,
    expo.plugins.find(([name]) => name === "expo-notifications")[1].icon,
  ]) {
    const png = readFileSync(name);
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    assert.equal(png.readUInt32BE(16), png.readUInt32BE(20));
  }
});

test("cancel stale reminders and preserve unrelated schedules without duplicate jobs", () => {
  const pending = ["other", "unhaul-1", "unhaul-2", "unhaul-achievement-5"];
  const diff = changes(pending, ["unhaul-1", "unhaul-3"], true);
  assert.deepEqual(diff.cancel, ["unhaul-2"]);
  assert.deepEqual([...diff.missing], ["unhaul-3"]);
  assert.deepEqual(changes(pending, [], false).cancel, pending.slice(1));
});
test("large local ledger and capped upcoming queue", () => {
  const db = connect();
  db.withTransactionSync(() => {
    for (let i = 0; i < 1000; i++)
      db.runSync(
        "INSERT INTO entries(kind,name,amount,date,category,motivation,classification,method) VALUES('expense','Coffee',1001,'2025-01-01','Food','Actual need','Essential','Cash')",
      );
  });
  assert.equal(report(db, "2025-01").spent, 1001000);
  for (let i = 0; i < 15; i++) add(db);
  const events = plan(db, { ...defaults, pause: true, finish: true }, time);
  assert.equal(events.length, 58);
  assert.equal(new Set(events.map((e) => e.id)).size, 58);
  assert.equal(
    JSON.parse([...exportData(db, {})].join("")).entries.length,
    1000,
  );
  db.close();
});

test("approved identity is local and preserves native branding", () => {
  const { expo } = JSON.parse(readFileSync("app.json"));
  const splash = expo.plugins.find(([key]) => key === "expo-splash-screen")[1];
  assert.equal(expo.primaryColor, "#1F253D");
  assert.equal(expo.android.adaptiveIcon.backgroundColor, expo.primaryColor);
  assert.equal(splash.backgroundColor, expo.primaryColor);
  assert.equal(splash.image, "./assets/branding/splash-icon.png");
  for (const [file, width, height] of [
    ["unhaul-logo", 4794, 1686],
    ["unhaul-symbol", 2825, 2535],
    ["wordmark", 960, 338],
    ["symbol", 512, 459],
    ["app-icon", 1024, 1024],
    ["adaptive-icon-foreground", 1024, 1024],
    ["notification-icon", 96, 96],
  ]) {
    const bytes = readFileSync("assets/branding/" + file + ".png");
    assert.equal(bytes.readUInt32BE(16), width);
    assert.equal(bytes.readUInt32BE(20), height);
  }
});
