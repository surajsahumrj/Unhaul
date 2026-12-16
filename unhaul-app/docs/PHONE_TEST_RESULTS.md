# Physical Android test results • v1.0.0-rc.1

## Current status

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
