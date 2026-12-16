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
