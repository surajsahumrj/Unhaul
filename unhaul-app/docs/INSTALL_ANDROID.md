# Install UNHAUL • v1.0.0-rc.2

Before requesting a build, apply the database migration and pass the two-account RLS checks in [Supabase setup](SUPABASE_SETUP.md), then confirm that your Expo account has free Android build allowance. Do not start a build if it requires a paid plan or charge. This guide is for one privately distributed preview APK only; do not use the production profile or publish the app.

## 1. Check your Windows setup
Use PowerShell from VS Code. The quotes protect spaces and the apostrophe. All blocks assume the working copy below. If restoring from the ZIP, extract into a new folder and substitute its path. Install Git for Windows and Node 22.23.4 with npm if needed.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
node -v
npm.cmd -v
git status --short
```
The version commands identify Node and npm. Git status lists local changes in the repository. A ZIP has no Git history. For a fresh extracted copy initialise a local repository with git init before using EAS. For a fresh checkout only, restore the exact packages from the lockfile as follows. This replaces node_modules.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd ci
```

## 2. Fast phone test with Expo Go
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd start -- --clear
```
This starts Metro in Expo Go mode and clears its bundler cache. Keep the terminal running. On the same private Wi-Fi, open [Android Expo Go for SDK 58](https://expo.dev/go?device=true&platform=android&sdkVersion=58) and scan the terminal QR. Stop with Ctrl+C. That QR is a temporary development link. Never print it for the campaign.

[Expo SDK 58 notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/) supports local notifications in Expo Go. UNHAUL does not use remote pushes. Use the preview APK for standalone startup, app-specific permissions, true offline tests, native branding, custom links and background delivery. Expo Go and the APK have separate data.

## 3. Verify the existing Expo link
The project is already linked to account `surajsahumrj`, slug `unhaul`, project ID `0727823f-3a48-474a-a7f3-1d50371fb437`. Do not run `eas init` or create another project. Use the existing login. The CLI below is pinned to the requested version; enter credentials only at Expo prompts. Do not paste passwords, tokens or keystores into source code or chat.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd --yes eas-cli@28.4.1 whoami
npx.cmd --yes eas-cli@28.4.1 project:info
```
Verify the output matches the existing account and project. The preview profile selects EAS environment `preview`; before building, add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to that environment in Expo's project settings. These are public client configuration values, not a service-role key. Check build quota in the Expo dashboard. EAS builds upload source to Expo.

## 4. Prepare a Windows preview build

Git for Windows 2.56.0 failed with exit 128 when EAS used a file URL containing the apostrophe in Shalu's Project. Quoting the shell command and URL encoding did not fix the Git transport. A direct local clone to a short path worked. Keep the working repository where it is. Use a fresh local clone for each new build so old copies never supply stale code.

First save all intended application updates in Git. In PowerShell, create an isolated copy from the **outer** repository. A clean working tree ensures the clone contains the latest source. Run these steps after the upload exclusions and this guide have been committed.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul"
if (git status --porcelain) { throw 'Review and commit intended source changes first.' }
$rev = git rev-parse HEAD
$dir = "D:\UnhaulBuild-$(Get-Date -Format yyyyMMdd-HHmmss)"
git clone --no-hardlinks . $dir
if ($LASTEXITCODE -or (git -C $dir rev-parse HEAD) -ne $rev) { throw 'Check the clone.' }
Set-Location "$dir\unhaul-app"
npm.cmd ci --no-audit --no-fund
if ($LASTEXITCODE) { throw 'Dependency installation failed.' }
npx.cmd --yes eas-cli@28.4.1 build:inspect -p android -s archive -e preview -o "$dir-inspect"
Get-ChildItem -Recurse -Force -File "$dir-inspect" | Select-Object FullName
npx.cmd --yes eas-cli@28.4.1 account:usage surajsahumrj --non-interactive
```

Check the archive for the app source, lockfile, configuration and branding. Verify that credentials, environment files, databases, photos from users, backups, dependencies, Git metadata and build outputs are absent. The outer .easignore supersedes Git ignore rules for EAS. Keep its literal .git entry without a trailing slash. The build gets both client variables from the preview environment. Do not copy .env.local into the clone.

Only run the following in that same clone after approval and confirming free Android capacity. The command uploads source, starts one internal APK job and requires the existing signing configuration. Keep the resulting link private. Verify cloud access rules separately before using real account data.

```powershell
npx.cmd --yes eas-cli@28.4.1 build --platform android --profile preview --non-interactive --freeze-credentials
```

Use the following interactive manager to inspect or securely back up Android credentials. Store any downloaded files outside this project in a secure location.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd --yes eas-cli@28.4.1 credentials --platform android
```

Wait for Finished, then download the APK from your own build. Save it as `D:\Projects\Shalu's Project\Unhaul\releases\UNHAUL-v1.0.0-rc.2.apk`. Open it on your Android phone, approve installation for that source only if required, and revoke that permission after installation. Launch UNHAUL without Metro. Run [Android acceptance](ANDROID_TEST_PLAN.md) and record actual results in [PHONE_TEST_RESULTS.md](PHONE_TEST_RESULTS.md). Keep the RC filename until physical-device release checks pass. See [Expo APK instructions](https://docs.expo.dev/build-reference/apk/).

## Identity and updates
- Android application ID `app.unhaul.cyclebreaker` is preserved. The v1.0.0-rc.2 APK uses native version 1.0.0 and versionCode 2. Current source reserves versionCode 3 for the next build. Readiness status: [APK readiness report](pre-release-audit/09_APK_READINESS_REPORT.md).
- EAS reads the local version. For each update increment android.versionCode in app.json, retain the package and signing identity and install over the previous build. Update visible version and release labels for subsequent releases. Do not downgrade a migrated database.
- If installation reports a signature mismatch, verify the original signing key. Uninstalling removes records. A Play-signed installation may differ from an EAS preview. Use a separate test phone if necessary.
- Login fails → check connectivity and account verification. Incompatible Expo Go → match SDK 58. QR fails → check private Wi-Fi, VPN and Windows firewall. Missing module → restore dependencies on a clean checkout and restart Metro. Native changes require a rebuilt APK. Inspect the first failed step in EAS logs before retrying.
- A cloud build needs no local Android Studio installation. This Windows workspace has no detected Android SDK. No native compilation, signing or EAS free-quota availability has been verified.
