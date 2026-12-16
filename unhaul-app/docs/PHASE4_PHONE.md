# Phase 4 Android checklist • v0.4.0

## Start
Use VS Code → Terminal → New Terminal → PowerShell. The first command selects the project folder. The second starts Expo Go mode with a fresh Metro cache. Dependencies are installed in this workspace. For a fresh checkout only, run npm.cmd ci inside the app folder first.

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd start -- --clear
```

Keep the terminal open. Use the same private Wi-Fi and scan the terminal QR from [Expo Go for Android SDK 58](https://expo.dev/go?device=true&platform=android&sdkVersion=58). Stop Metro with Ctrl+C afterwards. Never clear Expo Go data to update this project. Use a test installation or compare against the totals you see first. Test entries are real local records.

## 1. Existing records
- [ ] Check Profile version v0.4.0, name, reminder, five tabs and Android Back. Compare an existing income, budget, expense, challenge start, check-in and archived decision. On an empty installation check the intro and zero states instead.
- [ ] Open Impact. Verify all-time estimated spending avoided agrees with Home and Pause. No ratings should appear for missing answers. Check existing Phase 3 workflows in PHONE_CHECKLIST.md if needed.

## 2. Receipts and privacy
- [ ] Add a ₹2,400 jacket with FOMO, initial urge 4, final 2 and UNHAUL IT. Add a ₹600 bag with Discounts and sales, initial 5, final 1 and REUSE INSTEAD. On a clean installation expect two skipped purchases, ₹3,000 estimated avoided and paired means 4.5 → 1.5. No expense or repair activity is created by those decisions.
- [ ] Impact → UNHAUL receipts. Exclude any unrelated items. Confirm the brand mark, date, both names, prices, count 2, ₹3,000 total, campaign footer and #MyUnhaul. Exclude the bag. Confirm count 1 and ₹2,400. Exclude everything and check export disappears.
- [ ] Include one item, hide product names, amounts and date. Confirm the preview only shows a generic item and count with campaign branding. Save preview to history twice. Open both and check the hidden data stays absent. Verify Impact still shows the original ₹3,000 increase.
- [ ] Export PNG to folder → cancel first. Retry, create or select a writable subfolder such as Pictures/UNHAUL, allow folder access and open the PNG in Files. Check that controls, excluded products, hidden details, notes, links and photos are absent. Test a full preview and a receipt taller than the screen. Verify the footer and top edge are complete.
- [ ] Share this PNG → inspect the Android chooser, then cancel. For end-to-end delivery use a private destination you control only if desired. On iOS use the share sheet’s Save to Files action. Delete a saved copy and verify the decision remains unchanged.

## 3. Trigger and monthly report checks
- [ ] Add a ₹500 FOMO want and choose BUY INTENTIONALLY via override. Before payment expect one more recorded urge and no expense. Under Record new enter ₹480 UPI today. Expect one more purchase, one intentional purchase and ₹480 of spending with no second urge. Link an existing transaction in another test and compare both months.
- [ ] On a clean installation with only the three wants above, FOMO should lead with two urges and one purchase. Discounts and sales should have one urge and zero purchases. The three early decisions do not complete a full wait. A Phase 3 development preview changes the displayed day only. Reports use persisted timestamps.
- [ ] Open Monthly reports & triggers. Compare the selected month to Spend, inspect category bars, decisions, reuse counts and the previous two months. Test December/January navigation and an empty month.
- [ ] Counts only must omit names, exact transaction dates, money, notes and triggers. Select Include totals to add expense and avoided amounts. Check Share preview as text and cancel.

## 4. Calculator
- [ ] Enter 3000, 50 and 5. Expect ₹1,500 final, ₹300 per use and ₹1,500 potential. Try 100% discount, zero uses, negative amounts, fractional uses and 101%. Invalid inputs must not leave a previous valid result on screen. Reset. Check impact remains unchanged.

## 5. Use What You Own
- [ ] Already Own → add Black jacket → Log an activity → Repair. Enter notes, leave date blank and attach a small cropped photo. Confirm today’s date and view the saved photo. Try cancelling the picker and removing an attachment.
- [ ] Record Rewear, Reuse, Donate, Exchange and Resell. Put one in the previous month. Expect six additional activities overall and five this month. Verify invalid dates, history, deletion, inventory removal and persistence after restart.

## 6. Voluntary purchase reviews
- [ ] In Spend record test purchases dated today, 7 days ago and 30 days ago. Use the actual phone calendar. Open Impact → Purchase reflections. Today’s purchase has two Upcoming entries. The 7-day purchase has one Available. Both windows are Available for the oldest purchase.
- [ ] Save four responses for each available window. Check incomplete submissions are rejected, supportive feedback appears and History retains separate answers after restarting. Delete one review and verify its expense remains. Removing a test expense removes its reviews.

## Troubleshooting and cleanup
- [ ] Test landscape, large text, keyboard and Back. Force-close Expo Go, rescan and verify stored records. Clear only disposable records. Remove test receipts and exported PNGs separately.
- Missing native module → check SDK 58 Expo Go and restart Metro with the command above. Connection error → allow Node on private networks and avoid guest Wi-Fi.
- Folder unavailable → choose a writable subfolder. Large image failure → select fewer products. A device without sharing targets can still use Android folder export.
- Native interaction tests remain pending until performed on the device.
