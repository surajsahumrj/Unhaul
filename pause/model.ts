import {
  type DB,
  check,
  paise,
  options,
  localDate,
  methods,
  report,
  valid,
} from "../finance/ledger.ts";
export const dayMs = 86400000;
export const milestones = [
  [1, "What caught your eye? Name the product and its trigger."],
  [3, "Has your desire for this changed?"],
  [7, "Do you own something that could do the same job?"],
  [10, "Could you borrow, repair or reuse something instead?"],
  [14, "How does this cost fit your available budget?"],
  [18, "What value would this still offer a year from now?"],
  [21, "What feels like the right choice now, and why?"],
] as const;
export const questions = [
  "Do I genuinely need this product?",
  "Will I use it regularly?",
  "Is it durable and worth its cost?",
  "Have I considered how it was produced and whether a responsible alternative exists?",
  "Would I still want it if it were not trending or on sale?",
];
export const answers = ["Yes", "No", "Unsure"];
export const choices = [
  "UNHAUL IT",
  "EXTEND PAUSE",
  "REUSE INSTEAD",
  "BUY INTENTIONALLY",
] as const;
export type Choice = (typeof choices)[number];
export const urgency = ["Can wait", "Essential", "Urgent"];
export type Form = {
  name: string;
  price: string;
  category: string;
  motivation: string;
  reason: string;
  link: string;
  urgency: string;
  urge: number | null;
};
export type Want = Omit<Form, "price"> & {
  price: number;
  id: number;
  created: number;
  updated: number;
  start: number | null;
  round: number;
  status: "Active" | "Exempt" | Exclude<Choice, "EXTEND PAUSE">;
  expense: number | null;
};
export type Decision = {
  want: number;
  round: number;
  start: number | null;
  at: number;
  choice: Choice;
  early: number;
  urge: number | null;
};
export type Reflection = {
  round: number;
  step: string;
  response: string;
  at: number;
};
export function clock(start: number, now: number) {
  const elapsed = Math.max(0, now - start),
    days = Math.floor(elapsed / dayMs);
  return {
    end: start + 21 * dayMs,
    day: Math.min(21, days + 1),
    remaining: Math.max(0, 21 - days),
    percent: Math.min(100, Math.floor((elapsed * 100) / (21 * dayMs))),
    ready: days >= 21,
  };
}
export function get(db: DB, id: number) {
  return db.getFirstSync<Want>("SELECT * FROM wants WHERE id=?", id);
}
export function cart(db: DB) {
  const all = db.getAllSync<Want>(
    "SELECT * FROM wants ORDER BY created DESC,id DESC",
  );
  const active = all
    .filter((w) => w.status === "Active")
    .sort((a, b) => a.start! - b.start!);
  const archive = all.filter((w) => w.status !== "Active");
  const total = (list: Want[]) => list.reduce((sum, w) => sum + w.price, 0);
  const pending = total(active),
    avoided = total(
      archive.filter(
        (w) => w.status === "UNHAUL IT" || w.status === "REUSE INSTEAD",
      ),
    );
  check(
    Number.isSafeInteger(pending) && Number.isSafeInteger(avoided),
    "Cart total exceeds the supported range.",
  );
  return { active, archive, pending, avoided };
}
function rating(n: number | null) {
  check(
    n === null || (Number.isInteger(n) && n >= 1 && n <= 5),
    "Choose a rating from 1 to 5.",
  );
}
export function photo(db: DB, id: number) {
  return (
    db.getFirstSync<{ data: string }>(
      "SELECT data FROM photos WHERE want=?",
      id,
    )?.data ?? ""
  );
}
export function product(
  db: DB,
  d: Form,
  id?: number,
  image?: string,
  initial: string[] = [],
  now = Date.now(),
) {
  const name = d.name.trim(),
    reason = d.reason.trim(),
    link = d.link.trim(),
    price = paise(d.price);
  check(
    name && name.length <= 80 && reason && reason.length <= 500,
    "Enter a name and a reason.",
  );
  check(
    options(db, "categories").includes(d.category) &&
      options(db, "motivations").includes(d.motivation),
    "Select a category and purchase trigger.",
  );
  check(urgency.includes(d.urgency), "Choose urgency.");
  rating(d.urge);
  check(
    !link ||
      (/^https?:\/\/[^\s/]+\.[^\s/]+\S*$/i.test(link) && link.length <= 500),
    "Use a full http or https product link.",
  );
  check(!image || image.length <= 1200000, "Choose a smaller photo.");
  let key = id ?? 0;
  db.withTransactionSync(() => {
    const fields = [
      name,
      price,
      d.category,
      d.motivation,
      reason,
      link,
      d.urgency,
      d.urge,
      now,
    ];
    const active = d.urgency === "Can wait";
    if (id !== undefined) {
      const old = get(db, id);
      check(
        old?.status === "Active" || old?.status === "Exempt",
        "This decision is already archived.",
      );
      db.runSync(
        "UPDATE wants SET name=?,price=?,category=?,motivation=?,reason=?,link=?,urgency=?,urge=?,updated=?,status=?,start=? WHERE id=?",
        ...fields,
        active ? "Active" : "Exempt",
        active ? (old.start ?? now) : old.start,
        id,
      );
    } else {
      db.runSync(
        "INSERT INTO wants(name,price,category,motivation,reason,link,urgency,urge,updated,created,status,start) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
        ...fields,
        now,
        active ? "Active" : "Exempt",
        active ? now : null,
      );
      key = db.getFirstSync<{ id: number }>(
        "SELECT last_insert_rowid() id",
      )!.id;
      if (initial.length) reflect(db, get(db, key)!, "Initial", initial, now);
    }
    if (image !== undefined) {
      if (image)
        db.runSync(
          "INSERT OR REPLACE INTO photos(want,data) VALUES(?,?)",
          key,
          image,
        );
      else db.runSync("DELETE FROM photos WHERE want=?", key);
    }
    cart(db);
  });
  return key;
}
export function erase(db: DB, id: number) {
  db.runSync("DELETE FROM wants WHERE id=?", id);
}
export function reflect(
  db: DB,
  w: Want,
  step: string,
  response: string | string[],
  now = Date.now(),
  asOf = now,
) {
  const current = get(db, w.id);
  check(
    current?.round === w.round &&
      (current.status === "Active" || current.status === "Exempt"),
    "This round is closed.",
  );
  if (Array.isArray(response)) {
    check(
      ["Initial", "Final"].includes(step) &&
        response.length === 5 &&
        response.every((a) => answers.includes(a)),
      "Answer all five questions before saving.",
    );
  } else {
    const day = milestones.find(([n]) => String(n) === step)?.[0];
    check(
      day &&
        current.status === "Active" &&
        clock(current.start!, asOf).day >= day,
      "This milestone is not available yet.",
    );
    check(
      response.trim() && response.length <= 500,
      "Write a short reflection.",
    );
  }
  db.runSync(
    "INSERT OR REPLACE INTO reflections(want,round,step,response,at) VALUES(?,?,?,?,?)",
    w.id,
    w.round,
    step,
    JSON.stringify(response),
    now,
  );
}
export function decide(
  db: DB,
  w: Want,
  choice: Choice,
  urge: number | null,
  override = false,
  now = Date.now(),
  asOf = now,
) {
  rating(urge);
  db.withTransactionSync(() => {
    const item = get(db, w.id);
    check(
      item &&
        item.round === w.round &&
        item.status === w.status &&
        choices.includes(choice),
      "Check the latest decision.",
    );
    const active = item.status === "Active",
      extend = choice === "EXTEND PAUSE";
    check(
      active || (item.status === "Exempt" && choice === "BUY INTENTIONALLY"),
      "This choice is unavailable.",
    );
    const early = active && !clock(item.start!, asOf).ready;
    check(
      !early || (!extend && (choice !== "BUY INTENTIONALLY" || override)),
      "Finish the pause or confirm an early purchase.",
    );
    db.runSync(
      "INSERT INTO decisions(want,round,start,choice,at,urge,early) VALUES(?,?,?,?,?,?,?)",
      w.id,
      w.round,
      item.start,
      choice,
      now,
      urge,
      Number(early),
    );
    if (extend)
      db.runSync(
        "UPDATE wants SET start=?,updated=?,round=round+1 WHERE id=?",
        now,
        now,
        w.id,
      );
    else
      db.runSync(
        "UPDATE wants SET status=?,updated=? WHERE id=?",
        choice,
        now,
        w.id,
      );
    cart(db);
  });
}
export function record(
  db: DB,
  id: number,
  payment: number | { method: string; date: string; amount: string },
) {
  db.withTransactionSync(() => {
    const w = get(db, id);
    check(
      w?.status === "BUY INTENTIONALLY" && w.expense === null,
      "Check the linked expense first.",
    );
    let entry: number;
    if (typeof payment === "number") {
      entry = payment;
      check(
        db.getFirstSync(
          "SELECT id FROM entries WHERE id=? AND kind='expense'",
          entry,
        ),
        "Choose an expense.",
      );
    } else {
      const { method, date } = payment,
        amount = paise(payment.amount);
      check(
        valid(date) && date <= localDate() && methods.includes(method),
        "Choose a payment method and actual purchase date.",
      );
      check(
        !db.getFirstSync(
          "SELECT id FROM entries WHERE kind='expense' AND name=? COLLATE NOCASE AND amount=? AND date=?",
          w.name,
          amount,
          date,
        ),
        "A matching expense exists. Link it from the list instead.",
      );
      db.runSync(
        "INSERT INTO entries(kind,name,amount,date,category,motivation,classification,method) VALUES('expense',?,?,?,?,?,?,?)",
        w.name,
        amount,
        date,
        w.category,
        w.motivation,
        w.urgency === "Essential" ? "Essential" : "Intentional want",
        method,
      );
      entry = db.getFirstSync<{ id: number }>(
        "SELECT last_insert_rowid() id",
      )!.id;
      report(db, date.slice(0, 7));
    }
    check(
      !db.getFirstSync("SELECT id FROM wants WHERE expense=?", entry),
      "Already linked to another product.",
    );
    db.runSync("UPDATE wants SET expense=? WHERE id=?", entry, id);
  });
}
