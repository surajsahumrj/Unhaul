# 05 · Responsive design report

## Rules implemented
- **Width range 320 → 600+ dp.** Headlines use `fluid()` (title 28–36, statement 32–40, figures 28/40) so they shrink on 320 dp phones and stop growing on tablets.
- **Max content width 640 dp.** `Page` centres content on foldables and tablets instead of stretching lines across the screen.
- **Wrapping rows.** Stat rows use `flexWrap` with `flexBasis 130`, chips wrap, toggles keep the label flexible and the switch fixed (`Toggle`).
- **Safe areas and edge-to-edge.** Android 15+ (targetSdk 36) draws edge-to-edge. `Page` uses `SafeAreaView` for top/bottom insets; the tab bar sits above the gesture/3-button navigation area through the navigator's inset handling.
- **Keyboard.** `KeyboardAvoidingView` in `Page`; the manifest uses `adjustResize` (verified in a throwaway prebuild). Forms scroll with `keyboardShouldPersistTaps`.
- **Orientation.** Locked to portrait (`app.json` and manifest `screenOrientation="portrait"`), matching the single-column design.
- **Font scaling.** Body text follows the system font scale without a cap; display text is capped at 1.5× to keep 320 dp layouts intact. Everything scrolls, so large text never clips actions.

## Measured in the web preview (react-native-web, Chromium)
Horizontal overflow = `document.scrollWidth − innerWidth`.
Re-measured on the final build across 21 routes (all 5 tabs, all 14 stack screens, the new-want form and the expense form), in a fresh Guest session with no records:
| Width | Routes | Overflowing routes |
|---|---|---|
| 320 dp | 21 | none (0 px) |
| 360 dp | 21 | none |
| 412 dp | 21 | none |
| 600 dp | 21 | none; content capped at 640 dp and centred |

Populated-data screens (Home with budget and pauses, Spend with rows, receipts with items) were captured earlier at 320/360/412/600 dp and visually checked.

Toggle rows (privacy, settings, reminders) were re-measured after the fix: each switch is vertically centred on its label line at both 320 and 360 dp.

Evidence: `web-preview/home-320-360-412-600dp.png`, `web-preview/core-screens-360dp.png`.

## Limits of this evidence
Web rendering is **not** proof of native Android behaviour. It does not exercise: the Android font renderer and system font scale, native `Switch`, the soft keyboard, display cutouts, gesture vs 3-button navigation insets, or TalkBack. These are in the manual plan ([10](10_MANUAL_ANDROID_TEST_PLAN.md) §3–§5) and are **NOT TESTED** in [08](08_COMPLETE_TEST_REPORT.md).

## Recommended device matrix
| Class | Example | Why |
|---|---|---|
| Small | 320–360 dp, Android 9–11 (API 28–30) | narrowest layout, older WebView-free text rendering |
| Typical | 393–412 dp, Android 14–16 | main audience, edge-to-edge, themed icons |
| Large | foldable inner screen or 7–8" tablet (600+ dp) | max-width layout |
| Settings | Font size largest + Display size largest; 3-button nav | worst-case scaling and insets |
