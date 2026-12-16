import type { DB } from "../finance/ledger.ts";
import type { Preferences } from "../storage.ts";
import { activateSync } from "./sync-schema.ts";

const bucket = "unhaul-private-photos";
const pageSize = 500;
const entityOrder = [
  "categories",
  "motivations",
  "budgets",
  "entries",
  "possessions",
  "challenges",
  "wants",
  "photos",
  "reflections",
  "decisions",
  "receipts",
  "actions",
  "reviews",
  "uses",
  "checkins",
  "reminders",
] as const;
type Entity = (typeof entityOrder)[number];
const remoteTables: Record<Entity, string> = {
  categories: "categories",
  motivations: "motivations",
  budgets: "budgets",
  entries: "transactions",
  wants: "pause_cart",
  photos: "pause_photos",
  reflections: "reflections",
  decisions: "purchase_decisions",
  receipts: "receipts",
  possessions: "inventory",
  actions: "sustainable_activities",
  reviews: "reviews",
  uses: "inventory_uses",
  challenges: "challenges",
  checkins: "challenge_checkins",
  reminders: "local_reminders",
};
const entityRank = new Map(entityOrder.map((entity, index) => [entity, index]));

export type CloudRecord = {
  entity: Entity;
  record_id: string;
  payload: Record<string, unknown>;
  modified_at: number;
  writer_id: string;
  deleted: boolean;
};

type QueuedRecord = {
  entity: Entity;
  record_id: string;
  operation: "upsert" | "delete";
  payload: string | null;
  modified_at: number;
  writer_id: string;
};

export type SyncRemote = {
  fetchRecords: (userId: string) => Promise<CloudRecord[]>;
  mergeRecord: (record: CloudRecord) => Promise<boolean>;
  uploadPhoto: (path: string, data: Uint8Array) => Promise<void>;
  downloadPhoto: (path: string) => Promise<Uint8Array>;
  removePhotos: (paths: string[]) => Promise<void>;
  fetchPreferences: (userId: string) => Promise<{
    settings: Preferences;
    modified_at: number;
    writer_id: string;
  } | null>;
  mergePreferences: (
    settings: Preferences,
    modifiedAt: number,
    writerId: string,
  ) => Promise<boolean>;
};

export type SyncResult = {
  uploaded: number;
  downloaded: number;
  syncedAt: number;
};

type LocalPreferences = {
  modifiedAt: () => Promise<number>;
  storeSynced: (settings: Preferences, timestamp: number) => Promise<void>;
};
type PreferencesProvider = (userId: string) => LocalPreferences;

const locks = new Map<string, Promise<SyncResult>>();

async function configuredSupabase() {
  const { supabase } = await import("../auth/supabase.ts");
  if (!supabase) throw Error("Cloud sync is not configured in this build.");
  return supabase;
}

function compareVersion(
  left: { modified_at: number; writer_id: string },
  right: { modified_at: number; writer_id: string },
) {
  if (left.modified_at !== right.modified_at)
    return left.modified_at - right.modified_at;
  return left.writer_id.localeCompare(right.writer_id);
}

function samePreferences(left: Preferences, right: Preferences) {
  return (
    left.complete === right.complete &&
    left.name === right.name &&
    left.reminder === right.reminder &&
    left.goals === right.goals &&
    left.discreet === right.discreet &&
    left.mask === right.mask
  );
}

function recordKey(entity: string, recordId: string) {
  return `${entity}\u0000${recordId}`;
}

function base64ToBytes(value: string) {
  const encoded = value.replace(/\s/g, "");
  if (
    encoded.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)
  )
    throw Error("A stored photo is not valid base64.");
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const padding = encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0;
  const output = new Uint8Array((encoded.length / 4) * 3 - padding);
  let buffer = 0;
  let bits = 0;
  let offset = 0;
  for (const character of encoded.replace(/=+$/, "")) {
    buffer = (buffer << 6) | alphabet.indexOf(character);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      output[offset++] = (buffer >> bits) & 255;
      buffer &= (1 << bits) - 1;
    }
  }
  return output;
}

function bytesToBase64(bytes: Uint8Array) {
  const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let output = "";
  for (let index = 0; index < bytes.length; index += 3) {
    const remaining = bytes.length - index;
    const value =
      (bytes[index] << 16) |
      ((remaining > 1 ? bytes[index + 1] : 0) << 8) |
      (remaining > 2 ? bytes[index + 2] : 0);
    output += alphabet[(value >> 18) & 63];
    output += alphabet[(value >> 12) & 63];
    output += remaining > 1 ? alphabet[(value >> 6) & 63] : "=";
    output += remaining > 2 ? alphabet[value & 63] : "=";
  }
  return output;
}

function photoPath(entity: Entity, payload: Record<string, unknown>) {
  if (entity === "photos")
    return typeof payload.storage_path === "string"
      ? payload.storage_path
      : "";
  if (entity === "possessions" || entity === "actions")
    return typeof payload.photo_path === "string" ? payload.photo_path : "";
  return "";
}

async function uploadMedia(
  remote: SyncRemote,
  userId: string,
  record: QueuedRecord,
  payload: Record<string, unknown>,
): Promise<{ payload: Record<string, unknown>; path: string }> {
  const imageField = record.entity === "photos" ? "data" : "photo";
  if (
    record.entity !== "photos" &&
    record.entity !== "possessions" &&
    record.entity !== "actions"
  )
    return { payload, path: "" };
  const base64 = payload[imageField];
  if (typeof base64 !== "string")
    throw Error(`Missing image data for ${record.entity} ${record.record_id}.`);
  const versionPath = base64
    ? `${userId}/${record.entity}/${encodeURIComponent(record.record_id)}/${record.modified_at}-${record.writer_id}.jpg`
    : "";
  if (versionPath)
    await remote.uploadPhoto(versionPath, base64ToBytes(base64));
  const sanitized = { ...payload, [imageField]: "" };
  if (record.entity === "photos")
    sanitized.storage_path = versionPath;
  else sanitized.photo_path = versionPath;
  return { payload: sanitized, path: versionPath };
}

async function restoreMedia(
  remote: SyncRemote,
  entity: Entity,
  payload: Record<string, unknown>,
) {
  const path = photoPath(entity, payload);
  if (!path) {
    if (entity === "photos") payload.data = "";
    else if (entity === "possessions" || entity === "actions")
      payload.photo = "";
    return payload;
  }
  const bytes = await remote.downloadPhoto(path);
  const base64 = bytesToBase64(bytes);
  if (base64.length > 1_200_000)
    throw Error("A synced photo exceeds the app's local size limit.");
  if (entity === "photos") {
    payload.data = base64;
    delete payload.storage_path;
  } else {
    payload.photo = base64;
    delete payload.photo_path;
  }
  return payload;
}

function valueString(payload: Record<string, unknown>, key: string) {
  const value = payload[key];
  if (typeof value !== "string")
    throw Error(`Cloud record is missing text field '${key}'.`);
  return value;
}

function valueNumber(payload: Record<string, unknown>, key: string) {
  const value = payload[key];
  if (typeof value !== "number" || !Number.isSafeInteger(value))
    throw Error(`Cloud record is missing integer field '${key}'.`);
  return value;
}

function nullableString(payload: Record<string, unknown>, key: string) {
  const value = payload[key];
  if (value === null || value === undefined) return null;
  if (typeof value !== "string")
    throw Error(`Cloud record has an invalid '${key}' field.`);
  return value;
}

function nullableNumber(payload: Record<string, unknown>, key: string) {
  const value = payload[key];
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value))
    throw Error(`Cloud record has an invalid '${key}' field.`);
  return value;
}

function localId(db: DB, table: string, syncId: string | null) {
  if (!syncId) return null;
  const row = db.getFirstSync<{ id: number }>(
    `SELECT id FROM ${table} WHERE sync_id=?`,
    syncId,
  );
  return row?.id ?? null;
}

function requiredLocalId(db: DB, table: string, key: string) {
  const id = localId(db, table, key);
  if (id === null)
    throw Error(`A synced ${table} relationship is not available yet.`);
  return id;
}

function upsertLocal(
  db: DB,
  table: string,
  syncId: string,
  columns: string[],
  values: (string | number | null)[],
) {
  const allColumns = [...columns, "sync_id"];
  const placeholders = allColumns.map(() => "?").join(",");
  const updates = [...columns, "sync_id"].map(
    (column) => `${column}=excluded.${column}`,
  );
  db.runSync(
    `INSERT INTO ${table}(${allColumns.join(",")}) VALUES(${placeholders})
     ON CONFLICT DO UPDATE SET ${updates.join(",")}`,
    ...values,
    syncId,
  );
}

function applyUpsert(db: DB, entity: Entity, record: CloudRecord) {
  const p = record.payload;
  switch (entity) {
    case "categories":
      upsertLocal(
        db,
        "categories",
        record.record_id,
        ["name", "created"],
        [valueString(p, "name"), nullableString(p, "created")],
      );
      return;
    case "motivations":
      upsertLocal(
        db,
        "motivations",
        record.record_id,
        ["name", "created"],
        [valueString(p, "name"), nullableString(p, "created")],
      );
      return;
    case "budgets":
      upsertLocal(
        db,
        "budgets",
        record.record_id,
        ["month", "amount", "created", "updated"],
        [
          valueString(p, "month"),
          valueNumber(p, "amount"),
          nullableString(p, "created"),
          nullableString(p, "updated"),
        ],
      );
      return;
    case "entries":
      upsertLocal(
        db,
        "entries",
        record.record_id,
        [
          "kind",
          "name",
          "amount",
          "date",
          "category",
          "motivation",
          "classification",
          "method",
          "notes",
          "created",
          "updated",
        ],
        [
          valueString(p, "kind"),
          valueString(p, "name"),
          valueNumber(p, "amount"),
          valueString(p, "date"),
          nullableString(p, "category"),
          nullableString(p, "motivation"),
          nullableString(p, "classification"),
          nullableString(p, "method"),
          valueString(p, "notes"),
          nullableString(p, "created"),
          nullableString(p, "updated"),
        ],
      );
      return;
    case "wants": {
      const expenseSyncId = nullableString(p, "expense_sync_id");
      const alternativeSyncId = nullableString(p, "alternative_sync_id");
      upsertLocal(
        db,
        "wants",
        record.record_id,
        [
          "name",
          "price",
          "category",
          "motivation",
          "reason",
          "link",
          "urgency",
          "urge",
          "created",
          "updated",
          "start",
          "round",
          "status",
          "expense",
          "alternative",
        ],
        [
          valueString(p, "name"),
          valueNumber(p, "price"),
          valueString(p, "category"),
          valueString(p, "motivation"),
          valueString(p, "reason"),
          valueString(p, "link"),
          valueString(p, "urgency"),
          nullableNumber(p, "urge"),
          valueNumber(p, "created"),
          valueNumber(p, "updated"),
          nullableNumber(p, "start"),
          valueNumber(p, "round"),
          valueString(p, "status"),
          localId(db, "entries", expenseSyncId),
          localId(db, "possessions", alternativeSyncId),
        ],
      );
      return;
    }
    case "photos":
      upsertLocal(
        db,
        "photos",
        record.record_id,
        ["want", "data"],
        [
          requiredLocalId(
            db,
            "wants",
            valueString(p, "want_sync_id"),
          ),
          valueString(p, "data"),
        ],
      );
      return;
    case "reflections":
      upsertLocal(
        db,
        "reflections",
        record.record_id,
        ["want", "round", "step", "response", "at"],
        [
          requiredLocalId(
            db,
            "wants",
            valueString(p, "want_sync_id"),
          ),
          valueNumber(p, "round"),
          valueString(p, "step"),
          valueString(p, "response"),
          valueNumber(p, "at"),
        ],
      );
      return;
    case "decisions":
      upsertLocal(
        db,
        "decisions",
        record.record_id,
        ["want", "round", "start", "choice", "at", "urge", "early"],
        [
          requiredLocalId(
            db,
            "wants",
            valueString(p, "want_sync_id"),
          ),
          valueNumber(p, "round"),
          nullableNumber(p, "start"),
          valueString(p, "choice"),
          valueNumber(p, "at"),
          nullableNumber(p, "urge"),
          valueNumber(p, "early"),
        ],
      );
      return;
    case "receipts":
      upsertLocal(
        db,
        "receipts",
        record.record_id,
        ["created", "snapshot"],
        [valueNumber(p, "created"), valueString(p, "snapshot")],
      );
      return;
    case "possessions":
      upsertLocal(
        db,
        "possessions",
        record.record_id,
        [
          "name",
          "created",
          "category",
          "condition",
          "purchased",
          "cost",
          "photo",
          "updated",
        ],
        [
          valueString(p, "name"),
          valueNumber(p, "created"),
          valueString(p, "category"),
          valueString(p, "condition"),
          nullableString(p, "purchased"),
          nullableNumber(p, "cost"),
          valueString(p, "photo"),
          nullableNumber(p, "updated"),
        ],
      );
      return;
    case "actions":
      upsertLocal(
        db,
        "actions",
        record.record_id,
        ["kind", "item", "notes", "date", "photo", "created"],
        [
          valueString(p, "kind"),
          valueString(p, "item"),
          valueString(p, "notes"),
          valueString(p, "date"),
          valueString(p, "photo"),
          valueNumber(p, "created"),
        ],
      );
      return;
    case "reviews":
      upsertLocal(
        db,
        "reviews",
        record.record_id,
        ["entry", "days", "answers", "created"],
        [
          requiredLocalId(
            db,
            "entries",
            valueString(p, "entry_sync_id"),
          ),
          valueNumber(p, "days"),
          valueString(p, "answers"),
          valueNumber(p, "created"),
        ],
      );
      return;
    case "uses":
      upsertLocal(
        db,
        "uses",
        record.record_id,
        ["item", "day", "created"],
        [
          requiredLocalId(
            db,
            "possessions",
            valueString(p, "item_sync_id"),
          ),
          valueString(p, "day"),
          valueNumber(p, "created"),
        ],
      );
      return;
    case "challenges":
      upsertLocal(
        db,
        "challenges",
        record.record_id,
        ["title", "started", "finished", "ended"],
        [
          valueString(p, "title"),
          valueNumber(p, "started"),
          nullableNumber(p, "finished"),
          nullableNumber(p, "ended"),
        ],
      );
      return;
    case "checkins":
      upsertLocal(
        db,
        "checkins",
        record.record_id,
        ["challenge", "step", "day", "note", "created"],
        [
          requiredLocalId(
            db,
            "challenges",
            valueString(p, "challenge_sync_id"),
          ),
          valueNumber(p, "step"),
          valueString(p, "day"),
          valueString(p, "note"),
          valueNumber(p, "created"),
        ],
      );
      return;
    case "reminders":
      upsertLocal(
        db,
        "reminders",
        record.record_id,
        ["id", "settings"],
        [1, valueString(p, "settings")],
      );
  }
}

function deleteLocal(db: DB, entity: Entity, recordId: string) {
  const table: Record<Entity, string> = {
    categories: "categories",
    motivations: "motivations",
    budgets: "budgets",
    entries: "entries",
    wants: "wants",
    photos: "photos",
    reflections: "reflections",
    decisions: "decisions",
    receipts: "receipts",
    possessions: "possessions",
    actions: "actions",
    reviews: "reviews",
    uses: "uses",
    challenges: "challenges",
    checkins: "checkins",
    reminders: "reminders",
  };
  db.runSync(`DELETE FROM ${table[entity]} WHERE sync_id=?`, recordId);
}

function rememberVersion(db: DB, record: CloudRecord) {
  db.runSync(
    `INSERT INTO sync_versions(entity,record_id,modified_at,writer_id)
     VALUES(?,?,?,?)
     ON CONFLICT(entity,record_id) DO UPDATE SET
       modified_at=excluded.modified_at,writer_id=excluded.writer_id`,
    record.entity,
    record.record_id,
    record.modified_at,
    record.writer_id,
  );
}

function clearQueueIfCurrent(db: DB, record: QueuedRecord) {
  db.runSync(
    `DELETE FROM sync_queue
     WHERE entity=? AND record_id=? AND modified_at=? AND writer_id=?`,
    record.entity,
    record.record_id,
    record.modified_at,
    record.writer_id,
  );
}

function sortForPush(left: QueuedRecord, right: QueuedRecord) {
  if (left.operation !== right.operation)
    return left.operation === "upsert" ? -1 : 1;
  const rank =
    (entityRank.get(left.entity) ?? 0) -
    (entityRank.get(right.entity) ?? 0);
  return left.operation === "delete" ? -rank : rank;
}

function sortForPull(left: CloudRecord, right: CloudRecord) {
  if (left.deleted !== right.deleted) return left.deleted ? 1 : -1;
  const rank =
    (entityRank.get(left.entity) ?? 0) -
    (entityRank.get(right.entity) ?? 0);
  return left.deleted ? -rank : rank;
}

async function applyRemote(db: DB, remote: SyncRemote, record: CloudRecord) {
  db.withTransactionSync(() => {
    db.runSync("UPDATE sync_state SET suppress=1 WHERE id=1");
    if (record.deleted) deleteLocal(db, record.entity, record.record_id);
    else applyUpsert(db, record.entity, record);
    rememberVersion(db, record);
    const local = db.getFirstSync<QueuedRecord>(
      `SELECT entity,record_id,operation,payload,modified_at,writer_id
       FROM sync_queue WHERE entity=? AND record_id=?`,
      record.entity,
      record.record_id,
    );
    if (!local || compareVersion(record, local) >= 0)
      db.runSync(
        "DELETE FROM sync_queue WHERE entity=? AND record_id=?",
        record.entity,
        record.record_id,
      );
    db.runSync("UPDATE sync_state SET suppress=0 WHERE id=1");
  });
}

async function syncPreferences(
  db: DB,
  remote: SyncRemote,
  userId: string,
  settings: Preferences,
  getPreferences?: PreferencesProvider,
): Promise<{ settings: Preferences; pulled: boolean }> {
  const local = getPreferences
    ? getPreferences(userId)
    : (await import("../preferences.ts")).accountPreferences(userId);
  const state = db.getFirstSync<{ device_id: string }>(
    "SELECT device_id FROM sync_state WHERE id=1",
  );
  if (!state?.device_id) throw Error("Local device sync identity is missing.");
  const localModifiedAt = await local.modifiedAt();
  const cloud = await remote.fetchPreferences(userId);

  if (!cloud) {
    const modifiedAt = localModifiedAt || Date.now();
    const accepted = await remote.mergePreferences(
      settings,
      modifiedAt,
      state.device_id,
    );
    if (!accepted) {
      const latest = await remote.fetchPreferences(userId);
      if (!latest) throw Error("Could not read the saved account preferences.");
      await local.storeSynced(latest.settings, latest.modified_at);
      return {
        settings: latest.settings,
        pulled: !samePreferences(settings, latest.settings),
      };
    }
    await local.storeSynced(settings, modifiedAt);
    return { settings, pulled: false };
  }

  const localWins =
    localModifiedAt > 0 &&
    compareVersion(
      { modified_at: localModifiedAt, writer_id: state.device_id },
      cloud,
    ) > 0;
  if (!localWins) {
    await local.storeSynced(cloud.settings, cloud.modified_at);
    return {
      settings: cloud.settings,
      pulled: !samePreferences(settings, cloud.settings),
    };
  }

  const accepted = await remote.mergePreferences(
    settings,
    localModifiedAt,
    state.device_id,
  );
  if (accepted) {
    await local.storeSynced(settings, localModifiedAt);
    return { settings, pulled: false };
  }
  const latest = await remote.fetchPreferences(userId);
  if (!latest) throw Error("Could not resolve account preference changes.");
  await local.storeSynced(latest.settings, latest.modified_at);
  return {
    settings: latest.settings,
    pulled: !samePreferences(settings, latest.settings),
  };
}

export function createSyncEngine(
  remote: SyncRemote,
  getPreferences?: PreferencesProvider,
) {
  return async function syncAccount(
    db: DB,
    userId: string,
    settings: Preferences,
    onPreferencesPulled?: (settings: Preferences) => void,
  ): Promise<SyncResult> {
    const existing = locks.get(userId);
    if (existing) return existing;
    const operation = (async () => {
      activateSync(db, userId);
      const localQueue = db.getAllSync<QueuedRecord>(
        `SELECT entity,record_id,operation,payload,modified_at,writer_id
         FROM sync_queue ORDER BY modified_at,entity,record_id`,
      );
      const before = await remote.fetchRecords(userId);
      const byId = new Map(
        before.map((record) => [recordKey(record.entity, record.record_id), record]),
      );
      let uploaded = 0;
      for (const queued of localQueue.sort(sortForPush)) {
        const cloud = byId.get(recordKey(queued.entity, queued.record_id));
        if (
          cloud &&
          compareVersion(cloud, queued) > 0
        )
          continue;
        const oldPath = cloud ? photoPath(queued.entity, cloud.payload) : "";
        let payload: Record<string, unknown> = {};
        let newPath = "";
        if (queued.operation === "upsert") {
          if (!queued.payload)
            throw Error("A queued record is missing its local snapshot.");
          const parsed: unknown = JSON.parse(queued.payload);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
            throw Error("A queued sync payload is invalid.");
          const media = await uploadMedia(
            remote,
            userId,
            queued,
            parsed as Record<string, unknown>,
          );
          payload = media.payload;
          newPath = media.path;
        }
        const record: CloudRecord = {
          entity: queued.entity,
          record_id: queued.record_id,
          payload,
          modified_at: queued.modified_at,
          writer_id: queued.writer_id,
          deleted: queued.operation === "delete",
        };
        const accepted = await remote.mergeRecord(record);
        if (accepted) {
          db.withTransactionSync(() => {
            rememberVersion(db, record);
            clearQueueIfCurrent(db, queued);
          });
          uploaded++;
          if (oldPath && oldPath !== newPath)
            await remote.removePhotos([oldPath]);
        } else if (newPath) {
          await remote.removePhotos([newPath]);
        }
      }

      const latestRecords = (await remote.fetchRecords(userId)).sort(sortForPull);
      let downloaded = 0;
      for (const cloud of latestRecords) {
        const version = db.getFirstSync<{
          modified_at: number;
          writer_id: string;
        }>(
          "SELECT modified_at,writer_id FROM sync_versions WHERE entity=? AND record_id=?",
          cloud.entity,
          cloud.record_id,
        );
        const local = db.getFirstSync<QueuedRecord>(
          `SELECT entity,record_id,operation,payload,modified_at,writer_id
           FROM sync_queue WHERE entity=? AND record_id=?`,
          cloud.entity,
          cloud.record_id,
        );
        if (local && compareVersion(local, cloud) > 0) continue;
        if (version && compareVersion(cloud, version) <= 0) {
          if (local && compareVersion(cloud, local) >= 0)
            clearQueueIfCurrent(db, local);
          continue;
        }
        if (!cloud.deleted) {
          await restoreMedia(remote, cloud.entity, cloud.payload);
        }
        await applyRemote(db, remote, cloud);
        downloaded++;
      }

      const syncedAt = Date.now();
      db.runSync("UPDATE sync_state SET last_sync_at=? WHERE id=1", syncedAt);
      const syncedPreferences = await syncPreferences(
        db,
        remote,
        userId,
        settings,
        getPreferences,
      );
      if (syncedPreferences.pulled)
        onPreferencesPulled?.(syncedPreferences.settings);
      return { uploaded, downloaded, syncedAt };
    })();
    locks.set(userId, operation);
    try {
      return await operation;
    } finally {
      if (locks.get(userId) === operation) locks.delete(userId);
    }
  };
}

async function fetchRemoteRecords(userId: string): Promise<CloudRecord[]> {
  const client = await configuredSupabase();
  const records = await Promise.all(
    entityOrder.map(async (entity) => {
      const table = remoteTables[entity];
      const rows: CloudRecord[] = [];
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await client
          .from(table)
          .select("record_id,payload,modified_at,writer_id,deleted")
          .eq("user_id", userId)
          .order("record_id")
          .range(offset, offset + pageSize - 1);
        if (error) throw error;
        for (const row of data ?? []) {
          if (
            typeof row.record_id !== "string" ||
            typeof row.modified_at !== "number" ||
            typeof row.writer_id !== "string" ||
            typeof row.deleted !== "boolean" ||
            !row.payload ||
            typeof row.payload !== "object" ||
            Array.isArray(row.payload)
          )
            throw Error(`The cloud ${entity} response is malformed.`);
          rows.push({
            entity,
            record_id: row.record_id,
            payload: row.payload as Record<string, unknown>,
            modified_at: row.modified_at,
            writer_id: row.writer_id,
            deleted: row.deleted,
          });
        }
        if ((data?.length ?? 0) < pageSize) break;
      }
      return rows;
    }),
  );
  return records.flat();
}

const supabaseRemote: SyncRemote = {
  async fetchRecords(userId) {
    return fetchRemoteRecords(userId);
  },
  async mergeRecord(record) {
    const client = await configuredSupabase();
    const { data, error } = await client.rpc("merge_unhaul_record", {
      p_entity: record.entity,
      p_record_id: record.record_id,
      p_payload: record.payload,
      p_modified_at: record.modified_at,
      p_writer_id: record.writer_id,
      p_deleted: record.deleted,
    });
    if (error) throw error;
    if (typeof data !== "boolean")
      throw Error("The cloud sync service returned an invalid result.");
    return data;
  },
  async uploadPhoto(path, data) {
    const client = await configuredSupabase();
    const { error } = await client.storage
      .from(bucket)
      .upload(path, data, { contentType: "image/jpeg", upsert: true });
    if (error) throw error;
  },
  async downloadPhoto(path) {
    const client = await configuredSupabase();
    const { data, error } = await client.storage.from(bucket).download(path);
    if (error) throw error;
    return new Uint8Array(await data.arrayBuffer());
  },
  async removePhotos(paths) {
    const client = await configuredSupabase();
    if (!paths.length) return;
    const { error } = await client.storage.from(bucket).remove(paths);
    if (error) throw error;
  },
  async fetchPreferences(userId) {
    const client = await configuredSupabase();
    const { data, error } = await client
      .from("user_preferences")
      .select("settings,modified_at,writer_id")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    if (
      !data.settings ||
      typeof data.settings !== "object" ||
      Array.isArray(data.settings) ||
      typeof data.modified_at !== "number" ||
      typeof data.writer_id !== "string"
    )
      throw Error("The cloud preferences response is malformed.");
    return {
      settings: data.settings as Preferences,
      modified_at: data.modified_at,
      writer_id: data.writer_id,
    };
  },
  async mergePreferences(settings, modifiedAt, writerId) {
    const client = await configuredSupabase();
    const { data, error } = await client.rpc("merge_unhaul_preferences", {
      p_settings: settings,
      p_modified_at: modifiedAt,
      p_writer_id: writerId,
    });
    if (error) throw error;
    if (typeof data !== "boolean")
      throw Error("The cloud preferences service returned an invalid result.");
    return data;
  },
};

export const syncAccount = createSyncEngine(supabaseRemote);

export function bytesAsBase64(bytes: Uint8Array) {
  return bytesToBase64(bytes);
}

export function base64AsBytes(value: string) {
  return base64ToBytes(value);
}
