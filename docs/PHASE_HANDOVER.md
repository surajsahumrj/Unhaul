# Phase 4 • v0.4.0
Start with README.md. Test with docs/TEST_REPORT.md. Home and Spend share real SQLite totals. Spend provides the monthly budget, income, expense editor, charts and transaction history. Pause is functional. Impact now includes receipts, activity history, inventory, calculator, purchase reviews and monthly reports. Use docs/PHASE4_PHONE.md before acceptance. No sample records or APK. Physical Android verification is pending.

## Save and back up
Save edits with Ctrl+S. From PowerShell create a source archive and a full Git history bundle. Use new filenames for later backups.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
git status --short
git archive --format=zip --output=..\unhaul-v0.4.0.zip v0.4.0
git bundle create ..\unhaul-v0.4.0.bundle --all
git bundle verify ..\unhaul-v0.4.0.bundle
```
Status lists unsaved-to-Git changes. Archive captures tagged files. Bundle captures committed history. Verify checks readability and prerequisites. Copy the ZIP, bundle and adjacent Campaign Concept.md to another drive. Dependencies can be restored with npm.cmd ci. Device preferences and all SQLite data are outside Git.

To recover a separate working copy from the bundle use a new destination.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul"
git clone .\unhaul-v0.4.0.bundle recovered-unhaul
Set-Location recovered-unhaul
git switch -c restore-phase-four v0.4.0
npm.cmd ci
npm.cmd start
```
Clone creates a repository, switch opens the tagged snapshot on a new branch, ci restores packages and start serves the app.

Await approval before Phase 5 final integration, challenges and release.
