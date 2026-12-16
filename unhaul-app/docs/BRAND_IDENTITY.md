# UNHAUL • Cycle Breaker

## Approved artwork
The connected UN and return arrow interrupt the buying cycle. The full wordmark pairs this symbol with Haul. Both originals at the repository root are authoritative. Keep all mobile files in assets/branding/.

| File | Pixels | Use |
| --- | --- | --- |
| unhaul-logo.png | 4794 × 1686 | Exact copy of FINAL LOGO FOLE.png |
| unhaul-symbol.png | 2825 × 2535 | Exact copy of FINAL SYMBOL.png |
| wordmark.png | 960 × 338 | Bundled full logo on warm beige or white |
| symbol.png | 512 × 459 | Bundled symbol on navy |
| app-icon.png | 1024 square | Opaque deep navy launcher master |
| adaptive-icon-foreground.png | 1024 square | Transparent Android foreground |
| monochrome.png | 1024 square | Themed launcher alpha mask |
| splash-icon.png | 1024 square | Transparent native splash artwork |
| notification-icon.png | 96 square | White notification alpha mask |

![Official full logo](../assets/branding/wordmark.png)

## Colour and type
Use ui.tsx for interface colours. Deep Navy #1F253D anchors text, navigation, panels, borders and native backgrounds. Acid Lime #C5F040 marks actions, current states and progress. Warm Beige #F4EBDD is the page background. White #FFFFFF supports receipt and secondary surfaces. Use navy text on lime. Render errors and positive feedback with text as well as colour. The supplied artwork retains its embedded colours, including #C3DA45 and #1E253D.

Use Anton for campaign headlines and Montserrat for body, numeric and control text. Keep the wordmark as an image. Text should remain scalable.

## Placement and space
Use Wordmark on Welcome, light onboarding pages, Home, section headers, account and password screens, About and receipt. Use Mark on navy during launch, dark onboarding, Home and the Profile badge. Retain conventional icons for navigation. Prefer a clear margin of one fifth of the displayed artwork height around the logo and keep the arrow unobstructed. Let the header wrap when space is tight. Both components use contain fitting, original aspect ratios and local sources. Keep related text accessible without relying on the lime shape alone.

Never rotate, stretch, trace, crop, split, retype or tint the artwork. Avoid shadows, gradients and placing the full logo on navy. Only the two system masks use white silhouette pixels. Preserve their alpha geometry.

## Android
app.json sets the primary colour, adaptive background and expo-splash-screen background to navy. The foreground and themed mask fit inside the centred 66/108 diameter safe circle. The splash has a 192 dp image box and a visible symbol about 138 dp wide. React loading uses the same visual width. expo-notifications uses the transparent notification mask and lime accent. Check actual masks, system tint and splash on a standalone build after approval.

## Receipts
impact/ticket.tsx places the full logo on white inside the captured view. A navy strip introduces the receipt and lime highlights the estimate. Export and share controls wait for local image load. Check an offline PNG against its preview including hidden fields and verify the share sheet separately.
