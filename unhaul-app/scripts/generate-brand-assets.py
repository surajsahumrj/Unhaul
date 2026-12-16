"""Generate UNHAUL mobile brand derivatives from the official artwork.

The two official files in the repository root are never modified:
  ../FINAL LOGO FOLE.png   full navy-and-lime wordmark
  ../FINAL SYMBOL.png      standalone lime symbol

This script copies them byte-for-byte into assets/branding/ and creates
resized technical derivatives only (no recolouring, no redrawing, no change
to geometry or proportions). The notification and monochrome icons are
single-colour silhouettes built from the symbol's own alpha channel, as
Android requires for status-bar and themed icons.

Run from unhaul-app/:  python3 scripts/generate-brand-assets.py
Requires Pillow.
"""

import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT.parent
ASSETS = ROOT / "assets"
BRANDING = ASSETS / "branding"

NAVY = (31, 37, 61, 255)  # #1F253D

LOGO_SRC = SOURCE / "FINAL LOGO FOLE.png"
SYMBOL_SRC = SOURCE / "FINAL SYMBOL.png"


def trimmed(path: Path) -> Image.Image:
    image = Image.open(path).convert("RGBA")
    return image.crop(image.getchannel("A").getbbox())


def fit(image: Image.Image, max_w: int, max_h: int) -> Image.Image:
    scale = min(max_w / image.width, max_h / image.height)
    size = (round(image.width * scale), round(image.height * scale))
    return image.resize(size, Image.Resampling.LANCZOS)


def centred(canvas_size: int, art: Image.Image, background=(0, 0, 0, 0)):
    canvas = Image.new("RGBA", (canvas_size, canvas_size), background)
    x = (canvas_size - art.width) // 2
    y = (canvas_size - art.height) // 2
    canvas.alpha_composite(art, (x, y))
    return canvas


def silhouette(image: Image.Image) -> Image.Image:
    """White shape with the symbol's original alpha (Android status-bar style)."""
    white = Image.new("RGBA", image.size, (255, 255, 255, 255))
    white.putalpha(image.getchannel("A"))
    return white


def main() -> None:
    BRANDING.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(LOGO_SRC, BRANDING / "unhaul-logo.png")
    shutil.copyfile(SYMBOL_SRC, BRANDING / "unhaul-symbol.png")

    logo = trimmed(LOGO_SRC)
    symbol = trimmed(SYMBOL_SRC)

    # In-app wordmark for light surfaces (rendered at up to ~240 dp wide).
    fit(logo, 960, 960).save(BRANDING / "wordmark.png", optimize=True)
    # In-app symbol for dark surfaces (rendered at up to ~200 dp).
    fit(symbol, 512, 512).save(BRANDING / "symbol.png", optimize=True)

    # Launcher icon master: original lime symbol on deep navy, 1024 square.
    centred(1024, fit(symbol, 720, 720), NAVY).save(
        BRANDING / "app-icon.png", optimize=True
    )

    # Adaptive icon foreground. Android masks a 108 dp layer to as little as a
    # 66 dp circle, so the symbol's diagonal stays inside 56% of the canvas (margin within the 61% circle).
    safe = 1024 * 0.56
    diagonal = (symbol.width**2 + symbol.height**2) ** 0.5
    scale = safe / diagonal
    adaptive = symbol.resize(
        (round(symbol.width * scale), round(symbol.height * scale)),
        Image.Resampling.LANCZOS,
    )
    centred(1024, adaptive).save(BRANDING / "adaptive-icon-foreground.png", optimize=True)
    centred(1024, silhouette(adaptive)).save(
        BRANDING / "monochrome.png", optimize=True
    )

    # Splash image: symbol on transparent, shown over the navy splash colour.
    centred(1024, fit(symbol, 720, 720)).save(BRANDING / "splash-icon.png", optimize=True)

    # Notification small icon: white silhouette, 96 px (xxxhdpi 24 dp).
    centred(96, silhouette(fit(symbol, 84, 84))).save(
        BRANDING / "notification-icon.png", optimize=True
    )

    # Web favicon (only used if the web target is ever built).
    centred(48, fit(symbol, 40, 40), NAVY).save(ASSETS / "favicon.png", optimize=True)

    for path in sorted([*BRANDING.glob("*.png"), *ASSETS.glob("*.png")]):
        with Image.open(path) as image:
            print(f"{path.relative_to(ROOT)}  {image.size[0]}x{image.size[1]}  {image.mode}")


if __name__ == "__main__":
    main()
