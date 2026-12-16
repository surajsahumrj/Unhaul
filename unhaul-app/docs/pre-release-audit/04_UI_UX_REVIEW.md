# 04 · UI/UX review

## Design system (now central)
`theme.ts` holds every token; `ui.tsx` exposes the components. Screens no longer hard-code brand colours or font names.

| Token group | Values |
|---|---|
| Colours | navy `#1F253D`, lime `#C5F040`, beige `#F4EBDD`, white; muted `#4F5468`, mutedOnDark `#AEB3C4`, placeholder `#5B5F70`, track `#DCD2C2`, trackOnDark `#3A4160`, hairline `#CFC4B2`, danger `#B42318`, success `#1F6B3A`, warning `#8A5A00`, disabled `#9CA0AE` |
| Fonts | Display **Anton 400**; body **Montserrat 500 / 600 / 700** (`Body`, `Semi`, `Bold`). Both SIL OFL 1.1, bundled with `@expo-google-fonts` |
| Type scale (dp) | display 32–40 · title 28–36 · section 22 · card 18 · body 15 · support 13 · label 12 · button 15 · figure 28/40; display text capped at 1.5× font scaling |
| Spacing / shape | 4-pt spacing scale, screen padding from tokens, radius 6 / 8 / pill, 1.5 dp borders |
| Sizes | touch 48, button 56, content max width 640 |
| Fluid sizing | `fluid(width, min, max, ratio)` clamps headline size to screen width |

### Components
`Page` (safe area, keyboard avoiding, max width) · `Title` (header role) · `Statement` (campaign line) · `Heading` · `Label` · `Copy` · `Panel` · `Action` (primary / secondary / danger, disabled, hint) · `BackLink` · `Input` (white field, error state) · `NameField` · `Notice` (info / error / success / warning with icon, polite live region) · `Empty` (dashed) · `Bar` (labelled progress) · `Toggle` (labelled switch) · `Mark` / `Logo` · `useHardwareBack`. Finance: `Field`, `Choices` (pill radio chips with check icon), `Month` (chevron control), `Summary`, `Transactions`.

## Screen-by-screen changes
| Screen | Before | After |
|---|---|---|
| Splash / loading | Plain text on beige; hang on font error | Navy, official symbol, lime spinner; never blocks on fonts |
| Onboarding | Placeholder mark on black | Official symbol and logo on navy; "No account required · works offline" |
| Tab bar | Black bar, colour-only active state | Navy 60 dp bar, Pause as lime pill, underline cue for active tab (not colour alone) |
| Home | Single column, title style campaign line | Logo header, campaign `Statement`, wrapping stat row, reminder in lime panel, discreet-mode note |
| Spend | Square month buttons, plain rows | Chevron month control, over/left budget label with white bar when over, icon rows with signed amounts |
| Pause cart | Stacked text | Header panel with potential vs avoided line, filter chips, progress bars |
| Want detail / editor | "✓" glyph boxes, cancel looked like an action | Feather checks, compact BackLink "Cancel", square photo, discard confirmation |
| Impact | Avoided spending could read as savings | "Estimate … not money saved in your account" |
| Receipt | Placeholder mark | Official logo, navy band, Toggle privacy rows |
| Profile | Flat list | Sections (You / Notifications / Privacy & data / Support), sync status, app version from Expo constants |
| Account | Raw errors, internal admin note | Friendly errors in Notices, busy-disabled buttons, sign-out explanation |
| Privacy | False cloud statement, wrapping switches | Account-aware copy, Danger zone, Toggle rows |
| Destructive actions everywhere | Mixed styles | `danger` tone (red outline/text) and system dialogs with "Cancel" as the cancel style |

## Accessibility (WCAG 2.1 AA target)
| Pair | Ratio | Use |
|---|---|---|
| navy on beige | 12.8 : 1 | body, titles |
| navy on lime | 11.4 : 1 | primary buttons |
| lime on navy | 11.4 : 1 | figures on dark panels |
| muted `#4F5468` on beige | 6.3 : 1 | secondary text |
| mutedOnDark `#AEB3C4` on navy | 7.2 : 1 | inactive tabs, meta on dark |
| danger `#B42318` on beige | 5.6 : 1 | destructive actions, errors |
| placeholder `#5B5F70` on white | 6.3 : 1 | input placeholders |
| navy switch thumb on beige | 12.8 : 1 | switch state (the off track `#9CA0AE` is 2.2 : 1, so the thumb, not the track, carries the state) |

Ratios computed with the WCAG relative-luminance formula.

- All buttons, chips, rows, toggles and back links are ≥ 48 dp tall (tokens `size.touch` / `size.button`).
- Roles: headers on titles, `radio` + `selected` on chips, `switch` with the visible label as accessible name, `checkbox` on receipt rows, polite live region for Notices.
- Decorative day grid hidden from screen readers; a text summary ("Day 1 of 21, 0% waited") is read instead.
- Colour is never the only state cue (check icons on chips, underline on active tab, text on progress).
- Text scales with the system setting; large display text is capped at 1.5× so it cannot overflow narrow screens, body text is not capped.

## Remaining UX items (not blockers)
- Native Android `Switch` rendering differs from the web preview; confirm the off state is visible on device.
- No dark theme (app is fixed light, `userInterfaceStyle: light`), intentional for the brand.
- No in-app import of the JSON export.
- TalkBack order and announcements need a device pass ([10](10_MANUAL_ANDROID_TEST_PLAN.md) §2).

Visual evidence (web preview, **not native proof**): `web-preview/core-screens-360dp.png`, `web-preview/receipt-redaction.png`.
