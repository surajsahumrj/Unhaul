# Campaign links and presentation

## Destinations
UNHAUL registers the custom scheme unhaul. These are candidate installed-app links for private testing. Android prebuild contains the browsable scheme. Routing on actual phones remains unverified. A phone without the app cannot use them. Expo Go uses a different runtime URL.

| Material | Destination after installation | Content |
|---|---|---|
| Poster or hoarding | `unhaul://pause` | Your cart can wait. Start a pause. |
| Zine | `unhaul://calculator` | Work out cost per use. |
| Sticker | `unhaul://want` | Enter a want and reflect before starting. |
| Campus swap | `unhaul://reuse` | Log a rewear or exchange. |
| Campus challenge | `unhaul://challenges` | Choose an individual challenge. |
| Campaign presentation | `unhaul://about` | Explore the campaign and SDG 12. |

For a private Android test with platform tools and USB debugging already set up, run the following from PowerShell. It opens a route on the connected test device.
```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
adb devices
adb shell am start -a android.intent.action.VIEW -d "unhaul://pause" app.unhaul.cyclebreaker
```

For print, first acquire a controlled HTTPS campaign landing page with an approved download destination, accessible text and an installed-app fallback. Verify it on clean and installed Android devices. Use separate destination paths for each material. Do not include product names, decision IDs or financial information. No QR, public URL, post, live event service or store listing was created. Share receipts from Impact, completions from History and campaign content from Help & FAQ.

## Two-minute demonstration
Prepare a test phone with a fictional ₹2,400 jacket on pause and a similar possession already in inventory. Use fictional data and turn off external alerts. Do not simulate a completed 21-day wait in a release demonstration.

**0:00–0:20 • Home**
“An influencer shows a jacket, a sale starts, and suddenly I want one too. UNHAUL asks me to pause before deciding. My budget is here, but the most useful moment is before I pay.”

**0:20–0:45 • Spend**
“I can record what I spent and what prompted it. I choose whether a purchase was essential, intentional or impulsive. The app helps me notice patterns without grading my choices.”

**0:45–1:15 • Pause**
Open the jacket, show one checklist question and the grid, then link your existing jacket. “I can give myself 21 days, reconsider early, or go ahead if I need it. Today I already own an alternative.” Confirm REUSE INSTEAD.

**1:15–1:40 • Impact**
Select the jacket alone in the receipt. “This ₹2,400 is an estimate of spending avoided. Nothing was transferred into savings. I can hide the name and price, then choose whether to share.” Preview only.

**1:40–2:00 • Challenges and SDG 12**
Show 7-Day Rewear. “The campaign continues with repair, reuse and private challenges. It connects everyday choices to responsible consumption under SDG 12. The waiting period is a reflection tool, not a scientific guarantee. Buy less. Mean it.”
