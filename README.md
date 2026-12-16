# UNHAUL. • v0.4.0
Offline-first React Native campaign companion. Phase 4 adds receipts, monthly impact reports, trigger patterns, activity logs, inventory, cost per use and purchase reviews. No accounts or financial permissions.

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
- Settings failed → check free phone storage and retry. Removing Expo Go data can erase all local transactions and preferences.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd start -- --clear
```

See docs/TEST_REPORT.md for checks, docs/PHASE_HANDOVER.md for backup, and docs/DEVELOPMENT_LOG.md for setup.

## Track your spending
Spend opens the current month. Use arrows to change months and tap the month to return to today. Set a budget independently of income. Enter rupees without commas, for example 120.45. Use YYYY-MM-DD for dates. Entries in a different month default to its first day. The entered date determines which month receives the record.

Tap a recent item or open Transaction history to view, edit or delete it. Filters combine within the selected month. Tap a selected chip again to clear it. Home always shows the current month. A new category becomes available when the expense is saved. It stays available if that expense is deleted.

All financial records live in local SQLite. No data sync or device-data backup is included. Use test amounts until you have verified your device. Do not clear Expo Go storage to troubleshoot.

## Pause a want
Home → Pause a want or Pause → Pause a want. Enter the details, optionally choose a photo and reflect before starting. Use Active for open wants and Archive for exemptions and final choices. Open a product to review progress, reflections and decisions. BUY INTENTIONALLY lets you record an actual payment or link an existing expense.

See [Android acceptance checklist](docs/PHONE_CHECKLIST.md) for launch commands, simulation and expected results. Preview time is temporary. Anything saved in preview is real data. The database now uses version 3. Opening it with an older app version is unsupported.

## Rethink
Open Impact for all-time figures and the five tools. [Android instructions and test cases](docs/PHASE4_PHONE.md) cover receipts, file export and sharing. Only saved decisions determine spending avoided. Receipt history stores the preview explicitly saved, including any visible personal details. Deleting the source product does not delete history copies, shared copies or PNGs. Remove those separately.

This version upgrades SQLite to schema 3. Avoid downgrading over the same phone data. Source archives and Git bundles do not contain local records or photos.
