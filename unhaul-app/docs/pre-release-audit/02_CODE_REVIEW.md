# 02 · Code and feature review

Severity: **Critical** = blocks a test APK or misleads users about their data · **High** = wrong behaviour or false claim users will hit · **Medium** = degraded experience, robustness or maintainability · **Low** = polish.

## Method
Every route and module listed in [01](01_PROJECT_INVENTORY.md) was read end to end. Business rules were then checked by three means: the existing Node test suites (real SQLite through `node:sqlite`), new assertions where a rule was untested, and scripted end-to-end flows in a web preview build (see [08](08_COMPLETE_TEST_REPORT.md)). Baseline before any change: `tsc` 0 errors, ESLint 0 problems, 46/46 tests.

## Feature walk-through
| Area | Interactive elements checked | Business logic verified | Result |
|---|---|---|---|
| Onboarding (welcome) | Skip intro, Next, name field, Get started | Preference saved once; Guest gate releases tabs | OK |
| Home | Tab bar, reminder card, pause card link, discreet mode | Month spend/budget/left, avoided total (skips only), active pause count | OK |
| Spend / entry / history | Month chevrons, Add expense/income, budget, row → detail, edit, delete, search & filters | Integer paise, Indian grouping, budget over/under, month boundaries, leap day, inclusive date filters | OK |
| Pause cart / want | Pause a want, photo pick/remove, choices, urge rating, reflection steps, decisions (UNHAUL IT / REUSE / BUY / extend), delete | 21-day timer independent per item, 7 milestones, extension, early override confirmation, linked expense created once per day, settled item immutable | OK |
| Impact / receipts | Receipt item selection, 3 privacy toggles, Share/Save PNG, history, delete copy | Only skipped items eligible, totals, hidden fields masked in snapshot | OK |
| Insights / reviews / reuse / calculator | Month switcher, review answers, alternative link/unlink, calculator inputs | Trigger counts, review windows 7/30 days, cost-per-use and discount maths, invalid input rejection | OK |
| Challenges | Start, daily check-in, notes, history | One open run per title; one check-in per local day | OK |
| Inventory | Search, category/condition filters, add/edit, usage log, load more (20) | Validation, cascade to usage, alternative SET NULL | OK |
| Reminders / settings | 4 reminder toggles, time field, name, goal, campaign message | Planner schedules future events only; stale jobs cancelled | OK (OS delivery not testable here) |
| Privacy | 2 toggles, Export JSON, Erase | Export streams every table; reset keeps reference tables | Fixed (see H-1, L-3) |
| Account / reset password | Log in, Create account, Forgot password, Sign out, Sync now | Per-account DB file, Guest untouched, session in SecureStore | Code OK; **cloud unverified** (no credentials) |

## Findings and actions
### Critical
- **C-1 Official brand assets unused.** Launcher, adaptive icon, splash and in-app mark used an older placeholder on #111111; the official `FINAL LOGO FOLE.png` / `FINAL SYMBOL.png` were not referenced anywhere. **Fixed**: see [03](03_BRAND_IDENTITY_AUDIT.md).

### High
- **H-1 False privacy statement.** Privacy screen said "There is no UNHAUL account, cloud sync…" even to signed-in users whose data syncs to Supabase. **Fixed**: copy now depends on account state; the erase dialog states that a signed-in erase also removes the cloud copy on the next sync.
- **H-2 App could hang on the loading screen.** `app/_layout.tsx` waited for fonts with no error branch; a font load failure left users on a blank splash forever. **Fixed**: `fontError` now releases the gate (system font fallback) and logs a warning.

### Medium
- **M-1 Internal admin text in the login UI** ("PRIVATE TEST ACCOUNTS / Project admins…"). **Fixed**: replaced with a user-facing "No account needed" panel.
- **M-2 Raw Supabase/network errors shown to users.** **Fixed**: `auth/errors.ts` maps network, invalid credentials, unconfirmed email, duplicate account, weak/same password, rate limit, expired session, invalid email, disabled sign-up and 5xx to plain sentences.
- **M-3 Full cloud sync after every local write.** `finance/context.tsx` started a pull+push per write. **Fixed**: 2-second debounce; manual "Sync now" still runs immediately.
- **M-4 Missing glyph.** "✓" is absent from Anton and Montserrat, so it rendered as a fallback box/system glyph. **Fixed**: Feather check icons or the word "Done".
- **M-5 Draft loss on Android back.** The want and inventory editors are in-screen state, so hardware/gesture back left the route and discarded input. **Fixed**: `useHardwareBack` closes the editor instead; a changed new-want draft asks "Discard this want?".
- **M-6 Switch rows wrapped** below their labels at 320–360 dp, and receipt switches announced "Show names/prices/date" while showing different text. **Fixed**: shared `Toggle` component; accessible name equals visible label.

### Low
- **L-1** Dead `Guide.tsx` with "Planned for Phase…" placeholder text. Removed.
- **L-2** Toast copy "Saved on this device" was wrong for account users. Now "Saved".
- **L-3** JSON export declared `"schema":4` while the database is v5. Now 5, covered by a test.
- **L-4** Android `colorPrimary` was Expo's default blue `#023c69`. Set `primaryColor` to navy.

### Open (not changed, documented)
- **O-1** Purchase "link existing expense" list is unbounded (fine for realistic data; consider paging past ~500 rows).
- **O-2** SecureStore warns above 2048 bytes; a Supabase session can exceed this. Works on Android, but a chunked adapter would silence the warning. Verify on device.
- **O-3** Password-recovery deep link (`unhaul://reset-password`) sits behind `Stack.Protected`; behaviour must be confirmed on a device with a real recovery email.
- **O-4** JSON export has no in-app import (already stated to users).

## Code quality notes
- Strict TypeScript; no `any` escapes found in app code. `tsc --noUnusedLocals` is clean after the audit.
- SQL is parameterised everywhere; table names in `exportData` come from a fixed internal list.
- Money is integer paise end to end; no floating-point totals.
- No secrets, service-role keys or admin paths in source or in the exported bundle (string scan, [06](06_SECURITY_AND_DATABASE_AUDIT.md)).
