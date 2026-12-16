# Limitations and roadmap

## Before distribution
- Build and sign the standalone APK. Test on real Android hardware using [the acceptance plan](ANDROID_TEST_PLAN.md). Check accessibility, small displays, startup and memory on photo-heavy data. Confirm upgrades with matching package, signing certificate and increasing version code. Expo Go stores data separately.
- Review six moderate npm findings involving css-what and minimatch. Recheck dependency paths and install compatible fixes when available. Forced dependency downgrades were avoided.
- Apply the Supabase migration, verify email configuration, run the direct two-account RLS test and test account switching/data restore on Android before relying on cloud sync.
- Confirm the Android identifier, protect credentials and validate the internal preview APK before finalising v1.0.0. Public publication and campaign URLs are out of scope.

## Operational limits
- SQLite data lives on-device without additional database encryption. JSON exports include sensitive details and images; store them privately. Optional cloud recovery/sync remains unverified until the Supabase migration and RLS checks pass. An app reset cannot retract shared files or external copies. SQLite reset, preferences and OS alert cancellation are separate operations.
- The next 58 dated reminders are planned alongside the daily reminder. Reopen to refresh. Permissions, battery restrictions, clock changes and long absences may delay or prevent delivery. Challenges rely on the device clock and voluntary check-ins.
- Photos and long histories consume local storage. Structured stress tests do not measure native device memory. Estimated avoided spending reflects decisions and makes no environmental claim.

## Later work subject to approval
1. Prioritise issues found on lower-memory devices and with TalkBack. Add native end-to-end regression tests for upgrades and notifications.
2. Explore encrypted portable backup and validated import with duplicate detection.
3. After approval of a maintained public destination, test printed links with an installation fallback. Keep participation individual unless a separate community project is authorised.
