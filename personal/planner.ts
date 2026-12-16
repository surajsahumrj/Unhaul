import { type DB, check } from "../finance/ledger.ts";
import { due } from "../impact/records.ts";
import { dayMs, milestones } from "../pause/model.ts";
export const messages = [
  "Pause. Question. Choose.",
  "What could you use again today?",
  "Would you want it without the hype?",
];
export const defaults = {
  pause: false,
  finish: false,
  reviews: false,
  daily: false,
  time: "18:00",
  message: messages[0],
};
export type Settings = typeof defaults;
export function settings(db: DB): Settings {
  const row = db.getFirstSync<{ settings: string }>(
    "SELECT settings FROM reminders WHERE id=1",
  );
  return row ? { ...defaults, ...JSON.parse(row.settings) } : defaults;
}
export function enabled(p: Settings) {
  return p.pause || p.finish || p.reviews || p.daily;
}
export function validate(p: Settings) {
  check(
    /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time),
    "Use 24-hour time such as 18:30.",
  );
  check(messages.includes(p.message), "Choose a reminder.");
}
export function plan(db: DB, p: Settings, now = Date.now()) {
  validate(p);
  const events: { id: string; body: string; at: number }[] = [];
  function add(key: string, body: string, at: number) {
    if (at > now) events.push({ id: "unhaul-" + key + "-" + at, body, at });
  }
  if (p.pause || p.finish) {
    const open = db.getAllSync<{ id: number; start: number; round: number }>(
      "SELECT id,start,round FROM wants WHERE status='Active'",
    );
    const saved = new Set(
      db
        .getAllSync<{ want: number; step: string }>(
          "SELECT r.want,r.step FROM reflections r JOIN wants w ON w.id=r.want AND r.round=w.round WHERE w.status='Active'",
        )
        .map((r) => r.want + "-" + r.step),
    );
    for (const w of open) {
      if (p.pause)
        for (const [day, text] of milestones) {
          if (!saved.has(w.id + "-" + day))
            add(
              "pause-" + w.id + "-" + day,
              "Day " + day + " · " + text,
              w.start + (day - 1) * dayMs + (day === 1 ? 60000 : 0),
            );
        }
      if (p.finish)
        add(
          "finish-" + w.id,
          "Your pause is complete. The choice is yours.",
          w.start + 21 * dayMs,
        );
    }
  }
  if (p.reviews) {
    const slots = db.getAllSync<{ date: string; days: number }>(
      `SELECT DISTINCT e.date,s.days FROM entries e CROSS JOIN (SELECT 7 days UNION ALL SELECT 30) s WHERE e.kind='expense' AND NOT EXISTS(SELECT 1 FROM reviews r WHERE r.entry=e.id AND r.days=s.days)`,
    );
    for (const s of slots)
      add(
        "review-" + s.days,
        "A " + s.days + "-day reflection is ready whenever you are.",
        new Date(due(s.date, s.days) + "T" + p.time + ":00").getTime(),
      );
  }
  return events.sort((a, b) => a.at - b.at).slice(0, 58);
}

export function changes(
  pending: string[],
  wanted: string[],
  keepAchievements: boolean,
) {
  const missing = new Set(wanted),
    cancel: string[] = [];
  for (const id of pending) {
    if (!id.startsWith("unhaul-")) continue;
    if (missing.delete(id)) continue;
    if (!keepAchievements || !id.startsWith("unhaul-achievement-"))
      cancel.push(id);
  }
  return { cancel, missing };
}
