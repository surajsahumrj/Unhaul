import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";
import * as N from "expo-notifications";
import { type DB } from "../finance/ledger";
import { settings, plan, enabled, changes } from "./planner";
const channelId = "unhaul";
N.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
export async function permission() {
  if (Platform.OS === "android")
    await N.setNotificationChannelAsync(channelId, {
      name: "Mindful reminders",
      importance: AndroidImportance.DEFAULT,
    });
  return (await N.requestPermissionsAsync()).granted;
}
let queue: Promise<unknown> = Promise.resolve();
async function reconcile(db: DB) {
  const p = settings(db);
  const allowed = enabled(p) && (await N.getPermissionsAsync()).granted;
  const events = allowed ? plan(db, p) : [];
  const jobs = new Map<
    string,
    { body: string; trigger: N.NotificationTriggerInput }
  >();
  for (const e of events)
    jobs.set(e.id, {
      body: e.body,
      trigger: {
        type: N.SchedulableTriggerInputTypes.DATE,
        date: new Date(e.at),
        channelId,
      },
    });
  if (allowed && p.daily) {
    const [hour, minute] = p.time.split(":").map(Number);
    jobs.set("unhaul-daily-" + p.time + "-" + p.message, {
      body: p.message,
      trigger: {
        type: N.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId,
      },
    });
  }
  const pending = await N.getAllScheduledNotificationsAsync();
  const { missing, cancel } = changes(
    pending.map((row) => row.identifier),
    [...jobs.keys()],
    allowed && p.finish,
  );
  for (const id of cancel) await N.cancelScheduledNotificationAsync(id);
  for (const identifier of missing) {
    const job = jobs.get(identifier)!;
    await N.scheduleNotificationAsync({
      identifier,
      content: { title: "UNHAUL.", body: job.body },
      trigger: job.trigger,
    });
  }
  return allowed;
}
export function sync(db: DB) {
  const work = queue.then(() => reconcile(db));
  queue = work.catch(() => false);
  return work;
}
export async function completion(db: DB) {
  try {
    if (settings(db).finish && (await N.getPermissionsAsync()).granted)
      await N.scheduleNotificationAsync({
        identifier: "unhaul-achievement-" + Date.now(),
        content: {
          title: "UNHAUL.",
          body: "Challenge complete. Take a moment to notice what worked.",
        },
        trigger: {
          type: N.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 2,
          channelId,
        },
      });
  } catch {
    /* In-app completion feedback remains available. */
  }
}
