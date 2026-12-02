"""Writes every app icon from the final Posto logo (v10: house tilted 7°,
white, on a red vertical gradient). PNGs are drawn straight from the
geometry with Pillow (4x supersampled), so no SVG renderer is involved.

Run from the repo root: brand/.../venv python brand/logo-final/build_app_icons.py
"""

import importlib.util
from pathlib import Path

from PIL import Image, ImageDraw
from shapely import affinity
from shapely.geometry import MultiPolygon

ROOT = Path(__file__).resolve().parents[2]
_spec = importlib.util.spec_from_file_location("v8", ROOT / "brand" / "logos-v8" / "generate.py")
v8 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(v8)

TOP, BOTTOM = (0xFF, 0x57, 0x53), (0xF2, 0x34, 0x3A)
ANGLE = 7
HOUSE = affinity.rotate(v8.house(), -ANGLE, origin=(256, 256))
D = v8.path(HOUSE)


def house(scale=1.0):
    return affinity.scale(HOUSE, scale, scale, origin=(256, 256)) if scale != 1 else HOUSE


def render(size, rounded=True, scale=1.0, ss=4):
    """rounded=False gives a full-bleed square (iOS, maskable): the OS cuts the corners."""
    n = size * ss
    k = n / 512
    grad = Image.new("RGB", (1, n))
    for y in range(n):
        t = y / (n - 1)
        grad.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(TOP, BOTTOM)))
    img = grad.resize((n, n)).convert("RGBA")
    draw = ImageDraw.Draw(img)
    g = house(scale)
    for poly in (g.geoms if isinstance(g, MultiPolygon) else [g]):
        draw.polygon([(x * k, y * k) for x, y in poly.exterior.coords], fill="white")
        for hole in poly.interiors:
            draw.polygon([(x * k, y * k) for x, y in hole.coords], fill=None)
    if rounded:
        mask = Image.new("L", (n, n), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, n - 1, n - 1), radius=116 * k, fill=255)
        img.putalpha(mask)
    out = img.resize((size, size), Image.LANCZOS)
    return out if rounded else out.convert("RGB")


GRAD = ('<defs><linearGradient id="posto-fond" x1="0" y1="0" x2="0" y2="1">'
        '<stop offset="0" stop-color="#FF5753"/><stop offset="1" stop-color="#F2343A"/></linearGradient></defs>')


def svg_tile(rounded=True):
    rx = ' rx="116"' if rounded else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{GRAD}'
            f'<rect width="512" height="512"{rx} fill="url(#posto-fond)"/><path fill="#FFFFFF" d="{D}"/></svg>\n')


def main():
    app, pub = ROOT / "src" / "app", ROOT / "public"
    (pub / "icons").mkdir(exist_ok=True)
    # Web (Next.js metadata files)
    (app / "icon.png").unlink(missing_ok=True)
    (app / "icon1.svg").write_text(svg_tile())
    render(96).save(app / "icon2.png")
    render(180, rounded=False).save(app / "apple-icon.png")
    render(256).save(app / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    # Manifest
    render(192).save(pub / "icons" / "icon-192.png")
    render(512).save(pub / "icons" / "icon-512.png")
    render(512, rounded=False, scale=.8).save(pub / "icons" / "icon-maskable-512.png")
    # Brand files
    (pub / "brand" / "posto-icon.svg").write_text(svg_tile())
    (pub / "brand" / "posto-icon-square.svg").write_text(svg_tile(rounded=False))
    (pub / "brand" / "posto-mark.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#FF4041" d="{D}"/></svg>\n')
    # iOS shell: 1024, full bleed, no transparency
    render(1024, rounded=False).save(ROOT / "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png")
    print("ok")


if __name__ == "__main__":
    main()
