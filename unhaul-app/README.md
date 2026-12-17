# UNHAUL • v1.0.0-rc.3

TRACK spending in INR, PAUSE an impulse and RETHINK a purchase with the things you own. This individual Android campaign companion uses Expo SDK 58, React Native, TypeScript, Expo Router and SQLite. Guest use remains offline and local; optional Supabase accounts use separate local databases with cloud sync. Android 1.0.0 uses versionCode 3 for the private standalone preview. Device acceptance and live cloud checks remain pending. The rc.2 pre-release audit (brand, UI, accessibility, security review, tests and APK readiness) is in [docs/pre-release-audit](docs/pre-release-audit/11_FINAL_HANDOVER.md).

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
- [Pre-release audit and handover (rc.2)](docs/pre-release-audit/11_FINAL_HANDOVER.md) · [Release handover](docs/PHASE_HANDOVER.md) · [Limitations and roadmap](docs/LIMITATIONS_AND_ROADMAP.md) · [Changelog](CHANGELOG.md)

## Checks
```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
```
Brand assets are generated from the official `FINAL LOGO FOLE.png` and `FINAL SYMBOL.png` by `scripts/generate-brand-assets.py` (Python 3 with Pillow); `brand.test.mjs` keeps them in line with Android icon rules.
