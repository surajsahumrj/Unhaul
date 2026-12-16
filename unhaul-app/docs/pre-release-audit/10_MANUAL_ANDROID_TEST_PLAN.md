# 10 · Manual Android test plan (rc.2 preview APK)

Use disposable fictional data and test accounts only (e.g. names like "Test Asha", amounts like ₹999). Never use real personal or financial information. Record each step as PASS / FAIL / BLOCKED with device, Android version and a screenshot or short note in `docs/PHONE_TEST_RESULTS.md`.

**Devices:** at least one small phone (≤ 360 dp, Android 9–11) and one current phone (Android 14–16). A tablet or foldable is optional (layout should cap at 640 dp and centre).

## 1. Install and launch
1. Install `unhaul-v1.0.0-rc.2.apk`. If rc.1 is installed and signed with the same key, install over it. Expect: data kept and no migration error.
2. Launcher: the icon shows the official symbol on navy in circle, squircle and teardrop masks. Nothing clipped.
3. Android 13+: turn on themed icons. Expect a single-colour symbol, no blank square.
4. Cold start with flight mode on: the navy splash with the symbol, then onboarding or Home within about 3 s. No white flash, no endless spinner.

## 2. TalkBack
1. Turn on TalkBack. Swipe through onboarding, then Home, Spend, Pause, Impact and Profile.
2. Expect:
   - Titles are announced as headings.
   - Tabs are announced by name and selected state.
   - Chips are announced as radio buttons with a selected state.
   - Switches use their visible label, e.g. "Show product names, switch, on".
   - Receipt rows are announced as checkboxes.
   - Error and success notices are read automatically.
3. The 21-day grid is not read cell by cell; a summary such as "Day 1 of 21" is read instead.
4. Every button can be activated by double-tap. Focus never gets trapped in a dialog.

## 3. Font and display size
1. Set the font scale to 1.3, then 1.5, then the largest (about 2.0). Also set Display size to the largest.
2. Visit all five tabs, Add expense, Pause a want, Receipts, Privacy and Account.
3. Expect:
   - No text is cut off. All screens scroll.
   - Buttons stay at least 48 dp tall.
   - Headlines stop growing at 1.5×. Body text keeps growing.

## 4. Keyboard and forms
1. Add expense, Add income, Budget, Pause a want (all fields), Inventory item, Account email and password, Calculator.
2. Expect:
   - The focused field stays visible above the keyboard.
   - Tapping a button while the keyboard is open works first time.
   - The money keyboard is shown for amounts.
   - Invalid input shows an error in plain words.

## 5. Navigation, back and insets
1. Test with gesture navigation, then with 3-button navigation.
2. Pause a want → type a name → press system back. Expect: "Discard this want?" appears. Choose "Keep editing" and the text stays. Choose "Discard" and the editor closes.
3. Open an existing want → Edit → back. Expect: the editor closes and the want detail is still shown.
4. Inventory → Add/Edit → back. Expect: the list is shown again and you stay inside the app.
5. Expect the tab bar and the bottom buttons never sit under the navigation bar, and the top content is never under the status bar or display cutout.

## 6. Core feature pass (Guest)
1. **Onboarding:** enter a name, then Get started.
2. **Spend:**
   - Set a budget of ₹5,000.
   - Add an expense of ₹2,848.50. Home and Spend show 57 % used and ₹2,151.50 left.
   - Switch months with the chevrons.
   - Edit the expense, then delete it.
   - Search the history.
3. **Pause:**
   - Add three wants.
   - Answer the reflection steps.
   - Decide UNHAUL IT on one, REUSE INSTEAD on one, and Buy intentionally (early override) on the third. Confirm the dialogs.
   - The bought item creates a linked expense, and it appears in Spend.
4. **Impact:** avoided spending equals the two skipped prices only. The text says it is an estimate, not money saved.
5. **Receipts:**
   - Select items. Turn off "Show product names", then amounts, then date. The preview updates each time.
   - Share or save the PNG.
   - Open the PNG. It shows the official logo, and hidden fields are absent.
6. **Challenges:** start a challenge and check in. A second check-in on the same day is refused.
7. **Inventory, Reuse, Reviews, Calculator, Insights:** create, edit and delete one record each.

## 7. Notifications
1. Profile → Local reminders → turn on Pause milestones and the Daily reminder. Allow the Android 13+ permission prompt.
2. Deny it once on another install. Expect a clear message and a link to settings, and the app keeps working.
3. Notifications arrive at the set time with the white symbol and lime accent. Tapping one opens UNHAUL.

## 8. Photos, export and sharing
1. Choose a product photo from the system picker. Cancel once. Try a very large image: you should see "Choose a smaller image".
2. Privacy → Export → choose a folder. A JSON file is written that contains `"schema":5`. Open it only on your own device.
3. Share a receipt to a messaging app, but do not send it. Cancel the share sheet: there is no error.

## 9. Cloud account (only after [06](06_SECURITY_AND_DATABASE_AUDIT.md) §7 steps 1–4 pass)
1. Create a test account A and confirm the email. Sign in. Guest data does not appear in A (separate database).
2. Add records and a photo in A, then tap Sync now. The status reads "Cloud backup: up to date".
3. Sign out. You return to Guest and Guest data is intact.
4. Forgot password: the email link opens the app's reset screen. Set a new password, then sign in with it. **This deep link is untested so far.**
5. Use wrong passwords, an unconfirmed email and flight mode. Each shows a friendly message, never raw server text.
6. Create a test account B on a second device. B never sees A's records or photos.
7. Run `node supabase/security-check.mjs` with the two test accounts. Every check passes.

## 10. Offline sync and restore
1. In A, turn on flight mode. Add, edit and delete records. Turn flight mode off. Changes upload within a few seconds, and appear after sign-in on a second device.
2. Edit the same record on two devices while both are offline, then reconnect both. Expect the latest edit to win on both devices.
3. Uninstall, reinstall and sign in to A. Records and photos are restored. Guest data is gone, which is expected and stated in Help.
4. Signed-in Erase: the dialog says the cloud copy is deleted too. After it syncs, the second device shows no records for A.

## 11. Performance and stability
1. Cold start time on the small phone.
2. Scroll Spend with 200 or more entries, and the Pause cart with 30 or more wants. Scrolling is smooth with no blank rows.
3. Rotate the phone: the app stays portrait.
4. Switch apps during a receipt capture: there is no crash on return.
5. Leave the app for 10 minutes and return: the session and screen are kept.

## Exit criteria for a "signed preview APK verified" status
All of §1–§8 PASS on both devices. §9–§10 PASS if accounts are enabled in the build. No open Critical or High finding.
