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
export function preferences(store: Store) {
  return {
    async read(): Promise<Preferences> {
      const raw = await store.getItem(key);
      if (raw === null) return { complete: false, name: "", reminder: true };
      const p = JSON.parse(raw);
      if (
        typeof p?.name !== "string" ||
        typeof p.complete !== "boolean" ||
        typeof p.reminder !== "boolean"
      )
        throw Error("Invalid preferences");
      return p;
    },
    write: (p: Preferences) => store.setItem(key, JSON.stringify(p)),
  };
}
