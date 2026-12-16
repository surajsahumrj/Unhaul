# Android acceptance • v0.3.0

## Start
Use PowerShell in VS Code. The first line enters the app folder. The second starts Expo Go mode and rebuilds Metro’s cache. It leaves SQLite records intact.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
npm.cmd start -- --clear
```
On the same private Wi-Fi, scan the terminal QR in Expo Go for SDK 58. Keep the server running. Stop with Ctrl+C after testing. For a fresh source checkout run npm.cmd ci from the app folder first.

Prefer a separate test device or installation. These are real local writes. Do not clear Expo Go data. Compare changes to your baseline if you already have records. The development clock changes the displayed time for the open item only. Saving while previewing commits actual answers, decisions and expenses. Exit the detail screen or select Live to reset the preview.

## Setup and cart
- [ ] Existing install retains name, reminder, transactions and budget. Fresh install can skip onboarding and use Guest. Test all tabs and Android Back.
- [ ] Note Home spending, active count, estimated avoided and current budget. Check Pause → Active and Archive. No invented records.
- [ ] Home → Pause a want. Try blank name, zero price, missing reason, incomplete checklist and an invalid link. Expect validation and no item created.
- [ ] Add Trainers, 2499.50, Clothing, FOMO, “For running”, https://example.com/trainers, Can wait, urge 4. Cancel the image picker once, then choose a small photo, crop and verify preview. Oversized photos should prompt for a smaller image. Verify you can continue without one.
- [ ] Tap Reflect before starting. Answer Yes / Unsure / No / Yes / Unsure and start. Check all five prompts match the master text. Review Initial reflection. No score should appear.
- [ ] Check Day 1, start, completion, 21 cells, 0%, 21 days left. Edit the reason and price to 2400. Replace the photo and verify the original start stays unchanged. Test removing and reattaching a photo.
- [ ] Add Headphones for 1600 without photo, link or urge. Supply Electronics, Discounts and sales, a reason and Can wait. Two new active products should add ₹4,000 potential, ₹0 avoided and ₹0 spending. Home shows the earliest active round. Open each product separately.
- [ ] Close Expo Go completely and rescan. Verify name, dates, photo, initial answers, both products and totals.

## Simulate every milestone
Open Trainers. Use DEV CLOCK and save one note for each row. Later prompts remain unavailable until their day. Reopen each saved note and check its tick. Home and Headphones stay on real time.

| Preview | Reflection | Remaining days |
|---|---|---:|
| 1 | Identify product and trigger | 21 |
| 3 | Has desire changed? | 19 |
| 7 | Existing alternative | 15 |
| 10 | Borrow, repair or reuse | 12 |
| 14 | Compare price and budget | 8 |
| 18 | Lasting value | 4 |
| 21 | Intentional decision | 1 |
| Finish | 21 full days elapsed, 100%, all four choices | 0 |

- [ ] Save a different Final reflection and review both sets. Verify all seven notes. On Live, the true start has not changed. Re-select Finish for the next step.
- [ ] Choose urge 2 and EXTEND PAUSE. Cancel first, then confirm. Expect round 2, fresh 21 days, original history and notes, unchanged ₹4,000 potential and no avoided amount.
- [ ] In round 2 select Finish, urge 1 and REUSE INSTEAD. Confirm Archive contains the item, both decision times, urge ratings and earlier notes. Expect ₹2,400 estimated avoided and ₹1,600 still on pause.
- [ ] Open Headphones on Live. Choose UNHAUL IT early. Confirm it leaves Active. Avoided should increase to ₹4,000 over baseline. Reopening Archive or restarting cannot add this twice. Compare Home, Pause and Impact. No spending has been recorded.

## Purchases and integrity
- [ ] Add a ₹500 Notebook. Select Finish → BUY INTENTIONALLY. Expect no change to expenses until payment is recorded. Choose Record new, 480, today, UPI. Save. Spend and Home should increase by ₹480 exactly once. Verify category, motivation and Intentional want. Reopen the archive item. Expect View linked expense instead of another save action.
- [ ] On another test want, tap Override · BUY INTENTIONALLY before completion. Cancel and verify it stays active. Then confirm. Expect an early decision and no estimated avoidance.
- [ ] In Spend create a matching test expense manually. In the archived item try Record new with identical name, amount and date. Expect a duplicate warning. Choose Link existing, search the name and confirm. Verify there is still only one expense. Already linked rows should be unavailable to another product.
- [ ] Add an Essential item and an Urgent item. Both go directly to Archive without a running timer or automatic expense. Try recording one after buying. Essential purchases should classify as Essential.
- [ ] Test the delete confirmation on a disposable active product. Cancel first. Confirm and check pending decreases. Deleting a settled test item removes its avoided contribution. Deleting a linked product leaves the expense intact. Deleting an expense in Spend clears its link.
- [ ] Restart and check totals, recent decisions, saved notes and links. Test keyboard, large system text, scrolling and Android Back. Clean up only your test products and test expenses.
- [ ] When a standalone production build is available, verify DEV CLOCK is absent. The Phase 3 production JavaScript bundle has been checked separately.
