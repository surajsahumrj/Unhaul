# 08 · Complete test report

Date 16 December 2026 · Linux container · Node 22.23.5 · Expo SDK 58.1.3 · build under test: working tree of the audit commit (1.0.0-rc.2, versionCode 2).

Status key: **PASS** = executed and met the expectation · **FAIL** = executed and did not · **BLOCKED** = cannot be executed here (missing credentials, device or network host) · **NOT TESTED** = executable in principle but not run in this audit (needs a physical device).

No result below was estimated or invented. Web-preview results come from a react-native-web build of this code in a throwaway copy; they prove UI logic and layout in Chromium, **not** native Android behaviour.

## 1. Static and build checks
| Check | Command | Result |
|---|---|---|
| TypeScript strict + unused locals | `npx tsc --noEmit --noUnusedLocals` | **PASS** (0 errors) |
| ESLint (Expo config) | `npx eslint .` | **PASS** (0 problems) |
| Node test suites | `npm test` | **PASS** 50 / 50 (baseline before audit: 46 / 46) |
| Android JS export | `npx expo export --platform android` | **PASS** 1,523 modules, Hermes 4,022,114 bytes, 33 assets |
| Bundle string scan | JWT / service_role / admin / dev-clock / placeholder text | **PASS** none (only supabase-js library guard strings) |
| Expo config resolution | `npx expo config --type public` | **PASS** owner, projectId, package, versionCode 2, new assets |
| Native prebuild (throwaway copy) | `npx expo prebuild --platform android --no-install` | **PASS** manifest/resources inspected ([09](09_APK_READINESS_REPORT.md)) |
| Dependency audit | `npm audit` (no `--force`) | **PASS with advisories**: 6 moderate, 0 high/critical ([06](06_SECURITY_AND_DATABASE_AUDIT.md) §6) |
| expo-doctor | `npx expo-doctor` | 18 / 20 **PASS**; 2 **BLOCKED** (config schema and React Native Directory checks need `api.expo.dev` / `exp.host`, not reachable from this environment). rc.1 recorded 20 / 20 on Windows |

## 2. Automated test suites (50 tests)
| Suite | Tests | Covers | Result |
|---|---|---|---|
| storage | 4 | first launch, invalid state, failed write, preference isolation | PASS |
| finance | 8 | migration, paise & Indian formatting, income/expense CRUD, budgets, rollback, month boundaries & leap day, filters, persistence | PASS |
| pause | 7 | v1→v2 upgrade, independent timers, 21-day wait, 7 reflections, early exit, urgent/essential bypass, override + linked expense + duplicate guard, input validation | PASS |
| impact | 9 | v2 upgrade, receipt eligibility & hidden fields, capture destinations, linked purchases once per series, rounds/extensions, calculator maths, activities, reviews, PNG logo bytes | PASS |
| release | 9 | schema 3 upgrade, challenges, history, inventory, planner, export (**now asserts schema 5**) & reset, assets & EAS profiles, reminder reconciliation, 1,000-row load | PASS |
| auth | 7 | Guest/account DB names, UUID validation, preference isolation, sync migration, account-scoped queue, **new: account reset queues cloud deletes incl. cascaded photos** | PASS |
| sync | 2 | cloud preferences applied once, remote photo restore by natural key | PASS |
| brand | 3 | **new**: originals byte-identical, launcher/adaptive/monochrome/notification/splash rules, all referenced images exist, no `#111111` | PASS |

## 3. End-to-end flows (web preview, Chromium 360 dp, final build)
| # | Flow | Result |
|---|---|---|
| 1 | Onboarding completes to Home | PASS |
| 2 | Decision UNHAUL IT saved | PASS |
| 3 | Decision REUSE INSTEAD saved | PASS |
| 4 | Early override BUY INTENTIONALLY saved (confirmation shown) | PASS |
| 5 | Double-tap on save creates exactly one want | PASS |
| 6 | Avoided total = ₹2,500 + ₹1,500, bought item excluded | PASS |
| 7 | Linked expense recorded for bought item | PASS |
| 8 | Linked expense appears in Spend | PASS |
| 9 | Spend total includes the ₹999 purchase | PASS |
| 10 | Receipt lists only skipped/reused items | PASS |
| 11 | Receipt total ₹4,000 | PASS |
| 12 | Receipt privacy: names hidden → "Item 1", real names absent from the ticket | PASS (first run FAILED on a test-selector bug, not an app bug; selector fixed and re-run) |
| 13–15 | Impact: ₹4,000 avoided, 2 abandoned, 1 bought | PASS |
| 16 | Deleting an expense removes it from Spend | PASS |
| 17 | Invalid amount rejected with clear message | PASS |
| 18 | Calculator: ₹2,000 − 25 % = ₹1,500; ₹50 per use | PASS |
| 19–20 | Challenge check-in recorded; second check-in same day refused | PASS |
| 21–22 | Guest erase returns to onboarding and clears the cart | PASS |
| 23 | Records persist after full reload | PASS |

Harness note: react-native-web's `Alert` is a no-op, so the throwaway copy patched it to choose the confirming button. Native confirmation dialogs themselves are NOT TESTED.

## 4. Visual and responsive checks (web preview)
| Check | Result |
|---|---|
| 21 routes × 320 / 360 / 412 / 600 dp horizontal overflow | **PASS** 0 px everywhere |
| Toggle rows keep the switch beside the label at 320/360 dp | **PASS** (after fix) |
| Screenshots reviewed: all tabs, forms, want detail, account, privacy, receipt (full and redacted) | **PASS** visual review; evidence in `web-preview/` |

## 5. Cloud / Supabase
| Test | Result |
|---|---|
| Sign up, confirm email, sign in, sign out | **BLOCKED** (no project credentials or test accounts) |
| Password reset via email link | **BLOCKED** |
| Two-account RLS isolation (`node supabase/security-check.mjs`) | **BLOCKED** |
| Private photo bucket isolation | **BLOCKED** |
| Offline edits → reconnect → sync; two-device conflict | **BLOCKED** |
| Reinstall and restore from cloud | **BLOCKED** |

## 6. Native Android (requires a device; none available, no KVM for an emulator)
| Test | Result |
|---|---|
| APK install, cold start, splash, adaptive and themed icon | NOT TESTED |
| Font scale 1.3 / 1.5 / 2.0, display size largest | NOT TESTED |
| TalkBack navigation and announcements | NOT TESTED |
| Soft keyboard over forms, hardware/gesture back (incl. new editor back handling) | NOT TESTED |
| Notification permission, delivery, tap-through | NOT TESTED |
| Photo picker, PNG save to folder, share sheet, JSON export | NOT TESTED |
| Gesture vs 3-button navigation insets, display cutout | NOT TESTED |
| Upgrade install over rc.1 keeps data | NOT TESTED |
| Performance (start time, scrolling, memory) | NOT TESTED |

Every NOT TESTED and BLOCKED row has a step-by-step procedure in [10](10_MANUAL_ANDROID_TEST_PLAN.md).

## Totals
| Status | Count |
|---|---|
| PASS | 8 static/build (expo-doctor counted under BLOCKED) + 50 unit + 23 flows + 3 visual = **84** |
| FAIL (open) | **0** |
| BLOCKED | 6 cloud + 2 expo-doctor checks = **8** |
| NOT TESTED | **9** native areas |
