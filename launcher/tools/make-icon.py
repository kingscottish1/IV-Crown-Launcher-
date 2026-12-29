#!/usr/bin/env python3
"""Render the Crown logo + Tauri icon set (neon crown over VI) from one design.

Design: a glowing neon-red crown over huge bold "VI" letters in neon
blue, on a pure black rounded tile — built to pop at any size, from
the header logo down to the 16px tray icon. Glow is layered blurred
masks under bright gradient cores (neon-tube effect).

Requires Pillow (`pip install pillow`). Run from the repo root:

    python3 launcher/tools/make-icon.py

Outputs:
    launcher/assets/crown-logo.png                  (1024 master)
    launcher/frontend/assets/crown-logo.png         (256 header logo)
    launcher/src-tauri/icons/{32x32,64x64,128x128,128x128@2x,icon}.png
    launcher/src-tauri/icons/icon.ico               (multi-size)
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
ICONS = ROOT / "launcher" / "src-tauri" / "icons"
ASSETS = ROOT / "launcher" / "assets"
FRONTEND_ASSETS = ROOT / "launcher" / "frontend" / "assets"

BASE = 1024
S = 4  # supersampling factor for crisp edges at small sizes

NEON_RED = (255, 23, 68)
NEON_BLUE = (0, 191, 255)


def sc(v):
    return v * S


def find_bold_sans(size):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\arialblack.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def vgradient(w, h, stops):
    """Vertical gradient through [(pos0..1, (r,g,b)), ...] stops."""
    grad = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / max(h - 1, 1)
        if t <= stops[0][0]:
            grad.putpixel((0, y), stops[0][1]); continue
        if t >= stops[-1][0]:
            grad.putpixel((0, y), stops[-1][1]); continue
        for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
            if p0 <= t <= p1:
                u = 0 if p1 == p0 else (t - p0) / (p1 - p0)
                grad.putpixel((0, y), tuple(int(c0[i] + (c1[i] - c0[i]) * u) for i in range(3)))
                break
    return grad.resize((w, h))


def glow_layer(base, mask, color, radius, strength=0.9):
    """Composite a blurred, coloured copy of `mask` (the neon halo)."""
    blurred = mask.filter(ImageFilter.GaussianBlur(radius))
    blurred = blurred.point(lambda v: int(v * strength))
    halo = Image.new("RGBA", base.size, color + (255,))
    return Image.composite(halo, base, blurred)


def sparkle(draw, cx, cy, r, fill):
    pts = [
        (cx, cy - r), (cx + r * 0.22, cy - r * 0.22), (cx + r, cy),
        (cx + r * 0.22, cy + r * 0.22), (cx, cy + r), (cx - r * 0.22, cy + r * 0.22),
        (cx - r, cy), (cx - r * 0.22, cy - r * 0.22),
    ]
    draw.polygon([(sc(x), sc(y)) for x, y in pts], fill=fill)


def render():
    W = H = sc(BASE)

    # ---- pure black rounded-square tile
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    tile = Image.new("L", (W, H), 0)
    td = ImageDraw.Draw(tile)
    td.rounded_rectangle([sc(28), sc(28), sc(996), sc(996)], radius=sc(210), fill=255)
    bg = vgradient(W, H, [(0.0, (12, 12, 14)), (1.0, (2, 2, 4))]).convert("RGBA")
    img = Image.composite(bg, img, tile)

    # ---- VI mask: huge bold sans, sized to fill the width under the crown
    vi_mask = Image.new("L", (W, H), 0)
    chosen = None
    for size in range(720, 200, -10):
        f = find_bold_sans(sc(size))
        probe = Image.new("L", (W, H), 0)
        ImageDraw.Draw(probe).text((sc(512), sc(478)), "VI", font=f, anchor="ma",
                                    fill=255, stroke_width=sc(3), stroke_fill=255)
        bb = probe.getbbox()
        if bb and bb[2] - bb[0] <= sc(700) and bb[3] <= sc(932) and bb[1] >= sc(470):
            chosen = probe
            break
    if chosen is None:
        f = find_bold_sans(sc(420))
        ImageDraw.Draw(vi_mask).text((sc(512), sc(478)), "VI", font=f, anchor="ma",
                                      fill=255, stroke_width=sc(3), stroke_fill=255)
    else:
        vi_mask = chosen

    # ---- crown mask: body + tip balls + band
    crown_mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(crown_mask)
    body = [(212, 478), (212, 282), (372, 382), (512, 214), (652, 382), (812, 282), (812, 478)]
    md.polygon([(sc(x), sc(y)) for x, y in body], fill=255)
    for cx, cy, r in [(212, 266, 47), (512, 198, 56), (812, 266, 47)]:
        md.ellipse([sc(cx - r), sc(cy - r), sc(cx + r), sc(cy + r)], fill=255)
    md.rounded_rectangle([sc(212), sc(416), sc(812), sc(500)], radius=sc(20), fill=255)

    # ---- neon halos (wide soft + tight bright), then hot cores
    img = glow_layer(img, vi_mask, NEON_BLUE, sc(20), 0.85)
    img = glow_layer(img, vi_mask, NEON_BLUE, sc(7), 0.95)
    img = glow_layer(img, crown_mask, NEON_RED, sc(20), 0.85)
    img = glow_layer(img, crown_mask, NEON_RED, sc(7), 0.95)

    vi_core = vgradient(W, H, [(0.30, (232, 254, 255)), (0.52, (160, 240, 255)),
                               (0.78, (0, 191, 255))]).convert("RGBA")
    img = Image.composite(vi_core, img, vi_mask)

    crown_core = vgradient(W, H, [(0.10, (255, 211, 221)), (0.30, (255, 92, 122)),
                                  (0.48, (255, 23, 68))]).convert("RGBA")
    img = Image.composite(crown_core, img, crown_mask)

    d = ImageDraw.Draw(img)

    # ---- sparkles (red left, blue right)
    sparkle(d, 186, 176, 30, (255, 51, 85, 255))
    sparkle(d, 828, 168, 42, (0, 213, 255, 255))

    # ---- crown details: band edge, blue jewels, cyan diamond
    d.rounded_rectangle([sc(212), sc(416), sc(812), sc(500)], radius=sc(20),
                        outline=(120, 0, 24, 200), width=sc(4))
    for cx, color in [(322, (0, 213, 255, 255)), (512, (232, 254, 255, 255)), (702, (0, 213, 255, 255))]:
        r = 22
        d.ellipse([sc(cx - r), sc(458 - r), sc(cx + r), sc(458 + r)], fill=color)
        hr = 6
        d.ellipse([sc(cx - hr - 5), sc(458 - hr - 7), sc(cx - hr - 5 + 2 * hr), sc(458 - hr - 7 + 2 * hr)],
                  fill=(255, 255, 255, 230))
    diamond = [(512, 308), (540, 344), (512, 380), (484, 344)]
    d.polygon([(sc(x), sc(y)) for x, y in diamond], fill=(0, 213, 255, 255))
    d.polygon([(sc(x), sc(y)) for x, y in [(512, 308), (540, 344), (512, 344)]],
              fill=(255, 255, 255, 120))

    # ---- faint neon-blue keyline inside the tile edge
    d.rounded_rectangle([sc(58), sc(58), sc(966), sc(966)], radius=sc(186),
                        outline=(0, 191, 255, 55), width=sc(4))

    img = Image.composite(img, Image.new("RGBA", img.size, (0, 0, 0, 0)), tile)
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
    except Exception as exc:
        print(f"icon.ico skipped ({exc}); build it with: convert crown-logo.png -define icon:auto-resize=256,128,64,48,32,24,16 icon.ico")
    print(f"master logo: {ASSETS / 'crown-logo.png'}")
    print(f"icons: {', '.join(sizes)} in {ICONS}")


if __name__ == "__main__":
    main()
