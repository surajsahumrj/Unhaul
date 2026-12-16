# Architecture
Expo Router root stack with a guarded entry flow, persistent tab navigator and pushed Settings and About routes. Shared UI primitives and campaign artwork live outside app/. React Context owns local preferences. Await storage before routing. Later SQLite migrations will use integer paise, unique IDs, timestamps and linked decisions. No backend.

## Phase 1 persistence
AsyncStorage key unhaul.preferences.v1 contains JSON with complete (boolean), name (optional text stored as an empty string for guests) and reminder (boolean). No SQLite tables yet. The root reads this before enabling routes and writes before switching to Home. Failed writes preserve the previous state. A future schema change should migrate validated values before switching keys. No sample records.
