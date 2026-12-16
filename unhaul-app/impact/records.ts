import { check, type DB, localDate, paise, valid } from "../finance/ledger.ts";
import { answers } from "../pause/model.ts";
export const kinds = [
  "Rewear",
  "Repair",
  "Reuse",
  "Donate",
  "Exchange",
  "Resell",
];
export type Log = {
  kind: string;
  item: string;
  date: string;
  notes: string;
  photo: string;
};
export function logAction(db: DB, a: Log) {
  const date = a.date.trim() || localDate();
  check(kinds.includes(a.kind), "Choose an activity.");
  check(a.item.trim() && a.item.length <= 80, "Name the item.");
  check(valid(date) && date <= localDate(), "Enter a real date up to today.");
  check(
    a.notes.length <= 500 && a.photo.length <= 1200000,
    "Shorten the note or choose a smaller photo.",
  );
  db.runSync(
    "INSERT INTO actions(kind,item,date,notes,photo,created) VALUES(?,?,?,?,?,?)",
    a.kind,
    a.item.trim(),
    date,
    a.notes.trim(),
    a.photo,
    Date.now(),
  );
}
export function own(db: DB, name: string) {
  check(name.trim() && name.length <= 80, "Name an item you already own.");
  db.runSync(
    "INSERT INTO possessions(name,created) VALUES(?,?)",
    name.trim(),
    Date.now(),
  );
}
export const prompts = [
  "Did you actually use it?",
  "Did it meet your expectations?",
  "Was it worth the price?",
  "Would you make the same decision again?",
];
export function due(date: string, days: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function review(
  db: DB,
  id: number,
  days: number,
  values: string[],
  today = localDate(),
) {
  const e = db.getFirstSync<{ date: string }>(
    "SELECT date FROM entries WHERE id=? AND kind='expense'",
    id,
  );
  check(
    e && [7, 30].includes(days) && due(e.date, days) <= today,
    "This review is not due yet.",
  );
  check(
    values.length === 4 && values.every((v) => answers.includes(v)),
    "Answer all four questions to save your review.",
  );
  check(
    db.runSync(
      "INSERT OR IGNORE INTO reviews(entry,days,answers,created) VALUES(?,?,?,?)",
      id,
      days,
      JSON.stringify(values),
      Date.now(),
    ).changes,
    "Already reviewed.",
  );
}
export function feedback(v: string[]) {
  if (v[0] === "No")
    return "Is there a day this week when you could use it, lend it or pass it on?";
  if (v.every((x) => x === "Yes"))
    return "What made this a good fit? Keep that reason in mind next time.";
  return "Before a similar purchase, try naming one specific use and what you expect from it.";
}
export function calculate(price: string, discount: string, uses: string) {
  const original = paise(price);
  check(
    /^\d{1,3}(\.\d{1,2})?$/.test(discount.trim()) && Number(discount) <= 100,
    "Enter a discount from 0 to 100 with up to two decimal places.",
  );
  check(
    /^[1-9]\d{0,8}$/.test(uses.trim()),
    "Enter a positive whole number of uses, up to nine digits.",
  );
  const rate = 10000 - Math.round(Number(discount) * 100);
  // Split first so the intermediate product never exceeds safe integer precision.
  const final =
    Math.floor(original / 10000) * rate +
    Math.round(((original % 10000) * rate) / 10000);
  return { final, perUse: Math.round(final / Number(uses)), potential: final };
}
