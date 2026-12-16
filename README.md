# UNHAUL. • v0.1.0
Offline-first React Native campaign companion. Phase 1 covers navigation and local personalisation. No accounts or financial permissions.

## Run on Android
Use a PowerShell terminal in VS Code. Each command block starts by selecting the project directory. The double quotes protect the space and apostrophe.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd start
```

Start launches Metro, which serves the app while you develop. Keep the terminal open. On Android, install [Expo Go for SDK 58](https://expo.dev/go?device=true&platform=android&sdkVersion=58). Connect phone and PC to the same private Wi-Fi. Allow Node on private networks if prompted. Choose Scan QR code in Expo Go and scan the terminal code. First bundle can take a while. Expect UNHAUL welcome on first use, Home on subsequent launches. Expo Go may display its own launch screen before the in-app mark. Stop Metro with Ctrl+C.

## Restore dependencies on a new machine
Install Node.js 22.23.4 with npm and Git for Windows. Extract the backup first. Use this only for a fresh or clean dependency restore. npm ci replaces node_modules from package-lock.json.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
node -v
npm.cmd -v
git --version
npm.cmd ci
```
The first three commands print tool versions. No global Expo CLI required.

## Troubleshooting
- Incompatible project message → match Expo Go to SDK 58 using the link above.
- No connection → disable a VPN temporarily on a trusted network, avoid isolated guest Wi-Fi, and check the private firewall rule. Try another network.
- Stale bundle → stop Metro, then run the command below to rebuild the cache.
- Script execution blocked → use npm.cmd and npx.cmd as written.
- Settings failed → check free phone storage and retry. Removing Expo Go data can erase local preferences.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd start -- --clear
```

See docs/TEST_REPORT.md for checks, docs/PHASE_HANDOVER.md for backup, and docs/DEVELOPMENT_LOG.md for setup.
