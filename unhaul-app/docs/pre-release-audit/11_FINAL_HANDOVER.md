# 11 · Final handover — UNHAUL 1.0.0-rc.2 pre-release audit

## Conclusion: **CONDITIONALLY READY FOR TEST APK**
The code, branding, design system and automated checks are ready for a privately distributed **preview (test) APK**. This is not a final release and not a verified signed preview: no APK has been built, and nothing has been tested on an Android device or against the live Supabase project. v1.0.0 is **not** declared final.

**Conditions before building:**
1. The owner explicitly approves the EAS preview build.
2. The Expo dashboard confirms free build allowance, with no paid upgrade.
3. Either build Guest-only, or first complete the Supabase steps in [06 §7](06_SECURITY_AND_DATABASE_AUDIT.md): apply the migration, set the env vars, and pass `security-check.mjs`.

**Conditions before calling it a verified signed preview:** run the [manual Android plan](10_MANUAL_ANDROID_TEST_PLAN.md) §1–§8 on two devices, plus §9–§10 if accounts are enabled. Close any Critical or High finding.

## Where everything is
| # | Document |
|---|---|
| 01 | [Project inventory and checkpoint](01_PROJECT_INVENTORY.md) |
| 02 | [Code and feature review, findings](02_CODE_REVIEW.md) |
| 03 | [Brand identity audit](03_BRAND_IDENTITY_AUDIT.md) |
| 04 | [UI/UX review and design system](04_UI_UX_REVIEW.md) |
| 05 | [Responsive design](05_RESPONSIVE_DESIGN_REPORT.md) |
| 06 | [Security, auth and database](06_SECURITY_AND_DATABASE_AUDIT.md) |
| 07 | [Performance](07_PERFORMANCE_REPORT.md) |
| 08 | [Complete test report](08_COMPLETE_TEST_REPORT.md) |
| 09 | [APK readiness](09_APK_READINESS_REPORT.md) |
| 10 | [Manual Android test plan](10_MANUAL_ANDROID_TEST_PLAN.md) |
| `web-preview/` | Web-preview screenshots (not native evidence) |

## Findings summary
| Severity | Found | Fixed | Open |
|---|---|---|---|
| Critical | 1 (official brand unused) | 1 | 0 |
| High | 2 (false privacy copy; startup hang on font error) | 2 | 0 |
| Medium | 6 (admin text in login; raw auth errors; sync per write; missing ✓ glyph; draft loss on back; switch rows and accessible names) | 6 | 0 |
| Low | 4 (dead Guide.tsx; "Saved on this device" toast; export schema 4; default primary colour) | 4 | 0 |
| Open risks (documented, not defects proven here) | SecureStore 2048-byte warning; recovery deep link untested; storage bucket has no size or MIME limit; unpaged purchase link list; 6 moderate npm advisories | — | 5 |
| Blocked verification | Supabase auth, sync, RLS, photos | — | 6 tests |

## Rules respected
- Official logo files are untouched, with byte-identical copies in the app. Campaign lines are unchanged.
- Owner `surajsahumrj`, project ID `0727823f-3a48-474a-a7f3-1d50371fb437` and package `app.unhaul.cyclebreaker` are unchanged.
- No secrets in code, docs or the bundle. No service-role key used. No RLS policy weakened. No raw passwords stored.
- No `npm audit fix --force`. No dependency changes.
- No EAS build, no signing credentials, no AAB, no publishing or store submission. No paid service enabled.
- No destructive Git commands or force-push, and no existing tag moved. Removed files are recoverable from `a4b3ddd`.
- No user data deleted. Tests used synthetic data in memory or in a throwaway browser profile.

## Owner next steps
1. Read [09](09_APK_READINESS_REPORT.md) and choose the Guest-only or full path.
2. On Windows, run `npm.cmd ci`, `npm.cmd test` and `npx.cmd --yes expo-doctor@latest` (expect 20/20).
3. Approve and run the preview build ([INSTALL_ANDROID](../INSTALL_ANDROID.md) §4).
4. Run the manual plan and record the results in `docs/PHONE_TEST_RESULTS.md`.
5. Optional hardening: set the bucket size and MIME limits; add a chunked SecureStore adapter.
