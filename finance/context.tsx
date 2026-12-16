import { sync } from "../personal/notifications";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  PropsWithChildren,
} from "react";
import { AppState } from "react-native";
import { openDatabaseAsync } from "expo-sqlite";
import { Page, Copy, Action } from "../ui";
import { DB, migrate, report, localDate } from "./ledger";

type State = {
  db: DB;
  revision: number;
  refresh: () => void;
  today: string;
  month: string;
  select: (m: string) => void;
};
const Context = createContext<State | null>(null);
export function Finance({ children }: PropsWithChildren) {
  const [db, set] = useState<DB>();
  const [failed, fail] = useState(false);
  const [revision, bump] = useState(0);
  const [today, date] = useState(() => localDate());
  const [selected, select] = useState("");
  useEffect(() => {
    function tick() {
      date(localDate());
    }
    const timer = setInterval(tick, 30000);
    const listener = AppState.addEventListener("change", tick);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  function load() {
    openDatabaseAsync("unhaul.db")
      .then((connection) => {
        migrate(connection);
        set(connection);
      })
      .catch(() => fail(true));
  }
  useEffect(load, []);
  useEffect(() => {
    if (!db) return;
    const schedule = () => {
      void sync(db).catch(() => {});
    };
    schedule();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") schedule();
    });
    return () => sub.remove();
  }, [db, revision, today]);
  if (!db)
    return (
      <Page full>
        {failed ? (
          <>
            <Copy>
              Unable to open local records. Check storage and app version.
            </Copy>
            <Action
              title="Retry"
              onPress={() => {
                fail(false);
                load();
              }}
            />
          </>
        ) : (
          <Copy>Opening your records…</Copy>
        )}
      </Page>
    );
  return (
    <Context.Provider
      value={{
        db,
        revision,
        refresh: () => bump((v) => v + 1),
        today,
        month: selected || today.slice(0, 7),
        select,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useFinance() {
  return useContext(Context)!;
}
export function useReport(month: string) {
  const state = useFinance();
  return useMemo(() => report(state.db, month), [state, month]);
}
