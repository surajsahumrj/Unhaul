import { type DB, check, localDate } from "../finance/ledger.ts";
export type Line = { name: string; price: number | null };
export type Slip = { date: string; lines: Line[] };
export type Privacy = { names: boolean; prices: boolean; date: boolean };
export const full = { names: true, prices: true, date: true };
export function eligible(db: DB): Slip {
  return {
    date: localDate(),
    lines: db.getAllSync<Line>(
      "SELECT name,price FROM wants WHERE status IN ('UNHAUL IT','REUSE INSTEAD') ORDER BY updated DESC,id DESC",
    ),
  };
}
export function redact(s: Slip, excluded: number[], show: Privacy): Slip {
  return {
    date: show.date ? s.date : "",
    lines: s.lines
      .filter((_, i) => !excluded.includes(i))
      .map((l, i) => ({
        name: show.names ? l.name : "Item " + (i + 1),
        price: show.prices ? l.price : null,
      })),
  };
}
export function total(s: Slip) {
  return s.lines.some((l) => l.price === null)
    ? null
    : s.lines.reduce((n, l) => n + l.price!, 0);
}
export function archive(db: DB, s: Slip) {
  check(s.lines.length, "Choose at least one item.");
  db.runSync(
    "INSERT INTO receipts(created,snapshot) VALUES(?,?)",
    Date.now(),
    JSON.stringify(s),
  );
}
export type Transport = {
  capture: () => Promise<string>;
  save: (uri: string) => Promise<boolean>;
  available: () => Promise<boolean>;
  share: (uri: string) => Promise<void>;
};
export async function output(mode: "share" | "save", adapter: Transport) {
  if (mode === "share" && !(await adapter.available()))
    throw Error("Sharing unavailable");
  const file = await adapter.capture();
  if (!file) throw Error("Empty image");
  if (mode === "share") {
    await adapter.share(file);
    return "opened";
  }
  return (await adapter.save(file)) ? "saved" : "cancelled";
}

export async function writePNG(
  uri: string,
  files: {
    read: (path: string) => Promise<string>;
    create: (name: string, mime: string) => Promise<string>;
    write: (path: string, data: string) => Promise<void>;
  },
) {
  const data = await files.read(uri);
  if (!data.startsWith("iVBORw0KGgo")) throw Error("Invalid PNG");
  const destination = await files.create("UNHAUL-" + Date.now(), "image/png");
  await files.write(destination, data);
}
