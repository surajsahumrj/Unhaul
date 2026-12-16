# Architecture
Expo Router root stack with a guarded entry flow, persistent tab navigator and pushed Settings and About routes. Shared UI primitives and campaign artwork live outside app/. React Context owns local preferences. Await storage before routing. The app supports optional Supabase authentication and cloud sync; deployment remains gated on applying the migration and testing RLS.

## Phase 1 persistence
AsyncStorage key unhaul.preferences.v1 contains JSON with complete (boolean), name (optional text stored as an empty string for guests) and reminder (boolean). No SQLite tables yet. The root reads this before enabling routes and writes before switching to Home. Failed writes preserve the previous state. A future schema change should migrate validated values before switching keys. No sample records.

## Phase 2 • SQLite schema v1
unhaul.db opens through expo-sqlite. finance/ledger.ts is the schema source. Enable foreign keys per connection. PRAGMA user_version 0 → 1 runs DDL and lookup inserts in one transaction. Reopening 1 skips creation. A newer version stops loading to prevent incompatible writes. Append future migrations in version order and preserve IDs.
- categories • name primary key with NOCASE, created UTC. Ten defaults plus user additions. Canonicalise case before saving.
- motivations • name primary key, created UTC. Nine seeded purchase reasons.
- budgets • month primary key YYYY-MM, amount integer paise, created and updated UTC. Upsert replaces the limit for one month.
- entries • autoincrement id, kind income or expense, name (source for income), amount integer paise, local date YYYY-MM-DD, notes, created and updated UTC. Expense rows require category and motivation foreign keys, method and classification. Income uses null for these four fields. Date and id descending index.
- Amounts use decimal text converted to positive integer paise, up to ten whole digits and two fractional digits. Reject unsafe monthly totals before commit. No floating-point money arithmetic. Ratios are for display only.
- finance/context.tsx opens the file, tracks local date and selected month and refreshes consumers after writes. finance/components.tsx shares summary, bars, inputs and rows. Monthly indexed reads are synchronous and history renders in batches of 30. Reassess for high-volume use.
- Phase 1 preferences remain in AsyncStorage. No device records in Git. Local database is not separately encrypted.

## Phase 3 • SQLite schema v2
After the original v1 migration, finance/ledger.ts applies pause/schema.ts atomically and updates PRAGMA user_version to 2. Existing tables are preserved. Refuse higher versions. New tables use these relationships:
- wants • autoincrement id, name, price in integer paise, category and motivation foreign keys, reason, link, urgency, optional 1–5 initial urge, created/updated/start epoch milliseconds, round, status and unique nullable expense FK to entries with ON DELETE SET NULL.
- photos • one optional JPEG base64 payload per product, up to 1,200,000 characters. Separate from cart queries. No external photo URL or temporary picker file is required after saving.
- reflections • primary key (want, round, step). Steps are Initial, Final or a milestone day. JSON stores five answers or one note plus a separate timestamp. Re-saving updates the step.
- decisions • unique (want, round), original round start, choice, timestamp, optional closing urge and early flag. Product deletion cascades to photos, reflections and decisions. It preserves the financial entry.
- pause/model.ts owns validation and transactions. Pending sums active product prices. All-time estimated avoided sums each settled UNHAUL IT or REUSE INSTEAD product once. Editing ends after settlement. Exemptions, purchases and extensions add no avoided amount.
- Recording a new payment inserts and links in one transaction. Same name (SQLite NOCASE), amount and date blocks a matching new expense. Users can choose an existing unlinked expense. Different names, prices or dates cannot identify the same purchase reliably. The unique link prevents reuse across products.
- The clock uses elapsed milliseconds from the current round start. Day 1 starts immediately. Day 21 opens after 20 days and completion occurs at 21 × 24 hours. An extension starts another 21 days from confirmation. Device time changes can affect elapsed time. Preview is gated by __DEV__, applies to one detail view and never rewrites the start. Decision and note timestamps use actual device time.

## Phase 4 • SQLite v3
finance/ledger.ts runs impact/schema.ts in one transaction after v2. Schema v3 adds tables without modifying prior rows. A newer schema is rejected.
- receipts • autoincrement id, created epoch milliseconds, snapshot JSON containing the visible receipt date and selected name/price lines only. Masked amounts are null and masked names are generic. Saved copies persist independently and can be deleted. Impact calculations never read this table.
- actions • id, kind, item, notes, local YYYY-MM-DD date, optional base64 JPEG (empty string when absent) and created milliseconds. Date/id index. History queries fetch photo content on demand.
- possessions • id, name and created milliseconds. Activity records retain the item name when inventory changes.
- reviews • expense foreign key with cascade deletion, days 7 or 30, four JSON answers and created milliseconds. Composite primary key (entry, days). Due on the local purchase date plus the specified number of calendar days. Both windows remain available. Editing an expense date moves unsaved windows. No background reminders.

### Counting rules
- Count each product once when it first enters a wait. Every extension starts another round. A completed round has 21 full days between its start and decision or current time. Count it in the month that the wait elapsed. Early exits and preview-only jumps do not imply elapsed days. New urgent and essential exemptions have no start.
- UNHAUL IT and REUSE INSTEAD are abandoned purchases. Only those decision amounts contribute to estimated avoidance. Each final decision is unique per product. Report by local decision month. Explicit logged activities are independent of REUSE INSTEAD.
- Count purchase intents separately from recorded purchases. Intentional payments include Intentional want entries and linked payments, once per expense. Paired averages require initial and final voluntary ratings from the same paused product. Omit extensions and incomplete pairs.
- Urges are recorded motivations, including actual needs. Count each want in its creation month and unlinked expenses in the expense month. Count every expense once on the payment side. A later link can therefore revise a historical motivation count. Trigger bars share a scale. Show all ties for most frequent. Aggregates are recomputed from retained local data.
- Calculator uses positive paise, discounts up to two decimals and positive integer uses. Round final price to paise then round per-use paise. It performs no writes.
- Receipt capture targets the preview View alone. Android Storage Access Framework writes a user-selected PNG. Expo Sharing opens the native chooser. Report text uses an allowlist with optional amounts. No auto-send, background upload or new account.

## Phase 5 • current schema and runtime
finance/ledger.ts applies transactional user_version migrations for finance (1), pause/schema.ts (2), impact/schema.ts (3), personal/schema.ts (4) and personal/sync-schema.ts (5). The SQL files embedded in these modules define the constraints. v4 preserves existing possessions with Other and Good defaults, adding category, condition, optional purchase date, integer paise cost, photo and update metadata. Deleting a possession cascades to its indexed usage records and clears wants.alternative through SET NULL. Challenges have one open run per title, millisecond timestamps and unique per-run steps with local dates and private notes. A singleton stores reminder JSON. AsyncStorage holds goals and privacy preferences.

personal/model.ts handles participation, inventory, export and reset. Pause rounds use elapsed time. Daily challenges use separate calendar dates. personal/planner.ts selects future events and groups due reviews. personal/notifications.ts serialises OS reconciliation on app entry, foreground and record changes. Day one starts with a one-minute delay. Inventory batches of 20 omit photos, receipt history loads selected details on demand and export writes rows incrementally. The app root handles entry, route errors and recovery.

## Optional accounts and synchronization
Guest mode retains the original unhaul.db and preference key; it never queues cloud uploads. Each authenticated UUID maps to a separate SQLite file and preference key. SQLite v5 adds per-row sync IDs, an offline change queue, tombstones, conflict versions and an owner lock. Account data is queued only in that account's database. Cloud pulls run with trigger suppression to avoid echoing remote writes. Conflicts use a deterministic last-writer-wins tuple of modification time and device ID. Preferences use the same ordering. Photos are uploaded to the private unhaul-private-photos bucket under the account UUID. Supabase Auth sessions use expo-secure-store. Never embed a service-role key.

The single SQL migration in supabase/migrations creates account-owned tables, RLS policies and the private photo bucket. It has not been applied or tested against the live project yet. Direct two-account API isolation checks and native sign-in/link flows remain release gates. Local SQLite and queue behavior are covered by automated tests; that is not proof of deployed RLS.

## Pre-release audit additions (rc.2)
- **Design tokens.** `theme.ts` is the only place that defines colours, fonts, type sizes, spacing, radius and touch sizes. `ui.tsx` re-exports `ink`, `lime` and `paper` aliases for older screens. Screens import components, not raw values.
- **Startup.** `app/_layout.tsx` waits for fonts *or* a font error, and for auth readiness, behind a branded splash. A font failure falls back to system fonts instead of blocking. The root error boundary uses system text so it renders even without fonts.
- **Auth errors.** `auth/errors.ts#friendlyAuthError` turns Supabase and network failures into user-facing sentences. Screens never render raw error messages.
- **Sync scheduling.** `finance/context.tsx` debounces write-triggered cloud sync by 2 s (`syncDelayMs`). A manual "Sync now" bypasses the delay.
- **In-screen editors.** The want and inventory editors are component state inside their routes. `useHardwareBack` (ui.tsx) catches Android back to close them, and a changed new-want draft asks before it is discarded.
- **Export.** `personal/model.ts#exportData` reports `schema: 5`, matching SQLite `user_version` 5.
- **Erase while signed in.** `reset()` deletes through the SQLite sync triggers, so every removed row, including foreign-key cascades, is queued as a cloud delete for the next sync (covered by `auth.test.mjs`).
- **Brand assets.** `scripts/generate-brand-assets.py` derives every launcher, splash and in-app image from the two official PNGs. `brand.test.mjs` checks them.

Security review and open risks: [pre-release audit 06](pre-release-audit/06_SECURITY_AND_DATABASE_AUDIT.md).
