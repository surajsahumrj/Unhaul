import { validate, authCallback } from "./auth/validation.ts";
import { friendlyAuthError } from "./auth/errors.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { accountDatabaseName, accountPreferencesKey } from "./auth/identity.ts";
import { activateSync } from "./personal/sync-schema.ts";
import { connect } from "./sqlite-test.mjs";
import { preferences } from "./storage.ts";

const userA = "123e4567-e89b-42d3-a456-426614174000";
const userB = "987e6543-e21b-43d2-b654-426614174001";

test("Guest keeps the original database and preference names", () => {
  assert.equal(accountDatabaseName(null), "unhaul.db");
  assert.equal(accountPreferencesKey(null), "unhaul.preferences.v1");
});

test("different accounts receive isolated local database and preference names", () => {
  assert.notEqual(accountDatabaseName(userA), accountDatabaseName(userB));
  assert.notEqual(accountPreferencesKey(userA), accountPreferencesKey(userB));
  assert.equal(accountDatabaseName(userA), `unhaul-${userA}.db`);
});

test("account file names reject non-UUID input", () => {
  assert.throws(() => accountDatabaseName("../unhaul.db"), /Invalid account/);
  assert.throws(() => accountPreferencesKey("other-user"), /Invalid account/);
});

test("preferences remain isolated when sharing the same backing store", async () => {
  const values = new Map();
  const store = {
    getItem: async (key) => values.get(key) ?? null,
    setItem: async (key, value) => values.set(key, value),
  };
  const guest = preferences(store, accountPreferencesKey(null));
  const a = preferences(store, accountPreferencesKey(userA), {
    complete: true,
    name: "",
    reminder: true,
  });
  const b = preferences(store, accountPreferencesKey(userB), {
    complete: true,
    name: "",
    reminder: true,
  });

  await guest.write({ complete: true, name: "Guest", reminder: false });
  await a.write({ complete: true, name: "Account A", reminder: true });

  assert.equal((await guest.read()).name, "Guest");
  assert.equal((await a.read()).name, "Account A");
  assert.equal((await b.read()).name, "");
});

test("SQLite sync migration preserves guest rows without queueing an upload", () => {
  const db = connect();
  db.runSync(
    "INSERT INTO entries(kind,name,amount,date) VALUES('income','Guest salary',2500000,'2026-01-01')",
  );
  assert.equal(db.getFirstSync("PRAGMA user_version").user_version, 5);
  assert.equal(db.getFirstSync("SELECT enabled FROM sync_state").enabled, 0);
  assert.equal(db.getFirstSync("SELECT count(*) n FROM sync_queue").n, 0);
  assert.ok(db.getFirstSync("SELECT sync_id FROM entries").sync_id);
  assert.equal(
    db.getFirstSync("SELECT name FROM entries").name,
    "Guest salary",
  );
  db.close();
});

test("sync queue records account-scoped upserts, deletes and account ownership", () => {
  const db = connect();
  db.runSync(
    "INSERT INTO entries(kind,name,amount,date) VALUES('income','Salary',2500000,'2026-01-01')",
  );
  activateSync(db, userA);
  const original = db.getFirstSync(
    "SELECT id,sync_id FROM entries WHERE name='Salary'",
  );
  const queued = db.getFirstSync(
    "SELECT operation,payload FROM sync_queue WHERE entity='entries' AND record_id=?",
    original.sync_id,
  );
  assert.equal(queued.operation, "upsert");
  assert.equal(JSON.parse(queued.payload).name, "Salary");

  db.runSync(
    "UPDATE entries SET name='Updated salary' WHERE id=?",
    original.id,
  );
  assert.equal(
    JSON.parse(
      db.getFirstSync(
        "SELECT payload FROM sync_queue WHERE entity='entries' AND record_id=?",
        original.sync_id,
      ).payload,
    ).name,
    "Updated salary",
  );
  db.runSync("DELETE FROM entries WHERE id=?", original.id);
  assert.equal(
    db.getFirstSync(
      "SELECT operation FROM sync_queue WHERE entity='entries' AND record_id=?",
      original.sync_id,
    ).operation,
    "delete",
  );
  assert.throws(() => activateSync(db, userB), /different account/);
  db.close();
});

test("account reset queues cloud deletes for parents and cascaded children", async () => {
  const { product } = await import("./pause/model.ts");
  const { reset } = await import("./personal/model.ts");
  const { options } = await import("./finance/ledger.ts");
  const db = connect();
  activateSync(db, userA);
  const want = product(
    db,
    {
      name: "Disposable test want",
      price: "100",
      urgency: "Can wait",
      urge: null,
      reason: "Synthetic audit check",
      link: "",
      motivation: options(db, "motivations")[0],
      category: options(db, "categories")[0],
    },
    undefined,
    "aGVsbG8=",
    [],
  );
  db.runSync(
    "INSERT INTO entries(kind,name,amount,date) VALUES('income','Test',1000,'2026-01-01')",
  );
  db.execSync("DELETE FROM sync_queue");
  reset(db);
  const deletes = db
    .getAllSync(
      "SELECT entity FROM sync_queue WHERE operation='delete' ORDER BY entity",
    )
    .map((r) => r.entity);
  assert.ok(want > 0);
  assert.ok(deletes.includes("wants"), deletes.join());
  assert.ok(deletes.includes("photos"), deletes.join());
  assert.ok(deletes.includes("entries"), deletes.join());
});

test("auth validates only the fields required for the current flow", () => {
  const email = "test@example.com";
  assert.deepEqual(Object.keys(validate("register", "", "", "")), [
    "email",
    "password",
    "confirmation",
  ]);
  assert.ok(validate("recovery", "a@bad..example").email);
  assert.deepEqual(validate("login", email, "short"), {});
  assert.ok(validate("register", email, "short", "short").password);
  assert.ok(validate("reset", "", "abcdefgh", "no").confirmation);
  assert.deepEqual(validate("reset", "", "abcdefgh", "abcdefgh"), {});
});

test("callbacks restrict origins and distinguish recovery from verification", () => {
  assert.equal(authCallback("https://example.org/account?code=test"), null);
  assert.equal(authCallback("unhaul://account"), null);
  assert.equal(authCallback("unhaul://account?code=test").recovery, false);
  assert.equal(
    authCallback("unhaul:///reset-password?type=recovery&token_hash=test")
      .recovery,
    true,
  );
  assert.throws(() =>
    authCallback("unhaul://account?type=recovery&token_hash=test"),
  );
  assert.throws(() =>
    authCallback("unhaul://reset-password#error=access_denied"),
  );
});

test("auth messages avoid enumeration and never echo server details", () => {
  const message = (code) =>
    friendlyAuthError({ code, message: "sensitive detail" }, "Try again.");
  assert.equal(message("user_already_exists"), message("user_not_found"));
  assert.equal(message("unexpected_failure"), "Try again.");
  assert.match(message("email_address_not_authorized"), /provider/);
  assert.match(message("email_not_confirmed"), /Verify/);
  assert.match(message("session_expired"), /expired/);
  assert.match(message("over_email_send_rate_limit"), /Too many/);
  assert.match(friendlyAuthError({ status: 503 }, ""), /temporarily/);
  assert.match(
    friendlyAuthError(Error("Network request failed"), ""),
    /offline/,
  );
});
