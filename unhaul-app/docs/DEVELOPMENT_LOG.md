# Development log • 16 December 2026
Inspected the campaign and master brief. Only Campaign Concept.md existed. Created the app under the existing workspace. Node 22.23.4, npm 10.9.9 and Git 2.56.0 detected. No previous SDK. Checked Expo project and Router guidance and stable npm tags. Selected SDK 58.

## Setup record
For reference only. Existing clones should use README.md. From the workspace parent in PowerShell, creating and entering the app folder isolates it from campaign materials.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul"
New-Item -ItemType Directory unhaul-app
Set-Location unhaul-app
git init
npm.cmd init -y
npm.cmd install expo@58 @expo-google-fonts/anton @expo-google-fonts/montserrat --no-audit
npx.cmd expo install react react-native expo-router expo-font expo-splash-screen expo-status-bar expo-constants expo-linking react-native-safe-area-context react-native-screens react-native-svg @react-native-async-storage/async-storage @expo/vector-icons typescript @types/react eslint eslint-config-expo
```
Git initialises local history. npm init creates a manifest. npm install adds the SDK and licensed fonts. Expo install selects compatible native packages. See the lockfile for repeatable installs.

## File map
- app.json, the original launch image and app/_layout.tsx configure launch artwork, fonts and protected entry.
- app/welcome.tsx and Artwork.tsx present onboarding.
- app/(tabs) defines the five destinations, including Home and the three Guide.tsx pages. Profile pushes app/settings.tsx and app/about.tsx.
- ui.tsx provides shared controls, typography and layout.
- storage.ts validates stored data, preferences.ts binds AsyncStorage to React context, storage.test.mjs tests persistence logic.
- package.json, package-lock.json, tsconfig.json, eslint.config.js and .gitignore define tooling. README, CHANGELOG and docs capture handover.
Direct packages from npm ls --depth=0
    unhaul-app@0.1.0 D:\Projects\Shalu's Project\Unhaul\unhaul-app
    ├── @expo-google-fonts/anton@0.4.2
    ├── @expo-google-fonts/montserrat@0.4.2
    ├── @expo/vector-icons@15.1.1
    ├── @react-native-async-storage/async-storage@2.2.0
    ├── @types/react@19.3.4
    ├── eslint-config-expo@58.0.4
    ├── eslint@9.39.5
    ├── expo-constants@58.0.16
    ├── expo-font@58.0.12
    ├── expo-linking@58.0.17
    ├── expo-router@58.1.0
    ├── expo-splash-screen@58.0.15
    ├── expo-status-bar@58.0.6
    ├── expo@58.1.3
    ├── react-native-safe-area-context@5.11.1
    ├── react-native-screens@4.31.0
    ├── react-native-svg@15.16.0
    ├── react-native@0.88.2
    ├── react@19.3.0
    └── typescript@6.0.3
    

## Phase 2 • 16 December 2026
Read Phase 1 baseline and master specification. Verified installed Expo 58.1.3 and SDK SQLite mapping. In PowerShell from the application directory the dependency setup was:
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd expo install expo-sqlite
npm.cmd install --save-exact react-dom@19.3.0
```
The first command selected expo-sqlite 58.0.19. npm reported a peer mismatch with React DOM 19.3.1. The second command aligned React DOM with React and completed installation. Existing checkouts use npm ci only when restoring packages.

Updated Home, Spend, Profile version, root stack, manifest, package files, ignore rules and documentation. Added entry and history routes, finance modules and finance.test.mjs. See ARCHITECTURE.md for the schema. Remaining packages as in Phase 1.

## Phase 3 • 16 December 2026
Reviewed the master prompt and both handovers. Installed expo-image-picker 58.0.10 (SDK 58) using the following one-time setup from PowerShell. The existing lockfile already includes it.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd expo install expo-image-picker
```
Camera and microphone plugin permissions disabled. The app requests a library image only on user action. No new service or account. TypeScript uses explicit .ts imports for shared Node tests. The existing SQLite package remains 58.0.19.
- app/want.tsx and pause/editor.tsx handle details and optional image selection. pause/shared.tsx supplies progress, checklist, recent decisions and ratings. pause/reflection.tsx, decision.tsx and purchase.tsx handle the journey.
- Updated app tabs, stack, version, schema, migration, manifest, package files and test adapter. pause.test.mjs adds simulated clock and database cases. See ARCHITECTURE.md for data rules and PHONE_CHECKLIST.md for device acceptance.

## Phase 4 • 16 December 2026
Reviewed the campaign specification, Phase 1–3 handovers and migration path. The following one-time dependency setup selected SDK 58 packages. Existing installs need no extra command.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd expo install react-native-view-shot expo-sharing expo-file-system
```
Installed react-native-view-shot 6.1.1 for receipt capture, expo-sharing 58.0.24 for file sharing and expo-file-system 58.0.18 for Android folder export. Remaining dependencies stay on the previous versions. Node 22.23.4 and npm 10.9.9 used.
- app/(tabs)/impact.tsx and five new app routes (receipts, calculator, reuse, reviews, insights) use impact/analytics.ts, charts.tsx, records.ts, receipt.ts and ticket.tsx. app/_layout.tsx protects routes behind onboarding. Profile and manifests carry the version.
- Shared the existing photo picker in pause/editor.tsx. Updated expense deletion wording and kept scroll content mounted for receipt capture in ui.tsx.
- Added impact/schema.ts, migration in finance/ledger.ts, upgraded test fixtures in sqlite-test.mjs and previous tests, added impact.test.mjs. Updated package lock, Expo sharing config and phase documents.

## Phase 5 • 16 December 2026
Reviewed the master specification, campaign, previous implementation and reports. Added migration 4, private challenges, expanded possessions, Expo local reminders, personal preferences, JSON export and confirmed reset. Integrated campaign routes, launcher assets, system UI and EAS profiles. Verified the candidate with Node, Expo tooling, native prebuild and Metro. See TEST_REPORT.md for release gates. Stopped before cloud builds because EAS was signed out.

## Final identity • 16 December 2026
Created recovery branch backup/pre-final-brand-a4b3ddd. Preserved both supplied masters and downsampled local artwork with alpha weighting. Replaced temporary marks, centralised navy and applied the official identity across launch, onboarding, authentication, tabs and receipt export. An isolated Android prebuild revealed a default blue theme value. Set Expo primaryColor to navy and verified the regenerated resources. No APK or publication.

## Pre-release audit • 16 December 2026
Started from commit a4b3ddd, tagged locally as `pre-audit-checkpoint-2026-12-16`. Every tracked file was reviewed ([inventory](pre-release-audit/01_PROJECT_INVENTORY.md)). No dependencies were added, removed or upgraded. Only the root version string in package-lock.json changed. Brand assets were generated with Python 3 and Pillow from the official PNGs (`scripts/generate-brand-assets.py`).
- Added `theme.ts`, `auth/errors.ts`, `brand.test.mjs`, the brand script and `assets/branding/`. Regenerated the launcher, adaptive, monochrome, notification, splash and favicon assets.
- Reworked `ui.tsx` and `finance/components.tsx` on the tokens. Updated every route for the brand, copy, accessibility and the fixes listed in [code review](pre-release-audit/02_CODE_REVIEW.md).
- Removed the unused `Guide.tsx` and `assets/pause.png`.
- app.json changes: navy splash and adaptive background, monochrome icon, favicon, portrait orientation, `primaryColor`, versionCode 2. package.json is now 1.0.0-rc.2.
- Verification used Linux, Node 22.23.5, the Node test suites, `expo export`, a throwaway `expo prebuild` and a throwaway react-native-web preview for screenshots and scripted flows. The preview packages were installed only in that scratch copy. No EAS build was run, and no APK or AAB was made.
