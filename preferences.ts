import { createContext, useContext } from "react";
import Storage from "@react-native-async-storage/async-storage";
import { preferences, type Preferences } from "./storage";
export type { Preferences } from "./storage";
export const { read, write } = preferences(Storage);
export const Context = createContext<{
  prefs: Preferences;
  save: (p: Preferences) => Promise<void>;
  busy: boolean;
} | null>(null);
export function usePrefs() {
  return useContext(Context)!;
}
