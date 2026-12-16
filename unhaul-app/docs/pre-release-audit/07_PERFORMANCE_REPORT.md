# 07 · Performance report

> Measured here: bundle size, synthetic database load, sync scheduling. **Not measured:** cold start, frame rate, memory and battery on a real Android device (no emulator support in the audit environment: no KVM). These are NOT TESTED and are listed in [10](10_MANUAL_ANDROID_TEST_PLAN.md) §11.

## Bundle
| Build | Hermes bundle | Assets |
|---|---|---|
| rc.1 (previous report) | ≈ 3.2 MB | — |
| rc.2 (`npx expo export --platform android`, 1,523 modules) | 4,022,114 bytes (≈ 3.8 MiB) | 33 files incl. fonts and brand PNGs |

The increase comes mainly from supabase-js and the account/sync code added after rc.1, plus the Montserrat SemiBold weight. Fonts are loaded once at start; brand PNGs are 18–74 KB each.

## Changes made for performance
| Change | Effect |
|---|---|
| Cloud sync debounced 2 s after local writes (`finance/context.tsx`) | A burst of edits (e.g. a 7-step reflection) triggers one pull+push instead of one per write; manual "Sync now" still immediate |
| Font failure no longer blocks start | Removes an infinite-wait path |
| Shared `Bar`, `Toggle`, `Notice` components | Less duplicated layout code per screen |

## Existing design that already performs well (reviewed, unchanged)
- Synchronous expo-sqlite with indexes on dates, foreign keys and `(user_id, modified_at)` on the server side.
- Inventory lists load 20 items at a time and omit photo blobs; receipt history loads details on demand.
- JSON export streams row by row (generator), so large ledgers do not build one huge string in memory.
- Notifications reconciliation is serialised and the upcoming queue is capped.
- Photos are limited to ≈ 1.2 MB base64 and compressed (quality 0.45) by the picker.

## Synthetic load (automated, `release.test.mjs`)
1,000 expenses totalling 1,001,000 paise and 15 pauses producing 58 distinct scheduled events: totals exact, planner capped, test passes inside the normal suite time (the whole 50-test suite runs in under 1 s on Node 22).

## Known risks
- The Purchase "link existing expense" list is not paged (O-1 in [02](02_CODE_REVIEW.md)).
- First sign-in on a device with many cloud records performs a full pull; time on a slow network is unmeasured.
- Receipt PNG capture (view-shot) memory on low-end devices is unmeasured.
