import { createContext, useContext } from "react";
import Storage from "@react-native-async-storage/async-storage";
import {
  preferences,
  preferencesKey,
  type Preferences,
  validPreferences,
} from "./storage";
export type { Preferences } from "./storage";
export const { read, write } = preferences(Storage);
export function accountPreferences(userId: string | null) {
  const local = preferences(
    Storage,
    preferencesKey(userId),
    userId
      ? { complete: true, name: "", reminder: true }
      : { complete: false, name: "", reminder: true },
  );
  const modifiedKey = userId
    ? `unhaul.preferences.sync.${userId.toLowerCase()}`
    : null;
  async function modifiedAt() {
    if (!modifiedKey) return 0;
    const raw = await Storage.getItem(modifiedKey);
    if (raw === null) return 0;
    const timestamp = Number(raw);
    if (!Number.isSafeInteger(timestamp) || timestamp < 0)
      throw Error("Invalid preference sync metadata");
    return timestamp;
  }
  return {
    read: local.read,
    async write(value: Preferences) {
      await local.write(value);
      if (modifiedKey)
        await Storage.setItem(
          modifiedKey,
          String(Math.max(Date.now(), (await modifiedAt()) + 1)),
        );
    },
    async modifiedAt() {
      return modifiedAt();
    },
    async storeSynced(value: Preferences, timestamp: number) {
      if (!validPreferences(value)) throw Error("Invalid synced preferences");
      if (!Number.isSafeInteger(timestamp) || timestamp < 0)
        throw Error("Invalid synced preference timestamp");
      await local.write(value);
      if (modifiedKey)
        await Storage.setItem(modifiedKey, String(timestamp));
    },
  };
}
export const Context = createContext<{
  prefs: Preferences;
  save: (p: Preferences) => Promise<void>;
  busy: boolean;
} | null>(null);
export function usePrefs() {
  return useContext(Context)!;
}
