# 09 · APK readiness report

**Gate status: STOPPED AT THE APK GATE.** No EAS build was submitted, no signing credentials were generated, no free build allowance was used, nothing was published, and no AAB was produced. A signed preview APK must wait for the owner's explicit approval.

## Build configuration (verified)
| Item | Value | Status |
|---|---|---|
| EAS profile `preview` | `distribution: internal`, `android.buildType: apk`, `developmentClient: false`, `environment: preview` | Ready |
| EAS profile `production` | `app-bundle` (store) | Present, **not to be used** in this phase |
| `cli.appVersionSource` | `local` (EAS reads app.json) | Ready |
| Expo owner / project ID | `surajsahumrj` / `0727823f-3a48-474a-a7f3-1d50371fb437` | Unchanged |
| applicationId | `app.unhaul.cyclebreaker` | Unchanged |
| versionName / versionCode | 1.0.0 / **2** (was 1; must increase for an over-the-top install of rc.1) | Ready |
| Orientation | portrait | Ready |

## Generated native project (throwaway `expo prebuild --no-install`, then deleted)
| Check | Result |
|---|---|
| Permissions | `INTERNET`, `VIBRATE`; `POST_NOTIFICATIONS` merged from expo-notifications at build time. `CAMERA`, `RECORD_AUDIO`, `READ/WRITE_EXTERNAL_STORAGE`, `SYSTEM_ALERT_WINDOW` explicitly removed |
| Backup | `allowBackup="false"`; SecureStore backup and data-extraction exclusion rules present |
| Deep links | scheme `unhaul` |
| Keyboard | `windowSoftInputMode="adjustResize"` |
| Splash | `splashscreen_background` `#1F253D`, official symbol |
| Launcher | adaptive icon with navy background, foreground **and monochrome** layers |
| Notification icon | white silhouette, accent `#C5F040` |
| `colorPrimary` | `#1F253D` (was Expo default `#023c69`) |
| SDK levels | from React Native 0.88: minSdk 24, targetSdk 36, compileSdk 37 |

## Readiness checklist
| Requirement | Status |
|---|---|
| Typecheck, lint, 50/50 tests | PASS |
| Android JS bundle exports cleanly, no secrets in bundle | PASS |
| Official branding in launcher, adaptive, themed, notification, splash, in-app | PASS (asset tests); on-device look NOT TESTED |
| No placeholder/admin/dev text shipped | PASS (bundle scan) |
| expo-doctor 20/20 | 18/20 here, 2 BLOCKED by network (rc.1: 20/20) — re-run on Windows before building |
| Supabase migration applied and two-account RLS check passed | **BLOCKED / owner action** |
| `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` set in EAS `preview` environment | **Unverified / owner action** (without them the APK still works fully in Guest mode; account screens report accounts unavailable) |
| Free EAS build allowance confirmed in the Expo dashboard | **Owner action** |
| Physical-device acceptance ([10](10_MANUAL_ANDROID_TEST_PLAN.md)) | NOT TESTED (after APK) |

## Build command (do not run until approved)
From PowerShell, in `D:\Projects\Shalu's Project\Unhaul\unhaul-app`, after `npm.cmd ci`:

```powershell
npx.cmd --yes expo-doctor@latest
npx.cmd --yes eas-cli@28.4.1 whoami
npx.cmd --yes eas-cli@28.4.1 build --platform android --profile preview
```

For the first build of this package choose **Generate new keystore** only when the prompt appears, and let EAS manage it. If an rc.1 APK was ever built and installed, reuse that keystore so rc.2 installs over it. Save the result as `releases\unhaul-v1.0.0-rc.2.apk`.

## Two acceptable paths
1. **Guest-only test APK now.** Build without Supabase variables; test every offline feature on a phone. Accounts stay hidden behind an "unavailable" notice.
2. **Full test APK.** First complete [06](06_SECURITY_AND_DATABASE_AUDIT.md) §7 (migration, env vars, `security-check.mjs`), then build.

Either path needs the owner's explicit approval before `eas build` runs.
