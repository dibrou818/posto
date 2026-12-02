"""Posto v8: v7/03 (thick legs, steep roof, rounded inner joints) as the base,
plus nine light twists. Each variation gets the app icon and a lockup with
the "posto" wordmark. Needs shapely: python generate.py
"""

import importlib.util
from pathlib import Path

from shapely import affinity
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

_spec = importlib.util.spec_from_file_location("v4", Path(__file__).parent.parent / "logos-v4" / "generate.py")
v4 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(v4)
path, round_out, round_in = v4.path, v4.round_out, v4.round_in

OUT = Path(__file__).parent / "svg"
RED, WHITE, AMBER, INK, SHADOW = "#FF4041", "#FFFFFF", "#FFB23E", "#2A1B17", "#D9302F"
Q = 48

# v7/03
L, R, TOP, EAVE, FOOT, DOOR_TOP, DOOR_L, DOOR_R, INNER = 97, 415, 74, 230, 400, 262, 190, 322, 30


def circle(x, y, r):
    return Point(x, y).buffer(r, quad_segs=Q)


def house(foot_left=FOOT, foot_right=FOOT):
    shape = Polygon([(L, foot_left), (L, EAVE), (256, TOP), (R, EAVE), (R, foot_right)])
    door = round_out(box(DOOR_L, DOOR_TOP, DOOR_R, 600), INNER)
    return round_out(shape.difference(door), (DOOR_L - L) / 2 - 2)


def overhang():
    """Roof wider than the walls, like real eaves."""
    roof = Polygon([(70, 250), (256, 74), (442, 250)])
    walls = box(122, 180, 390, FOOT)
    dl, dr = 122 + 84, 390 - 84
    door = round_out(box(dl, DOOR_TOP, dr, 600), 26)
    g = round_in(unary_union([roof, walls]), 14).difference(door)
    return round_out(g, 40)


def long_shadow(g):
    tile = round_out(box(0, 0, 512, 512), 116)
    steps = [affinity.translate(g, t, t) for t in range(0, 420, 3)]
    return unary_union(steps).intersection(tile)


def icon(*layers):
    body = "".join(f'<path fill="{c}" fill-rule="evenodd" d="{path(g)}"/>' for g, c in layers)
    return f'<rect width="512" height="512" rx="116" fill="{RED}"/>{body}'


def icon_svg(inner):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{inner}</svg>'


WORD = 'font-family="Outfit, \'Plus Jakarta Sans\', sans-serif" font-weight="600" fill="#2A1B17"'


def lockup(inner):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1060 360">'
            f'<g transform="translate(20 20) scale(0.625)">{inner}</g>'
            f'<text x="388" y="248" font-size="200" letter-spacing="-4" {WORD}>posto</text></svg>')


def wordmark():
    """'post' + the house as the final o: you end up home."""
    s = 0.5
    x0 = 30 + 390 + 14
    g = affinity.translate(affinity.scale(house(), s, s, origin=(0, 0)), x0 - L * s, 250 - FOOT * s)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1060 360">'
            f'<text x="30" y="250" font-size="200" letter-spacing="-4" textLength="390" {WORD}>post</text>'
            f'<path fill="{RED}" d="{path(g)}"/></svg>')


H = house()
VARIANTS = [
    ("01-base", icon((H, WHITE))),
    ("02-en-marche", icon((house(foot_right=356), WHITE))),
    ("03-lumiere", icon((H, WHITE), (circle(256, FOOT - 28, 28), AMBER))),
    ("04-etincelle", icon((H, WHITE), (circle(374, 118, 22), WHITE))),
    ("05-soleil", icon((circle(160, 128, 56).difference(H.buffer(14, quad_segs=Q)), AMBER), (H, WHITE))),
    ("06-seuil", icon((affinity.translate(H, 0, -24), WHITE), (round_out(box(L, 402, R, 430), 13), WHITE))),
    ("07-penchee", icon((affinity.rotate(H, -9, origin=(256, 256)), WHITE))),
    ("08-toit-debordant", icon((overhang(), WHITE))),
    ("09-ombre-longue", icon((long_shadow(H), SHADOW), (H, WHITE))),
]

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, inner in VARIANTS:
        (OUT / f"{name}.svg").write_text(icon_svg(inner))
        (OUT / f"{name}-logo.svg").write_text(lockup(inner))
    (OUT / "10-maison-o.svg").write_text(icon_svg(icon((H, WHITE))))
    (OUT / "10-maison-o-logo.svg").write_text(wordmark())
    print("wrote", 2 * len(VARIANTS) + 2)
