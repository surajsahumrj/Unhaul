# Changes
## v1.0.0-rc.3 • Android preview (versionCode 3)
- Restored original PNG colours and navy launcher padding. Updated the interface to Bice Blue and Maize.
- Simplified dashboards, account forms and receipts. Restored the two-bar Pause control.

## v1.0.0-rc.2 • 2026-12-17 (release stabilisation)
- Brand: official logo and symbol now drive the launcher, adaptive, themed (monochrome), notification and splash assets and all in-app marks; originals kept byte-for-byte. Deep Navy #1F253D replaces #111111 everywhere.
- Design system: central tokens in theme.ts (palette, Anton/Montserrat type scale, spacing, radius, 48 dp touch size, fluid headlines); new shared components (Statement, Heading, BackLink, Input, Notice, Empty, Bar, Toggle, Logo, useHardwareBack).
- UI/UX: refreshed tabs, Home, Spend, Pause, Impact, Profile, receipts, account and privacy screens; danger tone for destructive actions; checkmarks no longer rely on a glyph missing from the fonts.
- Fixes: app no longer hangs if fonts fail to load; privacy copy is now true for account users and the erase dialog states the cloud effect; internal admin text removed from login; friendly auth errors; cloud sync debounced; Android back closes editors and asks before discarding a new want; switch rows no longer wrap at 320 dp and announce their visible label; export reports schema 5; Android primary colour is navy.
- Authentication: added field validation, password visibility controls, secure PKCE support with Expo Crypto, and sanitized error diagnostics; corrected the EAS preview publishable-key configuration. Passwords and tokens are not included in diagnostics.
- Supabase and sync: added the repeatable database setup SQL and strengthened account-scoped offline sync/reset coverage. Live migration, RLS isolation, email delivery, and cloud sync remain unverified.
- Dependencies: aligned Expo SDK 58 patch versions and added the Expo Crypto dependency used by PKCE.
- Removed unused Guide.tsx and the old placeholder mark (recoverable from tag pre-audit-checkpoint-2026-12-16).
- Verification: 50/50 pre-release automated tests passed; the authentication suite passed 10/10 after the auth fixes. TypeScript and Android production export passed. The internal EAS preview APK build completed with app version 1.0.0, Android versionCode 2, and package `app.unhaul.cyclebreaker`; physical Android acceptance remains pending.
- Release artifact: EAS build `a0343fef-c425-4d38-9a51-b0c23299c8c2` was built from this tag's exact source commit `2459f97b5f42ae5e251998a51ce77b6c6ef18292`. APK SHA-256: `3CE2084E0C8323E79F57C3BA709898DC38E9F45B4CC2BE0D8546AC33A4B67E5E`.
- Security and limitations: the Gradle advisory GHSA-586q-8676-p43g was reviewed; the affected precompiled Kotlin DSL plugin configuration is not used, and no Gradle override was made without certified Expo/RN compatibility. Supabase's default email delivery remains restricted; custom SMTP and recovery links are not verified. Six moderate npm advisories were recorded in the existing dependency audit; no forced downgrade was applied.
## Unreleased • Next Android build
- Reserved Android versionCode 3 on `main`; v1.0.0-rc.2 remains at versionCode 2.

## v1.0.0-rc.1 • 2026-12-16
- Added private challenges, milestones, optional sharing, inventory alternatives and usage.
- Added reminder scheduling, goals, privacy, export, reset, FAQ and campaign links.
- Migrated SQLite to v4. Updated Android branding, accessibility, EAS profiles and release tests.

## v0.4.0 • 2026-12-16
- Added privacy controls, receipt snapshots, PNG export and voluntary native sharing.
- Added all-time and monthly reports, linked trigger analysis and a standalone cost-per-use calculator.
- Added six activity types, inventory and optional post-purchase reviews. Migrated SQLite to v3.
- Added nine automated cases and Phase 4 device instructions.
## v0.3.0 • 2026-12-16
- Added SQLite v2, cart, product photos, independent timers, seven milestone notes, initial and final checklists and a development clock.
- Added four choices, urgency exemptions, decision history, linked purchases and live Home and Impact estimates.
- Added database regression tests and Android acceptance checklist.
## v0.2.0 • 2026-12-16
- Added SQLite migration v1, income and expense management, custom categories and monthly budgets.
- Added monthly selection, transaction details, filters, charts and real Home totals.
- Added eight SQLite and finance tests. Retained five preference tests.
## v0.1.0 • 2026-12-16
- Added Cycle Breaker branding, welcome, three intro steps and optional name.
- Added five tabs, dashboard empty states, feature guides, Settings and About.
- Added offline preferences, tests and Android handover.
