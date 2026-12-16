# Verification • v0.1.0
Run in PowerShell. The commands check TypeScript, lint rules, preference logic, package versions, project health and Android production bundling in that order.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npx.cmd expo install --check
npx.cmd --yes expo-doctor
npx.cmd expo export --platform android
```
The Node test runner may report module type detection for the TypeScript import. It uses a memory adapter.

## Physical Android checklist • pending
1. Launch via README. Confirm welcome, three messages in order, Android Back through steps and optional name. Test Skip Intro on a fresh install or second device.
2. Continue as guest. Confirm ₹0, unset budget, empty activity and no active challenge.
3. Visit all five tabs, both Home shortcuts and About. Check Android Back returns to Profile.
4. Save a name and disable the reminder. Return Home, verify the greeting and absence of reminder. Close the project, reopen from the same Metro server and confirm Home opens with settings retained.
5. Clear the name, enable reminder, save and check Guest. Test keyboard access, landscape, large system text and scrolling.
6. No real purchase recording or device notifications are expected.

## Results • 16 December 2026
- Strict TypeScript and ESLint passed after correcting icon colours and startup state handling.
- Five storage tests passed including blank and Unicode names, first run, malformed preferences and write failure.
- Expo install --check passed. Expo Doctor 20/20 passed.
- Android export succeeded with 1,294 modules. Local Expo Go server supplied Android manifest and development bundle (HTTP 200). Initial sandbox DevTools cache denial was resolved by relaunching with normal cache access.
- npm audit reported six moderate findings via css-what and minimatch. Forced fixes would downgrade react-native-svg and Expo across major versions. Monitor for compatible patches. npm also flagged ESLint 9 as deprecated.
- No phone or emulator connected. Native rendering, hardware back, launch timing and actual AsyncStorage across restarts remain unverified.
