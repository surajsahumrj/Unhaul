import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const tables = {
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

function localConfig() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return {};
  return Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .flatMap((line) => {
        const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
        if (!match) return [];
        return [[match[1], match[2].replace(/^(['"])(.*)\1$/, "$2")]];
      }),
  );
}

function requireValue(value, label) {
  if (!value) throw Error(`Missing ${label}.`);
  return value;
}

function assert(condition, message) {
  if (!condition) throw Error(message);
}

async function signIn(url, key, email, password) {
  const client = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw Error(`Could not sign in test account: ${error.message}`);
  if (!data.user) throw Error("Supabase returned no authenticated test user.");
  return { client, user: data.user };
}

async function assertDeniedInsert(client, owner, table, recordId, records) {
  const foreignRecordId = `${recordId}-foreign-insert`;
  const { error } = await client.from(table).insert({
    user_id: owner.user.id,
    record_id: foreignRecordId,
    payload: {},
    modified_at: Date.now(),
    writer_id: `rls-${randomUUID()}`,
  });
  if (!error) records.push({ owner, table, recordId: foreignRecordId });
  assert(
    error?.code === "42501",
    `Expected RLS to reject a foreign insert into ${table}; got ${error?.code ?? "no error"}.`,
  );
}

async function assertForeignAccessDenied(client, owner, table, recordId, records) {
  const { data: selected, error: selectError } = await client
    .from(table)
    .select("record_id")
    .eq("user_id", owner.user.id)
    .eq("record_id", recordId);
  if (selectError) throw selectError;
  assert(selected.length === 0, `Foreign row was readable in ${table}.`);

  const { data: updated, error: updateError } = await client
    .from(table)
    .update({ payload: { changed_by_other_account: true } })
    .eq("user_id", owner.user.id)
    .eq("record_id", recordId)
    .select("record_id");
  if (updateError) throw updateError;
  assert(updated.length === 0, `Foreign row was writable in ${table}.`);

  const { data: deleted, error: deleteError } = await client
    .from(table)
    .delete()
    .eq("user_id", owner.user.id)
    .eq("record_id", recordId)
    .select("record_id");
  if (deleteError) throw deleteError;
  assert(deleted.length === 0, `Foreign row was deletable in ${table}.`);

  await assertDeniedInsert(client, owner, table, recordId, records);
}

async function assertForeignProfileDenied(client, ownerId) {
  const { data: selected, error: selectError } = await client
    .from("profiles")
    .select("id")
    .eq("id", ownerId);
  if (selectError) throw selectError;
  assert(selected.length === 0, "Another account read a private profile.");

  const { data: updated, error: updateError } = await client
    .from("profiles")
    .update({ display_name: "foreign update" })
    .eq("id", ownerId)
    .select("id");
  if (updateError) throw updateError;
  assert(updated.length === 0, "Another account changed a private profile.");

  const { data: deleted, error: deleteError } = await client
    .from("profiles")
    .delete()
    .eq("id", ownerId)
    .select("id");
  if (deleteError) throw deleteError;
  assert(deleted.length === 0, "Another account deleted a private profile.");

  const { error: insertError } = await client
    .from("profiles")
    .insert({ id: ownerId, display_name: "foreign insert" });
  assert(
    insertError?.code === "42501",
    `Expected RLS to reject a foreign profile insert; got ${insertError?.code ?? "no error"}.`,
  );
}

async function createRecords(owner, prefix, records) {
  const ids = [];
  for (const [index, [entity]] of Object.entries(tables).entries()) {
    const recordId = `${prefix}-${index}-${randomUUID()}`;
    const { error } = await owner.client.rpc("merge_unhaul_record", {
      p_entity: entity,
      p_record_id: recordId,
      p_payload: {},
      p_modified_at: Date.now() + index,
      p_writer_id: `rls-${randomUUID()}`,
      p_deleted: false,
    });
    if (error) throw Error(`Could not seed ${entity} RLS test row: ${error.message}`);
    const table = tables[entity];
    records.push({ owner, table, recordId });
    ids.push(recordId);
  }
  return ids;
}

async function testStorageIsolation(owner, other, path, storagePaths) {
  const body = new TextEncoder().encode("unhaul-private-storage-check");
  const { error: uploadError } = await owner.client.storage
    .from("unhaul-private-photos")
    .upload(path, body, { contentType: "text/plain", upsert: false });
  if (uploadError) throw Error(`Owner could not upload private test file: ${uploadError.message}`);

  const foreignPath = `${owner.user.id}/security-check/${randomUUID()}.txt`;
  storagePaths.push({ owner, path: foreignPath });
  const { error: foreignUploadError } = await other.client.storage
    .from("unhaul-private-photos")
    .upload(foreignPath, body, { contentType: "text/plain", upsert: false });
  assert(
    foreignUploadError,
    "Another account uploaded a file into a private account folder.",
  );

  const { error: updateError } = await other.client.storage
    .from("unhaul-private-photos")
    .update(path, body, { contentType: "text/plain", upsert: true });
  assert(updateError, "Another account updated a private file.");

  const { data: foreignDownload, error: downloadError } = await other.client.storage
    .from("unhaul-private-photos")
    .download(path);
  if (!downloadError) {
    if (foreignDownload) await foreignDownload.arrayBuffer();
    throw Error("Another account downloaded a private photo.");
  }

  await other.client.storage.from("unhaul-private-photos").remove([path]);
  const { data: ownerDownload, error: ownerDownloadError } = await owner.client.storage
    .from("unhaul-private-photos")
    .download(path);
  if (ownerDownloadError) throw Error("Another account changed or removed a private photo.");
  assert(
    (await ownerDownload.text()) === "unhaul-private-storage-check",
    "Private storage contents changed unexpectedly.",
  );
}

async function testDirection(
  owner,
  other,
  prefix,
  records,
  storagePaths,
  preferenceSnapshot,
) {
  const recordIds = await createRecords(owner, prefix, records);
  for (const [index, entity] of Object.keys(tables).entries()) {
    await assertForeignAccessDenied(
      other.client,
      owner,
      tables[entity],
      recordIds[index],
      records,
    );
  }

  const { data: ownProfile, error: ownProfileError } = await owner.client
    .from("profiles")
    .select("id")
    .eq("id", owner.user.id)
    .maybeSingle();
  if (ownProfileError) throw ownProfileError;
  assert(ownProfile?.id === owner.user.id, "Account profile is not readable by its owner.");

  await assertForeignProfileDenied(other.client, owner.user.id);

  const preference = {
    complete: true,
    name: "RLS test",
    reminder: false,
  };
  const { error: preferenceError } = await owner.client.rpc(
    "merge_unhaul_preferences",
    {
      p_settings: preference,
      p_modified_at: Math.max(
        Date.now() + 10_000,
        Number(preferenceSnapshot.row?.modified_at ?? 0) + 1,
      ),
      p_writer_id: `rls-${randomUUID()}`,
    },
  );
  if (preferenceError) throw preferenceError;

  const { data: foreignPreferences, error: preferencesError } = await other.client
    .from("user_preferences")
    .select("user_id")
    .eq("user_id", owner.user.id);
  if (preferencesError) throw preferencesError;
  assert(foreignPreferences.length === 0, "Another account read private preferences.");

  const { data: foreignPreferenceUpdate, error: preferenceUpdateError } =
    await other.client
      .from("user_preferences")
      .update({ settings: { changed_by_other_account: true } })
      .eq("user_id", owner.user.id)
      .select("user_id");
  if (preferenceUpdateError) throw preferenceUpdateError;
  assert(foreignPreferenceUpdate.length === 0, "Another account changed private preferences.");

  const { data: foreignPreferenceDelete, error: preferenceDeleteError } =
    await other.client
      .from("user_preferences")
      .delete()
      .eq("user_id", owner.user.id)
      .select("user_id");
  if (preferenceDeleteError) throw preferenceDeleteError;
  assert(foreignPreferenceDelete.length === 0, "Another account deleted private preferences.");

  const { error: foreignPreferenceInsertError } = await other.client
    .from("user_preferences")
    .insert({
      user_id: owner.user.id,
      settings: preference,
      modified_at: Date.now(),
      writer_id: `rls-${randomUUID()}`,
    });
  assert(
    foreignPreferenceInsertError?.code === "42501",
    `Expected RLS to reject a foreign preference insert; got ${foreignPreferenceInsertError?.code ?? "no error"}.`,
  );

  const path = `${owner.user.id}/security-check/${randomUUID()}.txt`;
  storagePaths.push({ owner, path });
  await testStorageIsolation(owner, other, path, storagePaths);
}

async function cleanup(records, storagePaths, preferenceSnapshots) {
  const failures = [];
  for (const { owner, table, recordId } of records.reverse()) {
    const { error } = await owner.client
      .from(table)
      .delete()
      .eq("user_id", owner.user.id)
      .eq("record_id", recordId);
    if (error) failures.push(`${table}/${recordId}: ${error.message}`);
  }
  for (const { owner, path } of storagePaths) {
    const { error } = await owner.client.storage
      .from("unhaul-private-photos")
      .remove([path]);
    if (error) failures.push(`storage ${path}: ${error.message}`);
  }
  for (const { owner, row } of preferenceSnapshots) {
    const request = row
      ? owner.client.from("user_preferences").upsert(row)
      : owner.client
          .from("user_preferences")
          .delete()
          .eq("user_id", owner.user.id);
    const { error } = await request;
    if (error) failures.push(`preferences ${owner.user.id}: ${error.message}`);
  }
  if (failures.length)
    throw Error(`Test cleanup needs attention: ${failures.join("; ")}`);
}

async function main() {
  const fileConfig = localConfig();
  const url = requireValue(
    process.env.EXPO_PUBLIC_SUPABASE_URL ?? fileConfig.EXPO_PUBLIC_SUPABASE_URL,
    "EXPO_PUBLIC_SUPABASE_URL",
  );
  const key = requireValue(
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      fileConfig.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  );
  assert(
    new URL(url).hostname === "qgtdomxstwnkxbmklgcp.supabase.co",
    "Refusing to test an unexpected Supabase project URL.",
  );
  assert(
    key.startsWith("sb_publishable_"),
    "Use the project's publishable key only; service-role and secret keys are refused.",
  );

  const emailA = requireValue(process.env.UNHAUL_TEST_A_EMAIL, "test account A email");
  const passwordA = requireValue(process.env.UNHAUL_TEST_A_PASSWORD, "test account A password");
  const emailB = requireValue(process.env.UNHAUL_TEST_B_EMAIL, "test account B email");
  const passwordB = requireValue(process.env.UNHAUL_TEST_B_PASSWORD, "test account B password");
  assert(emailA.toLowerCase() !== emailB.toLowerCase(), "Use two different test accounts.");

  const signedIn = [];
  const records = [];
  const storagePaths = [];
  const preferenceSnapshots = [];
  try {
    const accountA = await signIn(url, key, emailA, passwordA);
    signedIn.push(accountA);
    const accountB = await signIn(url, key, emailB, passwordB);
    signedIn.push(accountB);
    assert(accountA.user.id !== accountB.user.id, "The test accounts resolved to the same user.");

    for (const owner of [accountA, accountB]) {
      const { data: row, error } = await owner.client
        .from("user_preferences")
        .select("*")
        .eq("user_id", owner.user.id)
        .maybeSingle();
      if (error) throw error;
      preferenceSnapshots.push({ owner, row });
    }

    await testDirection(
      accountA,
      accountB,
      "rls-a",
      records,
      storagePaths,
      preferenceSnapshots[0],
    );
    await testDirection(
      accountB,
      accountA,
      "rls-b",
      records,
      storagePaths,
      preferenceSnapshots[1],
    );
    console.log("PASS: cross-account API isolation checked in both directions.");
    console.log("PASS: 16 user-owned data tables, profiles, preferences and private storage.");
  } finally {
    let cleanupError;
    try {
      await cleanup(records, storagePaths, preferenceSnapshots);
    } catch (error) {
      cleanupError = error;
    }
    for (const account of signedIn) {
      const { error } = await account.client.auth.signOut({ scope: "local" });
      if (error && !cleanupError) cleanupError = error;
    }
    if (cleanupError) throw cleanupError;
  }
}

main().catch((error) => {
  console.error("FAIL: Supabase RLS isolation was not verified.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
