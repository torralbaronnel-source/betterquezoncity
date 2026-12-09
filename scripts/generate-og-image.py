"""Generate public/og-image.png (1200x630) for social/search previews.

Run: python scripts/generate-og-image.py
Requires Pillow (pip install pillow). Output is committed; re-run only
when the og title/subtitle text changes.
"""
import os

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BG = (15, 23, 42)        # #0f172a (site theme-color)
GOLD = (245, 158, 11)    # accent rule
WHITE = (248, 250, 252)
MUTED = (203, 213, 225)  # slate-300
FAINT = (100, 116, 139)  # slate-500

FONT_CANDIDATES_BOLD = [
    r"C:\Windows\Fonts\arialbd.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
FONT_CANDIDATES_REG = [
    r"C:\Windows\Fonts\arial.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]


def font(candidates, size):
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def main():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    x = 80

    d.rectangle([0, 0, 14, H], fill=GOLD)

    eyebrow = ImageFont.truetype(*_first(FONT_CANDIDATES_BOLD, 30))
    d.text((x, 96), "BETTERQUEZONCITY.ORG", font=eyebrow, fill=GOLD)

    title = font(FONT_CANDIDATES_BOLD, 96)
    d.text((x, 150), "Better Quezon City", font=title, fill=WHITE)

    sub = font(FONT_CANDIDATES_REG, 40)
    d.text((x, 292), "City services  •  142 barangays  •  Departments", font=sub, fill=MUTED)
    d.text((x, 348), "FY2027 budget transparency  •  Hotline 122", font=sub, fill=MUTED)

    d.rectangle([x, 470, x + 560, 476], fill=GOLD)

    foot = font(FONT_CANDIDATES_REG, 28)
    d.text((x, 502), "Independent community portal — not an official LGU site", font=foot, fill=FAINT)

    out = os.path.join(os.path.dirname(__file__), "..", "public", "og-image.png")
    img.save(out)
    print("wrote", out)


def _first(candidates, size):
    for path in candidates:
        if os.path.exists(path):
            return (path, size)
    return (candidates[0], size)


if __name__ == "__main__":
    main()
