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

## Phase 3 • SQLite schema v2
After the original v1 migration, finance/ledger.ts applies pause/schema.ts atomically and updates PRAGMA user_version to 2. Existing tables are preserved. Refuse higher versions. New tables use these relationships:
- wants • autoincrement id, name, price in integer paise, category and motivation foreign keys, reason, link, urgency, optional 1–5 initial urge, created/updated/start epoch milliseconds, round, status and unique nullable expense FK to entries with ON DELETE SET NULL.
- photos • one optional JPEG base64 payload per product, up to 1,200,000 characters. Separate from cart queries. No external photo URL or temporary picker file is required after saving.
- reflections • primary key (want, round, step). Steps are Initial, Final or a milestone day. JSON stores five answers or one note plus a separate timestamp. Re-saving updates the step.
- decisions • unique (want, round), original round start, choice, timestamp, optional closing urge and early flag. Product deletion cascades to photos, reflections and decisions. It preserves the financial entry.
- pause/model.ts owns validation and transactions. Pending sums active product prices. All-time estimated avoided sums each settled UNHAUL IT or REUSE INSTEAD product once. Editing ends after settlement. Exemptions, purchases and extensions add no avoided amount.
- Recording a new payment inserts and links in one transaction. Same name (SQLite NOCASE), amount and date blocks a matching new expense. Users can choose an existing unlinked expense. Different names, prices or dates cannot identify the same purchase reliably. The unique link prevents reuse across products.
- The clock uses elapsed milliseconds from the current round start. Day 1 starts immediately. Day 21 opens after 20 days and completion occurs at 21 × 24 hours. An extension starts another 21 days from confirmation. Device time changes can affect elapsed time. Preview is gated by __DEV__, applies to one detail view and never rewrites the start. Decision and note timestamps use actual device time.
