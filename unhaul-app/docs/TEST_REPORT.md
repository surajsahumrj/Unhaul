# Release candidate verification • v1.0.0-rc.2
16 December 2026 • Linux container • Node 22.23.5 • Expo SDK 58.1.3. Full matrix: [pre-release audit 08](pre-release-audit/08_COMPLETE_TEST_REPORT.md).

- TypeScript (strict, `--noUnusedLocals`) and ESLint passed. **50/50** Node tests passed (46 before the audit; added 3 brand-asset tests and 1 account-reset sync test; the export test now asserts schema 5).
- `expo export --platform android` bundled 1,523 modules into a 4,022,114-byte Hermes bundle with 33 assets. A string scan found no JWT, service-role key, admin text, DEV CLOCK or placeholder text.
- `npm audit`: 6 moderate advisories, 0 high or critical (css-what via react-native-svg; minimatch in Expo build tooling). `--force` was not used.
- expo-doctor: 18/20. Two checks were blocked because the Expo API hosts are not reachable from this environment; re-run on Windows.
- Throwaway prebuild: permissions, backup rules, adaptive and monochrome icon, navy splash and versionCode 2 confirmed.
- Web-preview flows (react-native-web, Chromium, not native): 23/23 PASS. Overflow was 0 px on 21 routes at 320, 360, 412 and 600 dp.
- BLOCKED: every Supabase cloud and RLS test (no credentials). NOT TESTED: every native device behaviour. See [manual plan](pre-release-audit/10_MANUAL_ANDROID_TEST_PLAN.md).

# Final brand verification • 16 December 2026

- TypeScript and ESLint passed. Node passed 47/47 with no skips, including all 46 previous cases and the added identity check. Expo Doctor passed 20/20.
- Android production export produced a 4 MB Hermes bundle and included both local display PNGs. Isolated Android prebuild generated navy primary, adaptive background and splash resources, lime notification accent and foreground and monochrome launcher layers. No APK was generated.
- Decoded nine PNGs and compared both masters byte for byte with supplied files. Launcher master is opaque. Other assets have transparency. Both system masks use white visible pixels. Maximum adaptive radius measured 303.83 px within the 312.89 px safe radius. Reviewed the resized artwork visually.
- All 25 route and layout TSX files import shared UI. Static checks found no old brand hex, legacy image paths or hardcoded screen hex colours. Navy contrast ratios were 12.78 on beige, 15.10 on white and 11.45 on lime. Geometry calculations at widths 280, 320, 360, 412, 600 and 768 preserved containment. These are mathematical checks only.
- Receipt tests covered PNG byte transfer using the wordmark fixture and existing calculation, privacy and sharing logic. Device checks remain open for actual screen layout and scaling, offline view capture, sharing, native launcher shapes, notification rendering and cold splash. See [brand guidelines](BRAND_IDENTITY.md).

# Previous release candidate verification • v1.0.0-rc.1
16 December 2026 • Windows • Node 22.23.4 • Expo SDK 58

## Current results
- `npm.cmd run typecheck`, `npm.cmd run lint`, Expo dependency alignment, `npm.cmd ls --depth=0`, and `node --check supabase\security-check.mjs` passed.
- All 47 automated tests passed. This includes local account/database separation, SQLite v5 migration and queue behavior, plus mocked cloud conflict/photo restore regressions. Mock tests do not verify the live Supabase project or its RLS.
- Expo Doctor passed 20/20. Android JavaScript export passed and generated a 4 MB Hermes bundle. This is not a native APK build or device test.
- `npm audit` reports six moderate advisories, zero high and zero critical. Available npm fixes downgrade Expo to 52.0.49 or React Native SVG to 10.0.0; neither was applied.
- The `.env.local` file is not tracked. Existing versioned ZIP and bundle backups remain present.

## Blocked / untested release checks
- The SQL migration has not been applied in the Supabase dashboard. The two-account direct API security script is prepared but has not been run; RLS and private Storage isolation are therefore **unverified**.
- Auth email delivery, recovery links, live sync, account restore on a second device and app-side conflict handling have not been tested against Supabase.
- No Expo dashboard access was used to verify preview environment values or free build quota. No EAS build, APK, AAB or store publication was started.
- No phone or emulator result is recorded. Physical startup, offline mode, native notifications, persistence, sharing, image export and accessibility remain untested.

Follow [Supabase setup](SUPABASE_SETUP.md) before considering cloud security ready, and [Android acceptance](ANDROID_TEST_PLAN.md) before finalising v1.0.0.

## Historical verification
Earlier release-phase reports below describe their own versions and should not be read as current Supabase or Android verification.

For reproducibility, run in PowerShell from `unhaul-app` after dependency installation:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npx.cmd expo install --check
npx.cmd --yes expo-doctor@latest
npx.cmd expo export --platform android --output-dir dist/rc1
```

## Phase 5 baseline before Supabase integration
- TypeScript and ESLint passed. All 38 Node tests passed including the previous 29. They cover preferences, paise calculations, budget boundaries, filtering, pause milestones, extensions, decisions, linked expenses, receipt totals, duplicate protection, calculator validation, reviews and database operations. SQLite ran via the Node adapter. Native integrations were isolated.
- Nine release cases cover v3 upgrades and repeat migration preserving records, personal progress and duplicate check-ins, elapsed pause history, inventory validation and relationships, alert grouping and cancellation, Unicode export and reset, packaging contracts and synthetic load. The load fixture used 1,000 expenses totalling 1,001,000 paise and 15 pauses with 58 distinct scheduled events. No demo data was seeded.
- Expo dependency check passed, Doctor passed 20/20 and npm ls --depth=0 succeeded. npm audit reported six moderate advisories. Node emitted experimental SQLite and module warnings. Metro emitted colour configuration warnings.
- Android export produced a roughly 3.2 MB Hermes bundle. Spot checks found campaign, decision, spending, challenge, export and reminder text. DEV CLOCK and Preview resets were absent. Metro on port 8088 returned an Android bundle with HTTP 200 and the expected 1.0.0 manifest. Server stopped.
- Isolated Android prebuild with --no-install succeeded after installing expo-system-ui. Inspected package, version, scheme, backup setting, splash and icon resources. EAS CLI 28.4.1 profile parsing resolved internal APK and store App Bundle. whoami reported signed out. No token, Android SDK, adb or Gradle detected.

This earlier baseline did not include account isolation or the current sync tests.
# Verification • v0.4.0
16 December 2026. All 29 Node tests passed. The 20 earlier preference, finance and pause cases passed with schema expectations updated. Strict TypeScript, ESLint, Expo dependency check and Expo Doctor (20/20) passed. Android export produced a 3 MB Hermes bundle. Production text checks found the receipt heading, activity screen, monthly spending and UNHAUL IT, with no DEV CLOCK marker. The local Expo Go manifest reported 0.4.0 and Metro served its Android development bundle with HTTP 200. The test server was stopped.

## Nine Phase 4 automated cases
1. Upgrade a populated v2 SQLite file, preserve spending and decisions, reopen v3 with saved receipts, inventory and activity photo payload. Foreign key check clean.
2. Two eligible products total ₹2,599.50. Exclude one to get ₹100. Verify masked snapshot, empty validation and unchanged avoidance after regeneration.
3. Mock capture and share adapters verify explicit destination, unavailable sharing, cancelled folder selection and failed capture. No external message sent.
4. January want linked to February payment produces one motivation and one payment across periods. Standalone expense, tied leading triggers and paired ratings verified.
5. Extension, early exit, exemption, missing rating and exact 21-day completion boundary verified.
6. ₹3,000 at 50% for five uses gives ₹1,500 and ₹300 per use. Paise rounding, 100%, negative, malformed, fractional usage and zero usage tested.
7. All six actions, next-month isolation, invalid dates, monthly expenses, skipped purchases and counts-only text privacy tested.
8. Leap date, year boundary, both review windows, incomplete and duplicate submissions, feedback, history and expense deletion cascade tested.
9. PNG export helper copied the bundled logo through base64 to a temporary file. Bytes matched exactly and a non-PNG input was rejected.

## Outstanding verification
No physical phone or Android emulator was available. The file test used a fixture image. Native receipt rendering, actual capture, folder access, chooser behaviour, image picking, SQLite bridge, keyboard and UI after relaunch remain unverified. Follow [Phase 4 Android acceptance](PHASE4_PHONE.md). npm audit still reports six moderate findings via css-what and minimatch. Forced fixes would downgrade Expo and React Native SVG. Node experimental SQLite/module warnings do not fail tests.

## Reproduce
Run these in PowerShell from the application folder. They check types, lint, four test suites, dependency alignment, project health, advisory status and Android export in sequence.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npx.cmd expo install --check
npx.cmd --yes expo-doctor@latest
npm.cmd audit
npx.cmd expo export --platform android
```

# Verification • v0.3.0
16 December 2026. TypeScript, ESLint, Expo package compatibility, Expo Doctor (20/20) and Android production export passed. All 20 Node tests passed. The exported Hermes bundle contained FIVE-QUESTION PAUSE and UNHAUL IT and omitted DEV CLOCK and Preview resets. npm audit retained six moderate findings in the previous dependency chains. No forced downgrades.

Seven new tests exercise Node SQLite with the app SQL, including upgrade from a populated v1 schema, reopening a file, photo payload round-trip and removal, product editing and deletion, invalid input, two independent timers, simulated milestones 1/3/7/10/14/18/21, exact completion, both answer sets, extension and decision history, exemptions, early exit, override, expense creation, existing links and duplicate rejection. All 13 earlier tests remain.

Pending native testing includes system picker, cropping, image decoding, Android navigation, Expo SQLite restart, layout and real on-screen updates. Follow [the full phone checklist](PHONE_CHECKLIST.md). The command block in the historical report still applies. npm.cmd test now runs all three suites.

# Verification • v0.2.0

## Automated results • 16 December 2026
TypeScript, ESLint, SDK package check, Expo Doctor (20/20) and Android production export passed. npm test passed 13/13 including five original preference cases. Eight finance tests run the app ledger through Node SQLite with an adapter. They cover empty and repeated migrations, unsupported schema, integer parsing, Indian formatting, expense and income changes, budget changes, three classifications, custom categories, motivation counts, rollback, date boundaries, inclusive combined filters, dashboard calculations and reopening an actual temporary SQLite file. Node 22 may print experimental SQLite and module detection warnings.

npm audit still reports six moderate findings via css-what and minimatch. No forced downgrade. Android UI, native SQLite bridge, rendering after changes and app relaunch have not been exercised on a physical device.

## Phone acceptance • pending
Use README startup and the commands below. Choose an empty test month. These records are real local writes. Use a test installation if you want to keep your regular database empty. Deleting entries leaves the monthly budget and custom categories intact.

1. Confirm onboarding or existing preferences and five tabs. Spend should show no budget and no transactions for an untouched month.
2. Add Internship income 25000. Edit it from recent activity to 26000. Set a budget of 2000.
3. Enter Lunch 120.45, Food, UPI, Essential, Actual need, notes Campus cafe. Add Shirt 800, Clothing, Cash, Intentional want, Other reasons. Add Cable 150, Electronics, UPI, Impulse purchase, Discounts and sales.
4. Expect ₹26,000 income, ₹1,070.45 spending, ₹929.55 left and 53.5% used. Check the three bars and motivation counts. If this is the current month verify Home too. Change budget to 1000 and expect ₹70.45 above budget.
5. In History search CAFE and filter Food, Essential and the exact lunch date in both date fields. Expect Lunch alone. Clear filters. Edit Cable to 50 and expect ₹29.55 left. Test a custom category. Reject amounts 0, -1, 12.345 and 2026-02-29 as a date.
6. Close Expo Go fully, reopen the same project, select the test month and verify entries, preferences, charts and budget. Test Back and keyboard with large text.
7. Move Lunch from December 31 to January 1 using test years. Check that only the destination month includes it. Test cancel and confirm deletion for both income and expense. Check totals after each operation.

## Commands and historical Phase 1 record
### v0.1.0
Run in PowerShell. The commands check TypeScript, lint rules, preference and finance logic, package versions, project health and Android production bundling in that order.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npx.cmd expo install --check
npx.cmd --yes expo-doctor
npx.cmd expo export --platform android
```
The Node test runner may report module type detection for the TypeScript import. It uses a memory adapter.

## Physical Android checklist • pending
1. Launch via README. Confirm welcome, three messages in order, Android Back through steps and optional name. Test Skip Intro on a fresh install or second device.
2. Continue as guest. Confirm ₹0, unset budget, empty activity and no active challenge.
3. Visit all five tabs, both Home shortcuts and About. Check Android Back returns to Profile.
4. Save a name and disable the reminder. Return Home, verify the greeting and absence of reminder. Close the project, reopen from the same Metro server and confirm Home opens with settings retained.
5. Clear the name, enable reminder, save and check Guest. Test keyboard access, landscape, large system text and scrolling.
6. No real purchase recording or device notifications are expected.

## Results • 16 December 2026
- Strict TypeScript and ESLint passed after correcting icon colours and startup state handling.
- Five storage tests passed including blank and Unicode names, first run, malformed preferences and write failure.
- Expo install --check passed. Expo Doctor 20/20 passed.
- Android export succeeded with 1,294 modules. Local Expo Go server supplied Android manifest and development bundle (HTTP 200). Initial sandbox DevTools cache denial was resolved by relaunching with normal cache access.
- npm audit reported six moderate findings via css-what and minimatch. Forced fixes would downgrade react-native-svg and Expo across major versions. Monitor for compatible patches. npm also flagged ESLint 9 as deprecated.
- No phone or emulator connected. Native rendering, hardware back, launch timing and actual AsyncStorage across restarts remain unverified.
