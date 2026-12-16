# Architecture
Expo Router root stack with a guarded entry flow, persistent tab navigator and pushed Settings and About routes. Shared UI primitives and campaign artwork live outside app/. React Context owns local preferences. Await storage before routing. Later SQLite migrations will use integer paise, unique IDs, timestamps and linked decisions. No backend.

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
