import { sync } from "../personal/notifications";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useRef,
  PropsWithChildren,
} from "react";
import { AppState } from "react-native";
import * as Network from "expo-network";
import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import { Page, Copy, Action } from "../ui";
import { DB, migrate, report, localDate } from "./ledger";
import { syncAccount } from "../personal/sync";
import type { Preferences } from "../storage";

const syncDelayMs = 2000;
type CloudSyncStatus = "guest" | "idle" | "syncing" | "synced" | "error";
type State = {
  db: DB;
  revision: number;
  refresh: () => void;
  today: string;
  month: string;
  select: (m: string) => void;
  syncStatus: CloudSyncStatus;
  syncError: string | null;
  syncNow: () => void;
};
const Context = createContext<State | null>(null);
export function Finance({
  children,
  databaseName = "unhaul.db",
  userId = null,
  preferences,
  onPreferencesPulled,
}: PropsWithChildren<{
  databaseName?: string;
  userId?: string | null;
  preferences?: Preferences;
  onPreferencesPulled?: (preferences: Preferences) => void;
}>) {
  const [db, set] = useState<DB>();
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
  const [revision, bump] = useState(0);
  const [today, date] = useState(() => localDate());
  const [selected, select] = useState("");
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(
    userId ? "idle" : "guest",
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncRequest, requestSync] = useState(0);
  const retryAfter = useRef(0);
  const handledRequest = useRef(0);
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
  useEffect(() => {
    let active = true;
    let opened: SQLiteDatabase | undefined;
    const close = async (connection: SQLiteDatabase) => {
      try {
        await connection.closeAsync();
      } catch (error) {
        console.error("Could not close the local database.", error);
      }
    };
    const load = async () => {
      const connection = await openDatabaseAsync(databaseName);
      if (!active) {
        await close(connection);
        return;
      }
      try {
        migrate(connection);
      } catch (error) {
        await close(connection);
        throw error;
      }
      opened = connection;
      set(connection);
    };
    void load().catch((error: unknown) => {
      if (!active) return;
      console.error("Could not open the local database.", error);
      fail(true);
    });
    return () => {
      active = false;
      if (opened) void close(opened);
    };
  }, [attempt, databaseName]);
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
  useEffect(() => {
    if (!db || !userId || !preferences) return;
    let active = true;
    const run = (manual = false) => {
      if (!active || (!manual && Date.now() < retryAfter.current)) return;
      void Promise.resolve()
        .then(() => {
          if (active) setSyncStatus("syncing");
          return syncAccount(db, userId, preferences, onPreferencesPulled);
        })
        .then(() => {
          if (!active) return;
          retryAfter.current = 0;
          setSyncError(null);
          setSyncStatus("synced");
        })
        .catch((cause: unknown) => {
          if (!active) return;
          const code =
            cause && typeof cause === "object" && "code" in cause
              ? String(cause.code)
              : "";
          const missingSchema = ["PGRST205", "PGRST204", "PGRST202", "42P01"].includes(code);
          // Edits and reconnects must not hammer an unconfigured project.
          // Explicit Sync now always bypasses the cooldown.
          retryAfter.current = Date.now() + (missingSchema ? 15 * 60_000 : 60_000);
          setSyncError(
            missingSchema
              ? "schema-unavailable"
              : cause instanceof Error ? cause.message : "Cloud sync failed.",
          );
          setSyncStatus("error");
        });
    };
    // Batch bursts of local edits into one sync instead of a full cloud
    // round-trip per write. Foreground and reconnect events sync at once.
    const manual = handledRequest.current !== syncRequest;
    handledRequest.current = syncRequest;
    const timer = setTimeout(() => run(manual), manual ? 0 : syncDelayMs);
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") run();
    });
    const network = Network.addNetworkStateListener(
      ({ isConnected, isInternetReachable }) => {
        if (isConnected && isInternetReachable !== false) run();
      },
    );
    return () => {
      active = false;
      clearTimeout(timer);
      sub.remove();
      network.remove();
    };
  }, [
    db,
    onPreferencesPulled,
    preferences,
    revision,
    syncRequest,
    today,
    userId,
  ]);
  const syncNow = () => requestSync((current) => current + 1);
  if (!db)
    return (
      <Page full>
        {failed ? (
          <>
            <Copy>
              We couldn’t open your records on this phone. Check that the phone
              has free storage, then try again. Nothing has been deleted.
            </Copy>
            <Action
              title="Retry"
              onPress={() => {
                fail(false);
                set(undefined);
                retry((current) => current + 1);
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
        syncStatus,
        syncError,
        syncNow,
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
