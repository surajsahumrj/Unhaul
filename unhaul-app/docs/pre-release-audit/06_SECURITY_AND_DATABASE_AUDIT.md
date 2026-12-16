# 06 · Security, authentication and database audit

> **Status of cloud verification: BLOCKED.** No `.env.local`, Supabase credentials or test accounts were available in the audit environment. Everything below about Supabase is a **code and SQL review**, not a live test. Cloud sign-in, sign-up, password reset, sync and RLS isolation are **not verified** and must not be described as working until the steps in §7 pass.

## 1. Secrets
| Check | Result |
|---|---|
| Source tree (`git ls-files`) searched for JWTs, `service_role`, `sb_secret_`, passwords, private keys | None found |
| `.env.example` | Placeholders only: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| `.gitignore` | Ignores `.env*.local` and other local env files |
| Android production bundle (`expo export --platform android`, Hermes 4.0 MB) string scan | No JWT, no service-role key, no admin/dev-clock text. `supabase.co`, `sb_secret` and `localhost:8081` appear only as library constants/guards inside supabase-js / Expo |
| Keys shipped in the APK | Only the public URL and **publishable** key (by design, protected by RLS). They must come from the EAS "preview" environment; they were not set in this export, so the audit build had cloud features disabled |

The publishable key is public by design; data protection depends entirely on the RLS policies below being applied to the live project.

## 2. Authentication (client)
- Plain `@supabase/supabase-js` in React Native, **PKCE** flow, `detectSessionInUrl: false`, auto refresh on, session persisted through **expo-secure-store** (Android Keystore-backed). No Next.js / SSR auth code anywhere.
- Passwords are sent only to Supabase Auth over HTTPS and are never written to SQLite, AsyncStorage, logs or exports.
- Guest mode never creates a Supabase client session and never queues uploads.
- Each account UUID maps to its own SQLite file `unhaul-<uuid>.db` and preference key; UUID format is validated (test: non-UUID input rejected). Guest keeps `unhaul.db`.
- Errors shown to users are mapped by `auth/errors.ts`; raw server messages are no longer displayed.
- Manifest: `allowBackup="false"` and SecureStore backup exclusion rules, so session tokens are not copied by Android Auto Backup.

**Open items:** SecureStore logs a warning for values over 2048 bytes (a Supabase session can exceed this; Android stores it anyway). The password-recovery deep link (`unhaul://reset-password`) must be tested on a device.

## 3. Database (server, from `supabase/migrations/20261216000000_unhaul_cloud_sync.sql`)
| Control | Finding |
|---|---|
| RLS enabled | On `profiles`, `user_preferences` and all 16 synced tables |
| Policies | Separate SELECT / INSERT / UPDATE / DELETE policies `TO authenticated` with `user_id = (SELECT auth.uid())` (UPDATE has both USING and WITH CHECK). The sub-select form is the recommended, index-friendly pattern |
| Grants | `authenticated` only; nothing granted to `anon` |
| `merge_unhaul_record`, `merge_unhaul_preferences` | `SECURITY INVOKER` (RLS still applies), `search_path = ''`, refuse unauthenticated callers, map entity names through a fixed allow-list (no caller-supplied table names), validate ID length, timestamp, writer ID and payload type. `EXECUTE` revoked from `PUBLIC, anon` |
| `create_unhaul_profile` trigger | `SECURITY DEFINER` with `search_path = ''`, only inserts the new user's own profile row; `EXECUTE` revoked from all client roles |
| Indexes | `(user_id, modified_at)` on every synced table for incremental pulls |
| Storage | Bucket `unhaul-private-photos` forced `public = false`; object policies require the first folder to equal `auth.uid()` for select/insert/update/delete |

**Recommendation (not applied, needs project owner):** set `file_size_limit` (e.g. 2 MB) and `allowed_mime_types` (`image/jpeg`, `image/png`) on the bucket. The app already rejects images whose base64 exceeds 1.2 MB, but the server should enforce it too.

No policy was weakened. The migration was not run against any database from this environment.

## 4. Local database
- expo-sqlite, synchronous API, `PRAGMA foreign_keys` on, transactional migrations v1 → v5 tracked by `user_version`; repeat migration is a no-op (tested).
- All queries parameterised; the only dynamic identifiers come from fixed internal table lists.
- v5 adds `sync_id` on every table, an offline change queue filled by SQL triggers, tombstones, conflict versions and an owner lock so one account's database can never upload as another.
- Conflict rule: last writer wins on `(modified_at, writer_id)`, identical on device and server.
- Remote pulls run with trigger suppression (no echo uploads; tested).
- Export (`Privacy → Export`) streams every table to a user-chosen folder as **unencrypted JSON**; the UI says so explicitly. Export now reports `schema: 5`.
- Erase: Guest erase deletes local data and returns to onboarding (flow-tested). Signed-in erase deletes local rows through the sync triggers, which queue a cloud delete for every row, including children removed by foreign-key cascade (new test `account reset queues cloud deletes for parents and cascaded children`: wants, photos and entries all queued). The cloud copy is therefore removed on the next successful sync; the dialog now states this. The server-side deletion itself is unverified (BLOCKED, §7).

## 5. Privacy
- No analytics, ads, crash reporting or third-party trackers in dependencies.
- Network use: Supabase only, and only when signed in; the app works fully offline as Guest.
- Permissions in the generated manifest: `INTERNET`, `VIBRATE`; `POST_NOTIFICATIONS` merged from expo-notifications (asked at runtime only when reminders are enabled). `CAMERA`, `RECORD_AUDIO`, `READ/WRITE_EXTERNAL_STORAGE` and `SYSTEM_ALERT_WINDOW` are explicitly **removed**. The photo picker uses the system picker (no storage permission).
- Receipt sharing is explicit (user picks the destination); names, amounts and date can be hidden before capture (flow-tested: hidden names show "Item 1", real name absent).
- Privacy copy corrected so it is true for both Guest and account users (finding H-1).

## 6. Dependency audit
`npm audit` (run without `--force`): **6 moderate, 0 high, 0 critical**.
| Package | Path | Exposure |
|---|---|---|
| css-what / css-select | via react-native-svg 15.16 | Only parses CSS in SVG strings; the app renders only bundled icon fonts and its own markup, no untrusted SVG. Low practical risk |
| minimatch | via @expo/fingerprint → expo | Build-time tooling only, not in the APK runtime path |

The suggested `npm audit fix --force` would downgrade Expo to SDK 52 (breaking); **not applied**, as instructed. Re-check when Expo SDK 58 patch releases update these transitive packages.

## 7. Required before calling cloud features verified
1. Apply the migration to the Supabase project (dashboard SQL editor or `supabase db push`).
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` and in the EAS **preview** environment (publishable key only, never service-role).
3. Create two disposable test accounts and confirm their emails.
4. Run `node supabase/security-check.mjs` (uses only the public URL, publishable key and the two test accounts; creates and then deletes synthetic rows; checks cross-account read/insert/update/delete on all 16 tables, preferences and photos).
5. On a device: sign up, sign in, sign out, password reset by email link, two-device sync, offline edits then reconnect, reinstall and restore ([10](10_MANUAL_ANDROID_TEST_PLAN.md) §9–§10).
