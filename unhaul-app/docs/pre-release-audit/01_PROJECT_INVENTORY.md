# 01 · Project inventory

Audit date: 16 December 2026 · App version under audit: 1.0.0-rc.1 → 1.0.0-rc.2 · Branch `claude/cool-knuth-ae22pm`

## Recoverable checkpoint
- Starting commit: `a4b3ddd` ("Document verified repository repair, recovery and GitHub integration"), clean working tree.
- Local tag **`pre-audit-checkpoint-2026-12-16`** points at `a4b3ddd`. The tag itself was not pushed (only the audit branch is pushed), but `a4b3ddd` is the parent of the audit commit on the pushed branch, so every removed or changed file stays recoverable with `git checkout a4b3ddd -- <path>`.
- No existing tag was moved or overwritten. No history was rewritten.

## Identity (verified unchanged)
| Item | Value | Source |
|---|---|---|
| Expo owner | `surajsahumrj` | app.json `owner` |
| Expo project ID | `0727823f-3a48-474a-a7f3-1d50371fb437` | app.json `extra.eas.projectId` |
| Android package | `app.unhaul.cyclebreaker` | app.json, prebuilt `applicationId` |
| URL scheme | `unhaul` | app.json, prebuilt manifest |
| Display version | 1.0.0 (versionName), package.json 1.0.0-rc.2 | app.json / package.json |
| Android versionCode | 1 → **2** | app.json |

## Stack
Expo SDK 58.1.3 · React Native 0.88.2 · React 19.3 · TypeScript (strict) · expo-router 58 (Stack.Protected, Tabs) · expo-sqlite (sync API, migrations v1–v5) · AsyncStorage · expo-secure-store · @supabase/supabase-js (PKCE) · expo-notifications · expo-image-picker · react-native-view-shot · expo-sharing · expo-file-system · @expo-google-fonts Anton + Montserrat. 32 runtime dependencies, no devDependencies (tooling is supplied by Expo). Android targets from RN 0.88: minSdk 24, targetSdk 36, compileSdk 37.

## Files reviewed (every tracked file outside node_modules)
Each file was opened and read. "Changed" means modified in this audit; "Reviewed" means read and judged correct, no change needed.

### Repository root
| File | Purpose | Status |
|---|---|---|
| `.gitignore` | Ignores node_modules, builds, env files | Reviewed |
| `Campaign Concept.md` | Approved campaign messaging | Reviewed (messaging preserved verbatim) |
| `FINAL LOGO FOLE.png` | Official wordmark (source of truth) | Reviewed, **unchanged**, copied byte-for-byte |
| `FINAL SYMBOL.png` | Official symbol (source of truth) | Reviewed, **unchanged**, copied byte-for-byte |

### App shell and design system
| File | Purpose | Status |
|---|---|---|
| `app.json` | Expo config: icons, splash, Android package, plugins | Changed (navy splash/adaptive, monochrome icon, favicon, primaryColor, versionCode 2, portrait) |
| `eas.json` | EAS profiles: preview = internal APK, production = AAB | Reviewed (already correct) |
| `package.json` / `package-lock.json` | Dependencies, scripts | Changed (version rc.2, brand test added); lockfile only root version |
| `tsconfig.json`, `eslint.config.js` | Strict TS, Expo lint | Reviewed |
| `.env.example` | Public Supabase URL / publishable key placeholders | Reviewed (no secrets) |
| `theme.ts` | **New** central tokens: colours, fonts, type scale, spacing, radius, sizes, `fluid()` | New |
| `ui.tsx` | Shared components | Changed (rebuilt on tokens; new Statement, Heading, BackLink, Input, Notice, Empty, Bar, Logo, Toggle, useHardwareBack) |
| `Artwork.tsx` | Onboarding illustrations | Reviewed |
| `Guide.tsx` | Unused "Planned for Phase…" placeholder component | **Removed** (dead code, no importers; recoverable from tag) |
| `storage.ts`, `preferences.ts` | AsyncStorage preferences per account | Reviewed |

### Routes (`app/`)
| File | Status |
|---|---|
| `_layout.tsx` (root stack, fonts, auth gate, error boundary) | Changed (font-failure hang fixed, branded splash, friendlier errors) |
| `(tabs)/_layout.tsx` | Changed (navy tab bar, 60 dp, non-colour active cue) |
| `(tabs)/index.tsx` Home · `spend.tsx` · `pause.tsx` · `impact.tsx` · `profile.tsx` | Changed (layout, hierarchy, labels, discreet mode note, sync status) |
| `welcome.tsx` | Changed (official symbol, logo, token colours) |
| `account.tsx`, `reset-password.tsx` | Changed (friendly auth errors, removed internal admin text, Notices) |
| `privacy.tsx` | Changed (**false privacy claim fixed**, erase dialog states cloud effect, Toggle rows) |
| `entry.tsx`, `history.tsx` | entry changed (sign, detail rows); history reviewed |
| `want.tsx` | Changed (BackLink, danger delete) |
| `inventory.tsx` | Changed (danger tones, hardware back closes editor) |
| `receipts.tsx` | Changed (checkbox icons, Toggle rows with matching accessible names) |
| `challenges.tsx`, `reuse.tsx`, `reviews.tsx`, `insights.tsx`, `calculator.tsx` | Changed (tones, labels, Bar) / calculator reviewed |
| `reminders.tsx`, `settings.tsx`, `help.tsx`, `about.tsx` | Changed (Toggle rows, copy, Logo, FAQ) |

### Feature modules
| Folder | Files | Status |
|---|---|---|
| `finance/` | `ledger.ts` (schema v1 + migration runner), `context.tsx` (DB per account, sync trigger), `components.tsx` | ledger reviewed; context changed (sync debounce); components changed |
| `pause/` | `model.ts`, `schema.ts`, `decision.tsx`, `purchase.tsx` | Reviewed |
| `pause/` | `editor.tsx`, `reflection.tsx`, `shared.tsx` | Changed (discard confirmation, hardware back, Feather checks) |
| `impact/` | `schema.ts`, `records.ts`, `analytics.ts`, `receipt.ts` | Reviewed |
| `impact/` | `charts.tsx`, `ticket.tsx` | Changed (shared Bar; official logo on receipt) |
| `personal/` | `schema.ts`, `sync-schema.ts`, `sync.ts`, `planner.ts`, `notifications.ts` | Reviewed |
| `personal/` | `model.ts` | Changed (export reports schema 5) |
| `auth/` | `supabase.ts`, `identity.ts`, `context.tsx` | Reviewed |
| `auth/` | `components.tsx`; `errors.ts` **new** | Changed / New |
| `supabase/` | `migrations/20261216000000_unhaul_cloud_sync.sql`, `security-check.mjs` | Reviewed (not applied from here; no credentials) |

### Assets
| File | Status |
|---|---|
| `assets/icon.png` 1024² | Regenerated from official symbol on navy |
| `assets/adaptive.png` 1024² | Regenerated; foreground inside the 66/108 safe circle |
| `assets/adaptive-monochrome.png` | **New** (Android 13 themed icon) |
| `assets/notification.png` 96² | Regenerated, white-only silhouette |
| `assets/splash.png`, `assets/favicon.png` | **New** |
| `assets/branding/unhaul-logo-original.png`, `unhaul-symbol-original.png` | **New**, byte-identical copies of the originals |
| `assets/branding/logo.png`, `symbol.png` | **New**, trimmed in-app renditions (geometry/colour untouched) |
| `assets/pause.png` | **Removed** (old placeholder mark on #111111; recoverable from tag) |
| `scripts/generate-brand-assets.py` | **New**, reproducible asset generator (Pillow) |

### Tests
`storage`, `finance`, `pause`, `impact`, `release`, `auth`, `sync`, `brand` `.test.mjs` + `sqlite-test.mjs` adapter. `brand.test.mjs` is new; `impact` and `release` updated for the removed placeholder; `release` asserts export schema 5.

### Documentation (`docs/`)
ANDROID_TEST_PLAN, ARCHITECTURE, CAMPAIGN, DESIGN_SYSTEM, DEVELOPMENT_LOG, GIT_REPOSITORY_REPAIR, INSTALL_ANDROID, LIMITATIONS_AND_ROADMAP, PHASE4_PHONE, PHASE_HANDOVER, PHONE_CHECKLIST, PHONE_TEST_RESULTS, PRODUCT_REQUIREMENTS, SUPABASE_SETUP, TEST_REPORT, USER_GUIDE. All read. DESIGN_SYSTEM, ARCHITECTURE, DEVELOPMENT_LOG, TEST_REPORT, README and CHANGELOG updated; this folder added.

## Not in the repository (cannot be audited here)
- `.env.local` / EAS "preview" environment values (Supabase URL and publishable key) — not present; cloud features unverified.
- Any live Supabase project state (whether the migration was applied).
- Native `android/` folder — managed workflow; generated only in a throwaway scratch copy for inspection.
