const accountIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function accountDatabaseName(userId: string | null) {
  if (userId === null) return "unhaul.db";
  if (!accountIdPattern.test(userId)) throw Error("Invalid account identifier");
  return `unhaul-${userId.toLowerCase()}.db`;
}

export function accountPreferencesKey(userId: string | null) {
  if (userId === null) return "unhaul.preferences.v1";
  if (!accountIdPattern.test(userId)) throw Error("Invalid account identifier");
  return `unhaul.preferences.v1.account.${userId.toLowerCase()}`;
}
