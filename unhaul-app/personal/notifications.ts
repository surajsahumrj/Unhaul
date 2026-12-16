// Local modules only. The SDK 58 barrel also loads remote token registration.
import { AndroidImportance } from "expo-notifications/build/NotificationChannelManager.types";
import { SchedulableTriggerInputTypes, type NotificationTriggerInput } from "expo-notifications/build/Notifications.types";
import { getPermissionsAsync, requestPermissionsAsync } from "expo-notifications/build/NotificationPermissions";
import { setNotificationChannelAsync } from "expo-notifications/build/setNotificationChannelAsync";
import { setNotificationHandler } from "expo-notifications/build/NotificationsHandler";
import { scheduleNotificationAsync } from "expo-notifications/build/scheduleNotificationAsync";
import { getAllScheduledNotificationsAsync } from "expo-notifications/build/getAllScheduledNotificationsAsync";
import { cancelScheduledNotificationAsync } from "expo-notifications/build/cancelScheduledNotificationAsync";
import { Platform } from "react-native";
import { type DB } from "../finance/ledger";
import { settings, plan, enabled, changes } from "./planner";
const channelId = "unhaul";
setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
export async function permission() {
  if (Platform.OS === "android")
    await setNotificationChannelAsync(channelId, {
      name: "Mindful reminders",
      importance: AndroidImportance.DEFAULT,
    });
  return (await requestPermissionsAsync()).granted;
}
let queue: Promise<unknown> = Promise.resolve();
async function reconcile(db: DB) {
  const p = settings(db);
  const allowed = enabled(p) && (await getPermissionsAsync()).granted;
  const events = allowed ? plan(db, p) : [];
  const jobs = new Map<
    string,
    { body: string; trigger: NotificationTriggerInput }
  >();
  for (const e of events)
    jobs.set(e.id, {
      body: e.body,
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: new Date(e.at),
        channelId,
      },
    });
  if (allowed && p.daily) {
    const [hour, minute] = p.time.split(":").map(Number);
    jobs.set("unhaul-daily-" + p.time + "-" + p.message, {
      body: p.message,
      trigger: {
        type: SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId,
      },
    });
  }
  const pending = await getAllScheduledNotificationsAsync();
  const { missing, cancel } = changes(
    pending.map((row) => row.identifier),
    [...jobs.keys()],
    allowed && p.finish,
  );
  for (const id of cancel) await cancelScheduledNotificationAsync(id);
  for (const identifier of missing) {
    const job = jobs.get(identifier)!;
    await scheduleNotificationAsync({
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
    if (settings(db).finish && (await getPermissionsAsync()).granted)
      await scheduleNotificationAsync({
        identifier: "unhaul-achievement-" + Date.now(),
        content: {
          title: "UNHAUL.",
          body: "Challenge complete. Take a moment to notice what worked.",
        },
        trigger: {
          type: SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 2,
          channelId,
        },
      });
  } catch {
    /* In-app completion feedback remains available. */
  }
}
