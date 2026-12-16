import test from "node:test";
import assert from "node:assert/strict";
import { connect } from "./sqlite-test.mjs";
import { createSyncEngine } from "./personal/sync.ts";

const userId = "123e4567-e89b-42d3-a456-426614174000";

function compare(left, right) {
  return left.modified_at - right.modified_at ||
    left.writer_id.localeCompare(right.writer_id);
}

test("cloud preferences are applied once without triggering a repeated pull", async () => {
  const db = connect();
  const account = {
    settings: { complete: true, name: "Local", reminder: true },
    timestamp: 0,
    async read() {
      return this.settings;
    },
    async write(settings) {
      this.settings = settings;
    },
    async modifiedAt() {
      return this.timestamp;
    },
    async storeSynced(settings, timestamp) {
      this.settings = settings;
      this.timestamp = timestamp;
    },
  };
  const cloudSettings = {
    complete: true,
    name: "Cloud",
    reminder: false,
  };
  const records = new Map();
  let cloudPreferences = {
    settings: cloudSettings,
    modified_at: 1000,
    writer_id: "cloud",
  };
  const remote = {
    async fetchRecords(requestedUserId) {
      assert.equal(requestedUserId, userId);
      return [...records.values()];
    },
    async mergeRecord(record) {
      const key = `${record.entity}:${record.record_id}`;
      const current = records.get(key);
      if (!current || compare(current, record) < 0) records.set(key, record);
      return !current || compare(current, record) < 0;
    },
    async uploadPhoto() {},
    async downloadPhoto() {
      return new Uint8Array();
    },
    async removePhotos() {},
    async fetchPreferences() {
      return cloudPreferences;
    },
    async mergePreferences(settings, modifiedAt, writerId) {
      const incoming = { settings, modified_at: modifiedAt, writer_id: writerId };
      if (compare(cloudPreferences, incoming) >= 0) return false;
      cloudPreferences = incoming;
      return true;
    },
  };
  const sync = createSyncEngine(remote, () => account);
  let appliedPreferences = 0;
  const onPreferencesPulled = () => {
    appliedPreferences++;
  };

  await sync(db, userId, account.settings, onPreferencesPulled);
  assert.deepEqual(account.settings, cloudSettings);
  assert.equal(appliedPreferences, 1);

  await sync(db, userId, account.settings, onPreferencesPulled);
  assert.equal(appliedPreferences, 1);
  db.close();
});

test("remote photo restoration updates a row using its natural SQLite key", async () => {
  const db = connect();
  db.runSync(
    `INSERT INTO wants(name,price,category,motivation,reason,link,urgency,urge,
       created,updated,start,round,status)
     VALUES('Test item',100,'Other','Other reasons','','','Can wait',NULL,
       1,1,NULL,1,'Active')`,
  );
  const want = db.getFirstSync("SELECT id,sync_id FROM wants");
  db.runSync("INSERT INTO photos(want,data) VALUES(?,?)", want.id, "local");
  const previous = db.getFirstSync("SELECT sync_id FROM photos");
  const { activateSync } = await import("./personal/sync-schema.ts");
  activateSync(db, userId);
  db.runSync("DELETE FROM sync_queue");

  const record = {
    entity: "photos",
    record_id: "photo-from-cloud",
    payload: { want_sync_id: want.sync_id, data: "" },
    modified_at: 20,
    writer_id: "remote",
    deleted: false,
  };
  const remote = {
    async fetchRecords() {
      return [record];
    },
    async mergeRecord() {
      return true;
    },
    async uploadPhoto() {},
    async downloadPhoto() {
      return new Uint8Array();
    },
    async removePhotos() {},
    async fetchPreferences() {
      return null;
    },
    async mergePreferences() {
      return true;
    },
  };
  const account = {
    async modifiedAt() {
      return 0;
    },
    async storeSynced() {},
  };

  await createSyncEngine(remote, () => account)(
    db,
    userId,
    { complete: true, name: "", reminder: true },
  );
  const restored = db.getFirstSync("SELECT sync_id,data FROM photos");
  assert.notEqual(restored.sync_id, previous.sync_id);
  assert.equal(restored.sync_id, record.record_id);
  assert.equal(restored.data, "");
  db.close();
});
