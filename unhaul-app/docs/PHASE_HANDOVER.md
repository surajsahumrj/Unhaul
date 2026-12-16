# Phase 5 handover • v1.0.0-rc.1

Use the [installation guide](INSTALL_ANDROID.md) and [Android test plan](ANDROID_TEST_PLAN.md) before release. Native version 1.0.0 (code 1), proposed package app.unhaul.cyclebreaker. Confirm identifier ownership, link the correct Expo project and retain the same signing key for upgrades. No publishing or paid build authorised. The [test report](TEST_REPORT.md) separates completed checks from open release gates.

## Recover the source
The sibling ZIP contains tagged source. The Git bundle includes history and tags. Neither contains installed packages, phone records or signing credentials. From the parent workspace in PowerShell, verify the bundle, clone to a new folder and create a working branch at the candidate tag.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul"
git -C unhaul-app bundle verify ../unhaul-v1.0.0-rc.1.bundle
git clone ./unhaul-v1.0.0-rc.1.bundle restore-rc1
Set-Location restore-rc1
git switch -c review-rc1 v1.0.0-rc.1
npm.cmd ci
```
