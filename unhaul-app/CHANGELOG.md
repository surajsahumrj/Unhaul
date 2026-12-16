# Changes
## v1.0.0-rc.2 • 2026-12-16 (pre-release audit)
- Brand: official logo and symbol now drive the launcher, adaptive, themed (monochrome), notification and splash assets and all in-app marks; originals kept byte-for-byte. Deep Navy #1F253D replaces #111111 everywhere.
- Design system: central tokens in theme.ts (palette, Anton/Montserrat type scale, spacing, radius, 48 dp touch size, fluid headlines); new shared components (Statement, Heading, BackLink, Input, Notice, Empty, Bar, Toggle, Logo, useHardwareBack).
- UI/UX: refreshed tabs, Home, Spend, Pause, Impact, Profile, receipts, account and privacy screens; danger tone for destructive actions; checkmarks no longer rely on a glyph missing from the fonts.
- Fixes: app no longer hangs if fonts fail to load; privacy copy is now true for account users and the erase dialog states the cloud effect; internal admin text removed from login; friendly auth errors; cloud sync debounced; Android back closes editors and asks before discarding a new want; switch rows no longer wrap at 320 dp and announce their visible label; export reports schema 5; Android primary colour is navy.
- Removed unused Guide.tsx and the old placeholder mark (recoverable from tag pre-audit-checkpoint-2026-12-16).
- Tests: 50 (was 46) including brand asset rules and account-reset cloud deletes. Android versionCode 2.
## Unreleased • Final campaign identity
- Applied approved local logo and symbol assets, deep navy theme, native launcher and splash branding.
- Added a receipt image readiness check and branding regression coverage.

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
