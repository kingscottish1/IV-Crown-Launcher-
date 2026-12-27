#!/usr/bin/env python3
"""Render the Crown logo + Tauri icon set (crown over VI) from one design.

Design: gold crown sitting on big "VI" letters (Vice City) with a
pink->teal gradient, on a dark rounded-square app tile. The same mark
is used for the launcher exe icon, the system-tray icon and the
in-window header logo.

Requires Pillow (`pip install pillow`). Run from the repo root:

    python3 launcher/tools/make-icon.py

Outputs:
    launcher/assets/crown-logo.png                  (1024 master)
    launcher/frontend/assets/crown-logo.png         (256 header logo)
    launcher/src-tauri/icons/{32x32,64x64,128x128,128x128@2x,icon}.png
The multi-size icon.ico is built afterwards with ImageMagick `convert`
if available, else Pillow's ICO writer.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
ICONS = ROOT / "launcher" / "src-tauri" / "icons"
ASSETS = ROOT / "launcher" / "assets"
FRONTEND_ASSETS = ROOT / "launcher" / "frontend" / "assets"

BASE = 1024
S = 4  # supersampling factor for crisp edges at small sizes


def sc(v):
    return v * S


def find_serif_bold(size):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
        r"C:\Windows\Fonts\georgia.ttf",
        r"C:\Windows\Fonts\timesbd.ttf",
        "/System/Library/Fonts/Supplemental/Georgia Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def vgradient(w, h, top, bottom):
    grad = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / max(h - 1, 1)
        grad.putpixel((0, y), tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return grad.resize((w, h))


def hgradient(w, h, left, mid, right):
    grad = Image.new("RGB", (w, 1))
    for x in range(w):
        t = x / max(w - 1, 1)
        if t < 0.5:
            a, b, u = left, mid, t * 2
        else:
            a, b, u = mid, right, (t - 0.5) * 2
        grad.putpixel((x, 0), tuple(int(a[i] + (b[i] - a[i]) * u) for i in range(3)))
    return grad.resize((w, h))


def sparkle(draw, cx, cy, r, fill):
    pts = [
        (cx, cy - r), (cx + r * 0.22, cy - r * 0.22), (cx + r, cy),
        (cx + r * 0.22, cy + r * 0.22), (cx, cy + r), (cx - r * 0.22, cy + r * 0.22),
        (cx - r, cy), (cx - r * 0.22, cy - r * 0.22),
    ]
    draw.polygon([(sc(x), sc(y)) for x, y in pts], fill=fill)


def render():
    W = H = sc(BASE)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    # ---- dark rounded-square tile (vertical gradient + gold inner keyline)
    tile = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    td.rounded_rectangle([sc(28), sc(28), sc(996), sc(996)], radius=sc(210),
                         fill=(255, 255, 255, 255))
    bg = vgradient(W, H, (26, 24, 46), (11, 11, 20)).convert("RGBA")
    img = Image.composite(bg, img, tile.split()[3])

    d = ImageDraw.Draw(img)
    d.rounded_rectangle([sc(58), sc(58), sc(966), sc(966)], radius=sc(186),
                        outline=(232, 168, 28, 110), width=sc(5))

    # ---- sparkles
    sparkle(d, 812, 176, 44, (255, 210, 90, 255))
    sparkle(d, 208, 196, 28, (255, 95, 162, 255))

    # ---- crown mask (body + tip balls + band) filled with gold gradient
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    body = [(252, 472), (252, 302), (382, 394), (512, 240), (642, 394), (772, 302), (772, 472)]
    md.polygon([(sc(x), sc(y)) for x, y in body], fill=255)
    for cx, cy, r in [(252, 288, 44), (512, 224, 52), (772, 288, 44)]:
        md.ellipse([sc(cx - r), sc(cy - r), sc(cx + r), sc(cy + r)], fill=255)
    md.rounded_rectangle([sc(252), sc(424), sc(772), sc(504)], radius=sc(20), fill=255)
    gold = vgradient(W, H, (255, 232, 140), (224, 150, 20)).convert("RGBA")
    img = Image.composite(gold, img, mask)
    d = ImageDraw.Draw(img)

    # band shading line + jewels
    d.rounded_rectangle([sc(252), sc(424), sc(772), sc(504)], radius=sc(20),
                        outline=(160, 100, 8, 160), width=sc(4))
    for cx, color in [(352, (37, 226, 199, 255)), (512, (255, 79, 163, 255)), (672, (37, 226, 199, 255))]:
        r = 21
        d.ellipse([sc(cx - r), sc(464 - r), sc(cx + r), sc(464 + r)], fill=color)
        hr = 6
        d.ellipse([sc(cx - hr - 4), sc(464 - hr - 6), sc(cx - hr - 4 + 2 * hr), sc(464 - hr - 6 + 2 * hr)],
                  fill=(255, 255, 255, 220))
    # centre-spike jewel (diamond)
    diamond = [(512, 322), (538, 356), (512, 390), (486, 356)]
    d.polygon([(sc(x), sc(y)) for x, y in diamond], fill=(255, 79, 163, 255))
    d.polygon([(sc(x), sc(y)) for x, y in [(512, 322), (538, 356), (512, 356)]],
              fill=(255, 255, 255, 90))

    # ---- VI letters (pink -> teal gradient across the letters themselves)
    font = None
    for size in range(620, 200, -10):
        f = find_serif_bold(sc(size))
        bbox = d.textbbox((0, 0), "VI", font=f, anchor="ma")
        if bbox[2] - bbox[0] <= sc(600):
            font = f
            break
    if font is None:
        font = find_serif_bold(sc(400))
    tmask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(tmask).text((sc(512), sc(472)), "VI", font=font, anchor="ma", fill=255)
    tb = tmask.getbbox()
    grad = hgradient(tb[2] - tb[0], tb[3] - tb[1],
                     (255, 62, 154), (255, 122, 77), (31, 224, 194)).convert("RGBA")
    img.paste(grad, (tb[0], tb[1]), tmask.crop(tb))

    return img.resize((BASE, BASE), Image.LANCZOS)


def main():
    master = render()
    for folder in (ICONS, ASSETS, FRONTEND_ASSETS):
        folder.mkdir(parents=True, exist_ok=True)
    master.save(ASSETS / "crown-logo.png")
    master.resize((256, 256), Image.LANCZOS).save(FRONTEND_ASSETS / "crown-logo.png")
    sizes = {
        "32x32.png": 32,
        "64x64.png": 64,
        "128x128.png": 128,
        "128x128@2x.png": 256,
        "icon.png": 512,
    }
    for name, px in sizes.items():
        master.resize((px, px), Image.LANCZOS).save(ICONS / name)
    try:
        master.resize((256, 256), Image.LANCZOS).save(
            ICONS / "icon.ico", format="ICO",
            sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
        print("icon.ico written via Pillow")
    except Exception as exc:  # ImageMagick fallback handled by caller/README
        print(f"icon.ico skipped ({exc}); build it with: convert crown-logo.png -define icon:auto-resize=256,128,64,48,32,24,16 icon.ico")
    print(f"master logo: {ASSETS / 'crown-logo.png'}")
    print(f"icons: {', '.join(sizes)} in {ICONS}")


if __name__ == "__main__":
    main()
