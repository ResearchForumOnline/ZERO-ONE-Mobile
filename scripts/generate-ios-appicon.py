#!/usr/bin/env python3
from pathlib import Path
import json
from PIL import Image, ImageDraw

SRC = Path(r"C:\Users\Administrator\ZERO-ONE-Desktop\assets\zero-one-icon.png")
OUT = Path(__file__).resolve().parents[1] / "ios" / "App" / "App" / "Assets.xcassets" / "AppIcon.appiconset"
BG = (5, 7, 11, 255)


def load():
    img = Image.open(SRC).convert("RGBA")
    bbox = img.split()[-1].getbbox()
    return img.crop(bbox) if bbox else img


def rounded(size: int) -> Image.Image:
    logo = load()
    base = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=int(size * 0.22), fill=255)
    bg = Image.new("RGBA", (size, size), BG)
    base.paste(bg, (0, 0), mask)
    mark = logo.copy()
    mark.thumbnail((int(size * 0.7), int(size * 0.7)), Image.Resampling.LANCZOS)
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    layer.paste(mark, ((size - mark.width) // 2, (size - mark.height) // 2), mark)
    return Image.alpha_composite(base, layer)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    icon = rounded(1024)
    path = OUT / "AppIcon-512@2x.png"
    icon.save(path, optimize=True)
    (OUT / "Contents.json").write_text(
        json.dumps(
            {
                "images": [
                    {
                        "idiom": "universal",
                        "platform": "ios",
                        "size": "1024x1024",
                        "filename": "AppIcon-512@2x.png",
                    }
                ],
                "info": {"author": "xcode", "version": 1},
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    print("iOS AppIcon", path.stat().st_size)


if __name__ == "__main__":
    main()
