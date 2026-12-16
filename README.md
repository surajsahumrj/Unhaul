# UNHAUL • v1.0.0-rc.1

TRACK spending in INR, PAUSE an impulse and RETHINK a purchase with the things you own. This individual Android campaign companion uses Expo SDK 58, React Native, TypeScript, Expo Router and SQLite. Guest use remains offline and local; optional Supabase accounts use separate local databases with cloud sync. Database setup, security verification, signed builds and physical Android acceptance are pending.

## Start on Windows
In PowerShell with Node 22.23.4 and npm 10.9.9, enter the repository, restore locked dependencies on a fresh checkout and start Metro.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd ci
npm.cmd start -- --clear
```

Scan with SDK 58 Expo Go on the same private network. Stop with Ctrl+C. For standalone installation, follow the [APK guide](docs/INSTALL_ANDROID.md). To configure account sync, follow [Supabase setup](docs/SUPABASE_SETUP.md).

## Handover
- [User guide](docs/USER_GUIDE.md) · [Features](docs/PRODUCT_REQUIREMENTS.md) · [Campaign demo and QR planning](docs/CAMPAIGN.md)
- [Architecture and database](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Development log](docs/DEVELOPMENT_LOG.md)
- [Results and check commands](docs/TEST_REPORT.md) · [Android acceptance](docs/ANDROID_TEST_PLAN.md)
- [Release handover](docs/PHASE_HANDOVER.md) · [Limitations and roadmap](docs/LIMITATIONS_AND_ROADMAP.md) · [Changelog](CHANGELOG.md)
