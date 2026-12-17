<p align="center">
  <img src="./final%20wala%20logo.png" alt="UNHAUL official logo" width="460" />
</p>

<h1 align="center">UNHAUL</h1>
<p align="center"><strong>DON'T BUY THE HYPE.</strong></p>
<p align="center">BUY LESS. MEAN IT.</p>

<p align="center">
  <img alt="Android private preview APK" src="https://img.shields.io/badge/Android-Private%20preview-3DDC84?logo=android&logoColor=white" />
  <img alt="React Native 0.88.2" src="https://img.shields.io/badge/React%20Native-0.88.2-20232A?logo=react" />
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo" />
  <img alt="TypeScript 6.0.3" src="https://img.shields.io/badge/TypeScript-6.0.3-3178C6?logo=typescript&logoColor=white" />
  <img alt="Supabase optional cloud sync" src="https://img.shields.io/badge/Supabase-Optional%20cloud%20sync-3ECF8E?logo=supabase&logoColor=white" />
  <img alt="SQLite local storage" src="https://img.shields.io/badge/SQLite-Local%20storage-003B57?logo=sqlite&logoColor=white" />
  <img alt="UN SDG 12 Responsible Consumption" src="https://img.shields.io/badge/SDG%2012-Responsible%20consumption-D49214" />
</p>

UNHAUL is a social-awareness campaign and mindful-consumption companion. It helps people notice spending patterns, pause before impulse purchases, and make better use of what they already own. The app is designed for private, individual use: no public rankings, shopping feed, or bank connection.

> **TRACK. PAUSE. RETHINK.**

## Contents

- [About UNHAUL](#about-unhaul)
- [Objectives](#objectives)
- [Core philosophy](#core-philosophy)
- [Application features](#application-features)
- [Screenshots](#screenshots)
- [Brand identity](#brand-identity)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Repository structure](#repository-structure)
- [Download and install](#download-and-install)
- [Release history](#release-history)
- [Development setup](#development-setup)
- [Supabase configuration](#supabase-configuration)
- [Android APK build](#android-apk-build)
- [Roadmap and implementation phases](#roadmap-and-implementation-phases)
- [Testing and current status](#testing-and-current-status)
- [Privacy and sustainability](#privacy-and-sustainability)
- [Credits and licence](#credits-and-licence)

## About UNHAUL

Haul culture, influencer recommendations, limited-time discounts, and social feeds can make unnecessary purchases feel urgent or normal. UNHAUL creates a moment to reflect before buying, while also helping users understand their spending and find useful alternatives among things they already own.

The campaign aligns with **UN Sustainable Development Goal 12: Responsible Consumption and Production**. This is an alignment with the goal, not an endorsement or a claim that the app measures environmental impact. See the [campaign concept](./Campaign%20Concept.md) and [product requirements](./unhaul-app/docs/PRODUCT_REQUIREMENTS.md).

## Objectives

- Promote mindful consumption without blame or guilt.
- Reduce unnecessary purchases by making room for a considered decision.
- Encourage reflection before buying.
- Improve awareness of spending, budgets, and purchase triggers.
- Promote reuse, repair, and responsible use of existing possessions.

## Core philosophy

| Pillar | Purpose |
| --- | --- |
| **TRACK** | Understand your spending. |
| **PAUSE** | Question your wants. |
| **RETHINK** | Make better use of what you own. |

## Application features

Features below are implemented in the app. “Verified” refers to the checks described in [Testing and current status](#testing-and-current-status); it does not imply every native or live-service flow has been tested on a phone.

| Area | Implemented capability | Status |
| --- | --- | --- |
| **TRACK** | Expense and income records, monthly budgets, transaction history, spending categories, and purchase classifications. | Implemented; core behavior has automated coverage. |
| **TRACK** | Spending summaries, purchase-trigger analytics, monthly insights, and post-purchase reflections. | Implemented; analytics and review logic have automated coverage. |
| **TRACK** | Real Cost Calculator for discounts and estimated cost per use. | Implemented; calculation and input boundaries are tested. |
| **PAUSE** | Pause Cart, Five-Question Pause, optional reflections, and an individual 21-Day Pause Challenge. | Implemented; core flows and timing rules have automated coverage. |
| **PAUSE** | Intentional purchase decisions, extensions, early exits, and links to recorded payments or an item already owned. | Implemented; decision and payment-link rules have automated coverage. |
| **PAUSE** | **UNHAUL Receipt — The Receipt of Not Buying**, with editable selection and privacy-conscious preview options. | Implemented; receipt rules are tested. Native image export and sharing still need device testing. |
| **RETHINK** | Already Own inventory, usage history, and sustainable activities: rewear, repair, reuse, donate, exchange, and resell. | Implemented; native photo flows still need device testing. |
| **RETHINK** | Personal challenges, milestone check-ins, and optional local reminders. | Implemented; actual Android notification delivery still needs device testing. |
| **Accounts** | Sign-up, sign-in, password recovery, account management, and account-scoped local data. | Implemented in code; live email and account flows are not fully verified. |
| **Storage** | Offline local storage using SQLite, with preferences in AsyncStorage. Guest data remains local. | Implemented; database and migration behavior have automated coverage. |
| **Cloud** | Optional Supabase authentication, PostgreSQL sync, and private photo storage. | Sync implementation is present; database deployment, RLS isolation, email delivery, and live sync remain unverified. |

**Follow-up work, not represented as available features:** physical Android acceptance and accessibility checks; live Supabase/RLS verification; and investigation of encrypted portable backup and validated restore. See [limitations and roadmap](./unhaul-app/docs/LIMITATIONS_AND_ROADMAP.md).

## Screenshots

These are real **web-preview** captures of the app, not Android device or emulator screenshots.

<table>
  <tr>
    <td align="center">
      <img src="./unhaul-app/docs/pre-release-audit/web-preview/home-320-360-412-600dp.png" alt="UNHAUL home screen responsive web preview" width="420" />
      <br /><sub>Home screen at several preview widths</sub>
    </td>
    <td align="center">
      <img src="./unhaul-app/docs/pre-release-audit/web-preview/core-screens-360dp.png" alt="UNHAUL core screens web preview" width="300" />
      <br /><sub>Core screens, web preview</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="./unhaul-app/docs/pre-release-audit/web-preview/receipt-redaction.png" alt="UNHAUL receipt privacy redaction web preview" width="360" />
      <br /><sub>Receipt preview with private details hidden</sub>
    </td>
  </tr>
</table>

## Brand identity

<p>
  <img src="./final%20wala%20logo.png" alt="Official UNHAUL wordmark" width="360" />
  &nbsp;&nbsp;
  <img src="./final%20wala%20symbol.png" alt="Official UNHAUL standalone symbol" width="120" />
</p>

| Token | Colour |
| --- | --- |
| Bice Blue | `#036D9A` |
| Maize | `#FDEA6F` |
| Warm Beige | `#F4EBDD` |
| White | `#FFFFFF` |

The app uses **Anton** for campaign headlines and **Montserrat** for body, numeric, and control text. Both are bundled locally. The original logo files are preserved at the repository root; the app-ready copies and launcher artwork are in [`unhaul-app/assets/branding/`](./unhaul-app/assets/branding/). See the [brand identity guide](./unhaul-app/docs/BRAND_IDENTITY.md).

## Technology stack

Versions below are from the current lockfile unless otherwise noted.

| Technology | Version / role |
| --- | --- |
| React Native | `0.88.2` |
| Expo | `58.1.4` (SDK 58) |
| React | `19.3.0` |
| TypeScript | `6.0.3` |
| Expo Router | `58.1.1` |
| Expo SQLite | `58.0.19` |
| Supabase JS | `2.120.1` |
| Supabase Auth / PostgreSQL / Storage | Optional managed cloud services; auth sessions use Expo SecureStore. |
| EAS Build | `eas-cli@28.4.1`; internal Android preview profile produces an APK. |
| AsyncStorage | `2.2.0` for local preferences. |
| Expo Notifications | `58.1.12` for optional local reminders. |
| Expo Image Picker / Sharing | `58.0.10` / `58.0.24` for user-selected images and sharing flows. |
| Google Fonts packages | Anton `0.4.2` and Montserrat `0.4.2`. |

The full dependency manifest and lockfile are [`package.json`](./unhaul-app/package.json) and [`package-lock.json`](./unhaul-app/package-lock.json).

## Architecture

The mobile app is built with Expo Router and React Native. Guest records stay on-device in SQLite. Optional authenticated accounts use a separate account-scoped SQLite database and sync queue; Supabase Auth identifies the account, PostgreSQL stores synced records under row-level security policies, and a private Storage bucket holds account photos. The app stores auth sessions with SecureStore. Cloud deployment and isolation still require live verification.

```mermaid
flowchart LR
    Person[Person] --> App[UNHAUL mobile app<br/>Expo Router + React Native]
    App --> GuestDB[(Guest SQLite database)]
    GuestDB --> GuestOnly[Guest data stays local; no cloud sync]
    App --> Preferences[(AsyncStorage preferences)]
    App --> SecureStore[(SecureStore session)]
    App --> AccountDB[(Account-scoped SQLite<br/>and sync queue)]
    AccountDB <--> Auth[Supabase Auth]
    AccountDB <--> Postgres[(Supabase PostgreSQL<br/>with RLS)]
    AccountDB <--> Photos[(Private Supabase Storage)]
```

The sync design, schema, and data ownership rules are documented in [architecture](./unhaul-app/docs/ARCHITECTURE.md). The Supabase migration has not yet been verified against the live project.

## Repository structure

```text
.
├── Campaign Concept.md
├── FINAL LOGO FOLE.png
├── FINAL SYMBOL.png
├── README.md
├── releases/                         # Local APK downloads; excluded from Git
└── unhaul-app/
    ├── app/                           # Expo Router screens and tabs
    ├── assets/branding/               # App icons, splash, logos, and symbol
    ├── auth/                          # Supabase auth and account identity
    ├── finance/                       # SQLite ledger and spending
    ├── impact/                        # Receipts, insights, reviews, activities
    ├── pause/                         # Pause Cart and decision flows
    ├── personal/                      # Inventory, challenges, reminders, sync
    ├── supabase/
    │   ├── migrations/                # Cloud schema and RLS migration
    │   ├── UNHAUL_DATABASE_SETUP.sql  # Database setup script
    │   └── security-check.mjs         # Two-account isolation check
    ├── docs/                          # Guides, architecture, plans, reports
    │   └── pre-release-audit/         # Audit reports and web-preview captures
    ├── *.test.mjs                     # Automated test suites
    ├── app.json                       # Expo and Android app configuration
    ├── eas.json                       # Preview APK and production profiles
    └── package.json
```

The `releases/` folder is local and Git-ignored; the APK download below is hosted by EAS. The existing technical application README remains at [`unhaul-app/README.md`](./unhaul-app/README.md).

## Download and install

UNHAUL is intended for private Android installation; Google Play publication is not required. The v1.0.0-rc.2 APK was built from the exact `v1.0.0-rc.2` source tag (EAS build `a0343fef-c425-4d38-9a51-b0c23299c8c2`, app version 1.0.0, versionCode 2). It is saved as `releases/UNHAUL-v1.0.0-rc.2.apk`; the APK and SHA-256 checksum are attached to a **draft** GitHub release. The draft keeps the APK private until distribution is approved; no public APK download is available. The current private preview is **v1.0.0-rc.3** (Android 1.0.0, versionCode 3). It preserves the original artwork colours independently of the interface palette.

To install an approved tester build, download the APK from the release, allow installation from that source only if Android asks, install, then open UNHAUL without Metro. Expo Go is a separate environment and does not share the standalone app's data. Physical-device acceptance testing remains pending.

## Release history

See [UNHAUL GitHub Releases](https://github.com/surajsahumrj/Unhaul/releases) for published release notes and downloads. Draft releases and their APK assets are visible only to repository collaborators; no public APK download is available while the release remains a draft.

## Development setup

On Windows, the project documentation records Node.js `22.23.4` and npm `10.9.9`. Use `npm.cmd` and `npx.cmd` in PowerShell.

```powershell
git clone https://github.com/surajsahumrj/Unhaul.git
Set-Location .\Unhaul\unhaul-app
npm.cmd ci
Copy-Item .env.example .env.local
notepad .env.local
```

Add your own Supabase URL and publishable key to `.env.local`; never paste credentials into source control. The local env file is ignored by Git. Then start the app:

```powershell
npm.cmd start -- --clear
```

Scan the terminal QR code with a compatible Expo Go for SDK 58 on the same network. If the local network prevents the connection, use tunnel mode:

```powershell
npm.cmd start -- --tunnel
```

Optional local checks:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
```

For feature walkthroughs and Android acceptance steps, see the [user guide](./unhaul-app/docs/USER_GUIDE.md) and [Android test plan](./unhaul-app/docs/ANDROID_TEST_PLAN.md).

## Supabase configuration

The app reads these **public client configuration** variables:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

The checked-in template is [`unhaul-app/.env.example`](./unhaul-app/.env.example). Set the same variable names in the existing EAS **preview** environment for a cloud-enabled build. Never use a service-role key in the app or an `EXPO_PUBLIC_` variable.

Before relying on accounts or cloud sync:

1. Apply the [Supabase cloud migration](./unhaul-app/supabase/migrations/20261216000000_unhaul_cloud_sync.sql) to the existing project. The [database setup script](./unhaul-app/supabase/UNHAUL_DATABASE_SETUP.sql) is also provided.
2. Configure email verification and recovery delivery. Redirect URLs are `unhaul://account` and `unhaul://reset-password`. Supabase's built-in email service has restricted recipients and rate limits; general delivery needs a configured SMTP provider or Send Email hook.
3. Verify Row Level Security and private photo-bucket isolation with two test accounts using [`security-check.mjs`](./unhaul-app/supabase/security-check.mjs).

The migration, redirects, EAS variable setup, and release gates are described in [Supabase setup](./unhaul-app/docs/SUPABASE_SETUP.md). Live migration, RLS, email, and sync verification are outstanding.

## Android APK build

The Expo preview profile is configured for an internal APK (`android.buildType: apk`). Git for Windows rejected EAS's local `file:///D:/...` clone URL from the original Windows path containing an apostrophe. Build from a clean clone in a short path without spaces or apostrophes, as described in the [Android installation guide](./unhaul-app/docs/INSTALL_ANDROID.md). The root `.easignore` protects the upload archive.

```powershell
Set-Location "D:\UnhaulBuild-rc2\unhaul-app"
npm.cmd ci
npx.cmd --yes eas-cli@28.4.1 build --platform android --profile preview --non-interactive --freeze-credentials
```

This command runs a remote EAS build; confirm free Android build allowance before starting it. It uses the existing Expo project and signing setup. Do not select the production profile: it produces an App Bundle, while this project’s private-install flow uses the preview APK. The detailed Windows notes are in the [Android installation guide](./unhaul-app/docs/INSTALL_ANDROID.md).

## Roadmap and implementation phases

| Phase | Delivery |
| --- | --- |
| **1. Foundation and UI/UX** | Expo app foundation, onboarding, navigation, shared design system, and campaign identity. |
| **2. TRACK — Expense management** | SQLite-backed income, expenses, budgets, history, categories, and spending summaries. |
| **3. PAUSE — Impulse-buying prevention** | Pause Cart, reflections, individual 21-day waits, decisions, and payment linking. |
| **4. RETHINK — Impact and behavioural insights** | Receipts, purchase-trigger insights, calculator, reuse activities, inventory, and reviews. |
| **5. Final integration and Android preparation** | Personal challenges, reminders, data export/reset, account-scoped storage, optional sync, final branding, and preview-build preparation. |

Subsequent work integrated Supabase authentication and cloud-sync code, refined the brand, and stabilised the release candidate. Follow-up priorities include live cloud verification, native Android acceptance, accessibility and performance checks, and any approved backup/restore work. See the [development log](./unhaul-app/docs/DEVELOPMENT_LOG.md) and [limitations and roadmap](./unhaul-app/docs/LIMITATIONS_AND_ROADMAP.md).

## Testing and current status

The latest recorded pre-release report (16 December 2026) lists:

- **50/50 automated Node tests passed**, covering finance, SQLite migrations, pause decisions, receipts, challenges, authentication isolation, sync behavior, and branding.
- **TypeScript and ESLint passed**; Android JavaScript export and throwaway Android prebuild checks passed.
- **23/23 web-preview flows passed**; responsive checks found no horizontal overflow at the tested widths.
- **Expo Doctor: 18/20** in that report; two network-dependent checks were blocked. An earlier Windows run recorded 20/20.
- **No physical Android acceptance results** are recorded. Native installation, notifications, photo picking, file export, sharing, accessibility, and device-specific behavior remain untested.
- **Live Supabase checks are blocked/pending**: the migration, email verification/recovery, two-account RLS, private storage isolation, live sync, and restore have not been confirmed.

The earlier RC2 EAS build completed from its exact tag and the downloaded APK archive passed ZIP, Android manifest, and DEX checks. This is not evidence of device acceptance or a live-backend test. See the [test report](./unhaul-app/docs/TEST_REPORT.md), [physical Android results](./unhaul-app/docs/PHONE_TEST_RESULTS.md), and [final pre-release handover](./unhaul-app/docs/pre-release-audit/11_FINAL_HANDOVER.md).

After the authentication fixes, TypeScript passed, the focused auth suite passed **10/10**, and a production Android export embedded the corrected EAS preview configuration. Targeted ESLint still reports one existing `react-hooks/immutability` error in the `AuthField` ref callback; that callback was not changed. The new tag-matched APK is not a substitute for the pending physical-device checks.

**Build advisory:** Gradle `9.4.1` is within the affected version range for [GHSA-586q-8676-p43g](https://github.com/gradle/gradle/security/advisories/GHSA-586q-8676-p43g), but the advisory requires precompiled Kotlin DSL script plugins, which this Expo/React Native project does not use. No Gradle override was applied: Expo/RN compatibility with patched Gradle `9.9.4` has not been certified for this project. Reassess if the build tooling or plugin setup changes.

## Privacy and sustainability

- Guest data is stored locally and is not queued for cloud upload. Optional account data is designed to be scoped to the signed-in account; the migration defines RLS policies, but live isolation remains to be verified.
- Local SQLite files are not separately encrypted by the app. Use a device lock and keep JSON exports—which may include notes and photos—in a private location.
- Supabase sessions use SecureStore; cloud photos are intended for a private, account-scoped bucket.
- “Spending avoided” is an estimate based on qualifying purchase decisions. It is **not** money transferred to savings or a claim of actual financial savings.
- UNHAUL encourages reflection and responsible consumption without judgement, guilt, or unsupported environmental-impact conversions.

## Credits and licence

The official logo and symbol are preserved in the repository. No separate author, designer, or institutional attribution is declared in the project metadata. The repository has no root `LICENSE` file; `unhaul-app/package.json` currently declares `ISC` and marks the package private. Confirm the intended project-wide licence before reuse or redistribution.

<p align="center">
  <strong>DON'T BUY THE HYPE.</strong><br />
  BUY LESS. MEAN IT.<br />
  PAUSE. QUESTION. CHOOSE.
</p>
