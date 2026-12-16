# Install UNHAUL • v1.0.0-rc.1

The source is ready for a signed Android build. No APK or App Bundle was generated in this session. The installed app needs no personal account or server. EAS cloud builds require a developer account and upload the project source. No public store publication is part of these steps.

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

## 3. Sign in and link EAS
Create a free developer account at [Expo signup](https://expo.dev/signup) or use your existing account. Verify your email. The CLI below is pinned to the version checked here. Enter credentials only at Expo prompts. Do not paste passwords, tokens or keystores into source code or chat.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd --yes eas-cli@28.4.1 login
npx.cmd --yes eas-cli@28.4.1 whoami
npx.cmd --yes eas-cli@28.4.1 init
git diff -- app.json
```
Login authenticates this computer. Whoami should show your own username. Init creates or links an Expo project. Choose your own account and the unhaul-app project. Do this once. Check the resulting project ID in app.json. Save the association to your private repository. Both build profiles are already defined in eas.json. See [Expo build setup](https://docs.expo.dev/build/setup/).

## 4. Generate a directly installable preview APK
Check your Expo account's available free Android builds before starting. Stop if a paid upgrade or charge is required. Running the command sends project source to EAS and starts a remote build. Keep the resulting internal download link private.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd --yes eas-cli@28.4.1 build --platform android --profile preview
```
For a new package choose **Generate new keystore** when prompted. If updating a previously distributed build, use its original signing credentials. EAS can manage them. Preserve access to the owner account. Use the following interactive manager to inspect or securely back up Android credentials. Store any downloaded files outside this project in a secure location.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd --yes eas-cli@28.4.1 credentials --platform android
```

Wait for Finished, then open the build details URL on your Android phone. Download the APK from your own build, open it, approve installation for that source only if required, and revoke that permission after installation. Launch UNHAUL without Metro. Run [Android acceptance](ANDROID_TEST_PLAN.md) before presenting it. See [Expo APK instructions](https://docs.expo.dev/build-reference/apk/).

## 5. Optional App Bundle
Only after device acceptance and approval, and with available quota, use this command to generate a signed AAB. It does not submit to Google Play.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npx.cmd --yes eas-cli@28.4.1 build --platform android --profile production
```
An AAB is a store artifact. Use the APK for direct installation. Neither profile enables auto-submit. No Play listing or paid service was created.

## Identity and updates
- Android application ID app.unhaul.cyclebreaker is proposed for this project. Confirm ownership and availability before first public distribution. Both profiles share it. The app name is UNHAUL, native version 1.0.0, versionCode 1, source tag v1.0.0-rc.1.
- EAS reads the local version. For each update increment android.versionCode in app.json, retain the package and signing identity and install over the previous build. Update visible version and release labels for subsequent releases. Do not downgrade a migrated database.
- If installation reports a signature mismatch, verify the original signing key. Uninstalling removes records. A Play-signed installation may differ from an EAS preview. Use a separate test phone if necessary.
- Login fails → check connectivity and account verification. Incompatible Expo Go → match SDK 58. QR fails → check private Wi-Fi, VPN and Windows firewall. Missing module → restore dependencies on a clean checkout and restart Metro. Native changes require a rebuilt APK. Inspect the first failed step in EAS logs before retrying.
- A cloud build needs no local Android Studio installation. This Windows workspace has no detected Android SDK. No native compilation or signing was verified.
