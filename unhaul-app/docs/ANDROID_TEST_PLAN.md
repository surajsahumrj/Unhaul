# Android acceptance plan • v1.0.0-rc.1

All device cases below are pending. Record the model, Android version, APK build ID, signing source, install type, date, observed result and any reproduction steps. Use an isolated test installation and fictional records. Do not erase real data. Follow [installation](INSTALL_ANDROID.md). Start with Expo Go if convenient, then repeat on the standalone APK without Metro. A passing JS export does not certify the APK.

## A. First launch, offline and access
- [ ] Fresh APK install. Inspect icon under round and square launcher masks, monochrome icon where supported, dark splash, UNHAUL display name and fonts. No developer controls or account requirement.
- [ ] Complete Welcome, three intro pages and optional name. Use Android Back inside onboarding. On a disposable second installation skip and use Guest. Confirm Home shows zero and empty states. Deny notifications and verify all core features.
- [ ] Visit all five tabs. Change name, goals, dashboard reminder, discreet Home and hidden receipt defaults. Restart. Confirm choices persist. Check back navigation from each child screen and from an installed-app link.
- [ ] Turn on airplane mode after installing. Force-close and reopen the APK. Repeat finance entry, pause, inventory and local reviews offline. Confirm stored images and fonts load. Reconnect only for external share destinations as needed.
- [ ] Test a small phone, landscape, maximum font size, TalkBack labels, focused fields, onscreen keyboard, switch announcements, hit areas and dark system mode. Check accessible tab names if visual labels collapse.

## B. TRACK, PAUSE and RETHINK
- [ ] Enter ₹26,000 income and a ₹2,000 budget. Enter ₹120.45 Essential, ₹800 Intentional want and ₹150 Impulse purchase. Expect ₹1,070.45 spent, ₹929.55 left and 53.5% used. Change budget to ₹1,000 to see ₹70.45 above budget. Test search, inclusive dates, combined filters, custom categories and all transaction changes.
- [ ] Reject zero or malformed amounts, invalid dates, future usage and oversized photos. Move a payment across 31 December and 1 January. Compare Home, Spend and monthly reports. Verify changes after restart.
- [ ] Follow [Pause cases](PHONE_CHECKLIST.md). Check two simultaneous products, optional photo and link, checklist answers, milestones, decisions, exemptions, override and extension. Simulate times only in development with disposable data. Release must omit the clock. Verify linked purchase and duplicate blocking. Leave a real pause running across a reboot.
- [ ] Follow [Impact cases](PHASE4_PHONE.md). Preview two refused purchases, mask fields, exclude a row, save history twice and inspect actual exported PNG. Check totals stay unchanged. Open and cancel sharing. Test native photo selection, cancellation, large-image rejection and replacement. Review triggers across months.
- [ ] Calculator 3000 / 50% / 5 → ₹1,500 price and ₹300 per use. Test 0 uses and 101% off. Log each of the six activity kinds, with and without notes/photos. Verify reports. Review expenses aged 0, 7 and 30 days. Confirm both saved windows, edit date, delete and restart.

## C. New personal features
- [ ] Explore all seven challenges. A new 21-Day Pause opens the product flow. Confirm Active shows the same product. Full waits belong in History. Early decisions stay in the cart archive.
- [ ] Join all six private challenges. Attempt a second active run of the same type. Record notes, verify History and restart. Complete the three steps in My UNHAUL. Verify the share preview contains the title and campaign message only. Repeat a finished challenge. Cancel and confirm ending one early.
- [ ] Verify the two seven-day challenges accept only one check-in per local date. Continue over seven distinct dates. Missed days must retain progress. No invented participants, posts or rankings.
- [ ] Add a Blue shirt in Clothing, Good condition with optional photo, ₹100.01 and a past date. Search and filter by name, condition and category. Edit, log two uses and remove one with confirmation. Reject usage before purchase. Test a possession created under v0.4 if available.
- [ ] Pause a similar shirt → Find an alternative I own → Link as alternative. Reopen, change or unlink. Delete the linked possession on test data only. The paused product and financial records should remain.

## D. Local notifications
- [ ] No startup prompt. Profile → Local reminders. Request permission and deny. Reopen settings, grant access in Android settings, then save choices in the app. On Android 13+ check the OS prompt. Test invalid time 25:70 and a valid 24-hour time.
- [ ] Choose a daily message and set it several minutes ahead. Check foreground, background and screen lock. Enable milestones before adding a new pause. Day 1 is scheduled about one minute after creation. Try a different item with a saved Day 1 note to verify cancellation. Check a closed pause no longer alerts. No names or prices in alerts.
- [ ] Save a 7-day-old and 30-day-old expense before the selected time today. Verify each review reminder. Save a review before its notification and check it is removed. Complete My UNHAUL with completions enabled and observe the immediate local alert. For the true Day 21 alert use a real 21-day wait. The preview clock does not alter OS schedules.
- [ ] Test denied permission, disabled channel, reboot, battery saver, time zone change and Disable & cancel all. Open the app after travel or after changing permissions. Device delivery may be delayed. Check the next scheduled time passes without an alert after disabling.

## E. Data, update and campaign links
- [ ] Profile → Privacy & data. Cancel export, then save to a private writable folder. Inspect JSON locally for schema 5, preferences, Unicode, linked IDs, photos and notes. Verify failure behaviour with a read-only location. Store no real secrets in test files.
- [ ] Install a higher versionCode APK with the same ID and signing key over a seeded installation. Keep data. Verify preferences, financial records, pause start, relationships, receipt history, usage and permissions. Check no duplicate reminders. A Phase 4 Expo Go project cannot be installed over as an APK.
- [ ] Open the custom links in [campaign plan](CAMPAIGN.md) using a test device with the APK installed. Confirm protected screens require onboarding. Check warm and cold launch. No public QR until a real HTTPS destination exists.
- [ ] Last, on a disposable installation only, cancel reset and check all records. Confirm reset and restart. Expect onboarding, empty user tables, default categories, no scheduled reminders and no displayed private history. Outside copies should remain. Delete test exports separately.

Release gate: record results and fix blocking issues, especially migration, duplicate spending, privacy leaks, data loss and startup failures. Retest the same signed artifact before promoting a final version.

## F. Authenticated cloud and account isolation
- [ ] Complete the steps in [Supabase setup](SUPABASE_SETUP.md). Do not use real financial or photo data for these checks.
- [ ] On a fresh test installation, continue as Guest and add a unique fake expense. Register/sign in as test account A. Confirm the account opens with a separate empty account database and the Guest expense remains only in Guest.
- [ ] Add a unique fake income and a Pause Cart item with a disposable image as A. Wait for **Synced**, use **Sync now**, and verify the status stays synced. Turn on airplane mode, change a record, reconnect, wait for the network listener to sync, then verify the edit on a second installation.
- [ ] On the second installation, sign in as account B. Confirm A's income, pause item, image, history and preferences never appear. Add B-only data and verify it appears only after returning to B. Switch back to A and confirm A's data is unchanged.
- [ ] Delete a record on A, sync, then check it is removed on A's second installation. Repeat an edit while both devices are offline; reconnect and record the selected last-writer-wins result. Confirm the app surfaces sync failures while retaining local rows.
- [ ] Sign out of A and return to Guest. Verify neither A nor B account records are shown. Sign back in as each account and check persistent data.
- [ ] Run the direct two-account RLS API test in [Supabase setup](SUPABASE_SETUP.md). Record the actual script output; automated mock tests are not a substitute.
- [ ] If custom email delivery is configured, request one password reset, receive it, open it in the installed app and set a new password. Otherwise record recovery as **blocked**, not passed.
