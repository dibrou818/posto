"""Posto v9: twists on the validated v8 house, from the user's notes: long
shadow (09), tilt (07), a reworked sun (05), the Earth's curve instead of a
straight line, and a road leading out of the door. Same red, white and ink.
Needs shapely: python generate.py
"""

import importlib.util
from pathlib import Path

from shapely import affinity
from shapely.geometry import Point, box
from shapely.ops import unary_union

_spec = importlib.util.spec_from_file_location("v8", Path(__file__).parent.parent / "logos-v8" / "generate.py")
v8 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(v8)
house, icon, icon_svg, lockup, circle, round_out = v8.house, v8.icon, v8.icon_svg, v8.lockup, v8.circle, v8.round_out
RED, WHITE, SHADOW = v8.RED, v8.WHITE, v8.SHADOW

OUT = Path(__file__).parent / "svg"
TILE = round_out(box(0, 0, 512, 512), 116)
H = house()


def shadow(g, length=420, dx=1, dy=1):
    return unary_union([affinity.translate(g, t * dx, t * dy) for t in range(0, length, 3)]).intersection(TILE)


def tilt(g, a=-9):
    return affinity.rotate(g, a, origin=(256, 256))


def planet(top=388, r=400):
    return circle(256, top + r, r)


def bezier(p0, p1, p2, p3, n=80):
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        yield (u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
               u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1])


def road(curves, w0=12, w1=34):
    """A road that widens as it comes toward you (perspective)."""
    pts = [p for c in curves for p in bezier(*c)]
    n = len(pts) - 1
    return unary_union([Point(x, y).buffer(w0 + (w1 - w0) * i / n, quad_segs=24) for i, (x, y) in enumerate(pts)]).intersection(TILE)


UP = affinity.translate(H, 0, -52)   # room for the road under the house
GENTLE = [((256, 340), (256, 400), (340, 410), (330, 460)), ((330, 460), (322, 500), (280, 520), (280, 560))]
ZIGZAG = [((256, 340), (256, 380), (180, 380), (190, 414)), ((190, 414), (200, 446), (330, 438), (326, 476)),
          ((326, 476), (322, 516), (240, 516), (240, 560))]

EARTH = planet()
ON_EARTH = affinity.translate(H, 0, -12)
TILTED_EARTH = tilt(EARTH)
SUN = circle(118, 112, 34)

VARIANTS = [
    ("01-ombre-longue", "Ombre longue", "La 09 : l'ombre de fin de journée, l'heure où l'on sort.",
     icon((shadow(H), SHADOW), (H, WHITE))),
    ("02-penchee", "Penchée", "La 07 : inclinée de 9°, vivante, un esprit sticker.",
     icon((tilt(H), WHITE))),
    ("03-penchee-ombre", "Penchée + ombre", "Les deux que tu aimes ensemble : la maison bouge et le soleil tombe.",
     icon((shadow(tilt(H)), SHADOW), (tilt(H), WHITE))),
    ("04-ombre-courte", "Ombre courte", "Une ombre plus discrète : le relief sans le côté effet.",
     icon((shadow(H, 64), SHADOW), (H, WHITE))),
    ("05-soleil-ton-sur-ton", "Soleil ton sur ton", "Un grand soleil rouge foncé derrière le toit : chaud, sans couleur en plus.",
     icon((circle(352, 150, 108).intersection(TILE), SHADOW), (H, WHITE))),
    ("06-soleil-ombre", "Le soleil fait l'ombre", "Un petit soleil blanc en haut à gauche, et c'est lui qui projette l'ombre : tout se tient.",
     icon((shadow(H), SHADOW), (SUN, WHITE), (H, WHITE))),
    ("07-sur-la-terre", "Sur la Terre", "La maison posée sur la courbe de la Terre : un lieu dehors, dans le monde.",
     icon((EARTH.intersection(TILE), SHADOW), (ON_EARTH, WHITE))),
    ("08-penchee-sur-la-terre", "Penchée sur la Terre", "Toute la scène tourne : la maison reste posée sur sa petite planète.",
     icon((TILTED_EARTH.intersection(TILE), SHADOW), (tilt(ON_EARTH), WHITE))),
    ("09-chemin", "Le chemin", "Une route douce part de la porte vers toi : on sort, on y va.",
     icon((road(GENTLE), SHADOW), (UP, WHITE))),
    ("10-chemin-zigzag", "Chemin en lacets", "La même route en zigzag léger : la balade, le dehors.",
     icon((road(ZIGZAG, 10, 30), SHADOW), (UP, WHITE))),
]

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, _, _, inner in VARIANTS:
        (OUT / f"{name}.svg").write_text(icon_svg(inner))
        (OUT / f"{name}-logo.svg").write_text(lockup(inner))
    print("wrote", 2 * len(VARIANTS))
