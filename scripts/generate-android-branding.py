#!/usr/bin/env python3
"""Generate ZERO ONE launcher icons, adaptive foregrounds, splash, and PWA icons from brand asset."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(r"C:\Users\Administrator\ZERO-ONE-Desktop\assets\zero-one-icon.png")
RES = ROOT / "android" / "app" / "src" / "main" / "res"
PUBLIC_ICONS = ROOT / "public" / "icons"
ASSETS = ROOT / "assets" / "brand"

BG = (5, 7, 11, 255)  # #05070b
WHITE = (255, 255, 255, 255)

# Android density multipliers for 48dp launcher / 108dp adaptive fg
LEGACY = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
ADAPTIVE_FG = {
    "mipmap-mdpi": 108,
    "mipmap-hdpi": 162,
    "mipmap-xhdpi": 216,
    "mipmap-xxhdpi": 324,
    "mipmap-xxxhdpi": 432,
}
SPLASH = {
    "drawable": (480, 800),
    "drawable-port-mdpi": (320, 480),
    "drawable-port-hdpi": (480, 800),
    "drawable-port-xhdpi": (720, 1280),
    "drawable-port-xxhdpi": (1080, 1920),
    "drawable-port-xxxhdpi": (1440, 2560),
    "drawable-land-mdpi": (480, 320),
    "drawable-land-hdpi": (800, 480),
    "drawable-land-xhdpi": (1280, 720),
    "drawable-land-xxhdpi": (1920, 1080),
    "drawable-land-xxxhdpi": (2560, 1440),
}


def load_logo() -> Image.Image:
    img = Image.open(SRC).convert("RGBA")
    # Trim near-black borders so logo fills adaptive safe zone better
    alpha = img.split()[-1]
    bbox = alpha.getbbox()
    if bbox:
        img = img.crop(bbox)
    return img


def fit_logo(logo: Image.Image, canvas: int, scale: float = 0.72) -> Image.Image:
    out = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    target = max(1, int(canvas * scale))
    fitted = logo.copy()
    fitted.thumbnail((target, target), Image.Resampling.LANCZOS)
    x = (canvas - fitted.width) // 2
    y = (canvas - fitted.height) // 2
    out.paste(fitted, (x, y), fitted)
    return out


def rounded_square(size: int, radius_ratio: float = 0.22) -> Image.Image:
    """Legacy launcher icon with dark rounded square + logo."""
    logo = load_logo()
    base = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    radius = max(4, int(size * radius_ratio))
    # rounded rect background
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    bg = Image.new("RGBA", (size, size), BG)
    base.paste(bg, (0, 0), mask)
    mark = fit_logo(logo, size, 0.70)
    base = Image.alpha_composite(base, mark)
    return base


def adaptive_foreground(size: int) -> Image.Image:
    """Adaptive icon foreground (transparent canvas, logo in safe zone ~66%)."""
    logo = load_logo()
    return fit_logo(logo, size, 0.62)


def splash(w: int, h: int) -> Image.Image:
    logo = load_logo()
    canvas = Image.new("RGBA", (w, h), BG)
    # logo about 36% of min dimension
    target = int(min(w, h) * 0.36)
    mark = logo.copy()
    mark.thumbnail((target, target), Image.Resampling.LANCZOS)
    # soft glow
    glow = mark.copy().filter(ImageFilter.GaussianBlur(radius=max(2, target // 18)))
    gx = (w - glow.width) // 2
    gy = (h - glow.height) // 2 - int(h * 0.02)
    # purple-ish glow layer
    glow_col = Image.new("RGBA", glow.size, (169, 112, 255, 90))
    glow_col.putalpha(glow.split()[-1].point(lambda a: min(255, int(a * 0.55))))
    canvas.paste(glow_col, (gx, gy), glow_col)
    x = (w - mark.width) // 2
    y = (h - mark.height) // 2 - int(h * 0.02)
    canvas.paste(mark, (x, y), mark)
    # wordmark
    try:
        from PIL import ImageFont
        font_size = max(18, int(min(w, h) * 0.045))
        font = ImageFont.truetype("arial.ttf", font_size)
    except Exception:
        font = ImageFont.load_default()
    draw = ImageDraw.Draw(canvas)
    text = "ZERO ONE"
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(((w - tw) // 2, y + mark.height + int(h * 0.03)), text, fill=(226, 232, 240, 230), font=font)
    return canvas


def save_png(img: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, format="PNG", optimize=True)
    print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size} bytes)")


def main() -> None:
    if not SRC.exists():
        raise SystemExit(f"Missing brand asset: {SRC}")

    ASSETS.mkdir(parents=True, exist_ok=True)
    PUBLIC_ICONS.mkdir(parents=True, exist_ok=True)

    # Master brand copies
    logo = load_logo()
    save_png(logo, ASSETS / "zero-one-logo.png")
    save_png(rounded_square(1024, 0.22), ASSETS / "zero-one-app-icon-1024.png")
    save_png(fit_logo(logo, 1024, 0.62), ASSETS / "zero-one-adaptive-fg-1024.png")

    # Legacy + round launchers
    for folder, size in LEGACY.items():
        icon = rounded_square(size)
        save_png(icon, RES / folder / "ic_launcher.png")
        # round: circular crop of same
        round_mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(round_mask).ellipse((0, 0, size - 1, size - 1), fill=255)
        rounded = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        rounded.paste(icon, (0, 0), round_mask)
        save_png(rounded, RES / folder / "ic_launcher_round.png")

    # Adaptive foregrounds
    for folder, size in ADAPTIVE_FG.items():
        save_png(adaptive_foreground(size), RES / folder / "ic_launcher_foreground.png")

    # Adaptive XML + solid dark background color
    (RES / "values" / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        "<resources>\n"
        '    <color name="ic_launcher_background">#05070B</color>\n'
        "</resources>\n",
        encoding="utf-8",
    )
    for name in ("ic_launcher.xml", "ic_launcher_round.xml"):
        (RES / "mipmap-anydpi-v26" / name).write_text(
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <background android:drawable="@color/ic_launcher_background"/>\n'
            '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
            "</adaptive-icon>\n",
            encoding="utf-8",
        )

    # Splash screens
    for folder, (w, h) in SPLASH.items():
        save_png(splash(w, h), RES / folder / "splash.png")

    # PWA / web icons
    for size, name in ((192, "icon-192.png"), (512, "icon-512.png"), (512, "icon-512-maskable.png")):
        save_png(rounded_square(size, 0.22), PUBLIC_ICONS / name)

    # Favicon-style 48
    save_png(rounded_square(48, 0.22), PUBLIC_ICONS / "icon-48.png")

    # In-app / offline / install logo (must ship in public/ so Vite + Capacitor include it)
    public = ROOT / "public"
    public.mkdir(parents=True, exist_ok=True)
    web_logo = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    mark = logo.copy()
    mark.thumbnail((472, 472), Image.Resampling.LANCZOS)
    web_logo.paste(mark, ((512 - mark.width) // 2, (512 - mark.height) // 2), mark)
    save_png(web_logo, public / "logo.png")
    sm = web_logo.copy()
    sm.thumbnail((192, 192), Image.Resampling.LANCZOS)
    save_png(sm, public / "logo-192.png")

    print("ZERO ONE branding assets generated (launcher, splash, PWA, logo.png).")


if __name__ == "__main__":
    main()
