export type Preferences = {
  complete: boolean;
  goals?: string;
  discreet?: boolean;
  mask?: boolean;
  name: string;
  reminder: boolean;
};
type Store = {
  getItem: (k: string) => Promise<string | null>;
  setItem: (k: string, value: string) => Promise<void>;
};
const key = "unhaul.preferences.v1";
export function preferencesKey(userId: string | null) {
  return userId ? `${key}.account.${userId.toLowerCase()}` : key;
}
export function validPreferences(value: unknown): value is Preferences {
  const p = value as Partial<Preferences> | null;
  return (
    !!p &&
    typeof p.name === "string" &&
    p.name.length <= 32 &&
    typeof p.complete === "boolean" &&
    typeof p.reminder === "boolean" &&
    (p.goals === undefined ||
      (typeof p.goals === "string" && p.goals.length <= 500)) &&
    (p.discreet === undefined || typeof p.discreet === "boolean") &&
    (p.mask === undefined || typeof p.mask === "boolean")
  );
}
export function preferences(
  store: Store,
  storageKey = key,
  initial: Preferences = { complete: false, name: "", reminder: true },
) {
  return {
    async read(): Promise<Preferences> {
      const raw = await store.getItem(storageKey);
      if (raw === null) return { ...initial };
      const p: unknown = JSON.parse(raw);
      if (!validPreferences(p)) throw Error("Invalid preferences");
      return p;
    },
    write: (p: Preferences) => store.setItem(storageKey, JSON.stringify(p)),
  };
}
