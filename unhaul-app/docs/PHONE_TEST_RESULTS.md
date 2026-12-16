# Physical Android test results • v1.0.0-rc.2

## Current RC2 status

- Date: 17 December 2026.
- Source: tag `v1.0.0-rc.2`, commit `2459f97b5f42ae5e251998a51ce77b6c6ef18292`.
- EAS: build `a0343fef-c425-4d38-9a51-b0c23299c8c2` finished from that exact commit using the `preview` profile and existing remote Android signing credentials.
- App version `1.0.0`, Android versionCode `2`, package `app.unhaul.cyclebreaker`.
- APK: `releases/UNHAUL-v1.0.0-rc.2.apk`; SHA-256 `3CE2084E0C8323E79F57C3BA709898DC38E9F45B4CC2BE0D8546AC33A4B67E5E`.
- The downloaded APK passed ZIP integrity checks and contains `AndroidManifest.xml` and DEX files. This does not verify installation or runtime behavior.
- GitHub release `v1.0.0-rc.2` is a draft with the APK and checksum uploaded; it is not publicly available.
- Current main source reserves Android versionCode `3` for the next build.
- Phone model, Android version, installation, and physical-device observations: not reported. No device behavior is marked passed.
- Focused post-auth checks: TypeScript passed and auth tests passed 10/10. Live Supabase and on-device authentication remain unverified.

## Current device details

| Field | Actual value |
|---|---|
| Phone model | Not yet reported |
| Android version | Not yet reported |
| Test date/time | Not yet reported |
| Build/install type | EAS standalone preview APK; not yet installed |

## Current test results

Use only these result labels: **passed**, **failed**, **blocked** or **untested**. Do not infer a pass from an APK build or JavaScript export.

| Test | Result | Actual observation / evidence |
|---|---|---|
| Install APK and launch without Metro | untested | No physical-device installation recorded |
| Startup, layout, fonts, safe areas and accessibility | untested | No phone observation |
| Sign-in, signup, password visibility and session restore | untested | Auth suite and production export passed; standalone runtime not tested |
| Offline SQLite persistence and app upgrade | untested | No device observation |
| Notifications, image export, photo picking and sharing | untested | Native behavior not exercised |
| Live Supabase sync, two-account isolation and RLS | blocked | Migration and direct two-account API check not verified |
| Email confirmation and password recovery | blocked | Custom SMTP and on-device recovery links not verified |

## Historical RC1 record • 16 December 2026

The following status was recorded for the earlier Expo Go candidate; it is retained as historical evidence, not as the current RC2 status.

- Release candidate: `1.0.0-rc.1` (Expo Go development session; this is not a standalone APK).
- Date: 16 December 2026.
- Git: `main`; existing release archives preserved. Current source changes are documented in the repository.
- Metro: started with the existing Expo Go configuration; local status endpoint responded `packager-status:running`.
- Device, Android version, Expo Go version and network connection: not yet reported.
- Physical-device test results: none yet. No phone behaviour is marked passed.
- Existing `unhaul-v*.bundle` and `unhaul-v*.zip` backups were present and left unchanged.
- Dependency audit baseline: six moderate advisories, zero high or critical. npm's proposed automated fixes downgrade Expo to 52 and React Native SVG to 10 (major-version changes); no dependency changes were made.
- Local automated checks: 47 tests passed; typecheck, ESLint, Expo SDK dependency alignment and Expo Doctor (20/20) passed; Android JS export succeeded (4 MB Hermes bundle). No APK was built.
- Sync unit tests use a mocked remote only. Supabase SQL has not been applied and no live account/API or RLS check has run.
- EAS preview quota and environment settings have not been checked in the dashboard. No remote build was submitted.

## Device details

| Field | Actual value |
|---|---|
| Phone model | Not yet reported |
| Android version | Not yet reported |
| Expo Go version | Not yet reported |
| Test date/time | Not yet reported |
| Build/install type | Expo Go; standalone APK not built |

## Test results

Use only these result labels: **passed**, **failed**, **blocked** or **untested**. Add the actual observed result and reproduction details; do not infer a pass from an automated test or a development-server response.

| Test | Result | Actual observation / evidence |
|---|---|---|
| Connect Expo Go to this Metro session | untested | Awaiting device test |
| First screen renders and remains usable | untested | Awaiting device test |
| Sign-in and session restoration on Android | untested | No physical-device result |
| Live cloud sync / two-account data isolation | blocked | Migration not applied; direct API isolation test not run |
| Standalone APK: offline, persistence, notifications, sharing, image export, accessibility | untested | APK not built |
| Remaining Android acceptance cases | untested | Not started |

## Issues and retests

No device issues reported yet.
