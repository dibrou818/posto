"""Posto v4: ten variations of the original red house icon.

01 is a clean, symmetric redraw of the hand-made original; the others each
change one thing. Needs shapely: python generate.py
"""

from pathlib import Path

from shapely import affinity
from shapely.geometry import MultiPolygon, Point, Polygon, box
from shapely.ops import unary_union

RED = "#FF3B30"
WHITE = "#FFFFFF"
AMBER = "#FFB23E"
OUT = Path(__file__).parent / "svg"
Q = 48


def circle(x, y, r):
    return Point(x, y).buffer(r, quad_segs=Q)


def round_out(g, r):
    """Round convex corners only."""
    return g.buffer(-r, quad_segs=Q).buffer(r, quad_segs=Q)


def round_in(g, r):
    """Round concave corners only."""
    return g.buffer(r, quad_segs=Q).buffer(-r, quad_segs=Q)


def path(g):
    g = g.simplify(0.3, preserve_topology=True)
    polys = g.geoms if isinstance(g, MultiPolygon) else [g]
    d = ""
    for p in polys:
        for ring in [p.exterior, *p.interiors]:
            pts = list(ring.coords)[:-1]
            d += "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + "Z"
    return d


def svg(*layers):
    body = "".join(f'<path fill="{c}" fill-rule="evenodd" d="{path(g)}"/>' for g, c in layers)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f'<rect width="512" height="512" rx="116" fill="{RED}"/>{body}</svg>')


# Proportions measured on the original, made symmetric around x = 256.
L, R, TOP, EAVE, FOOT, DOOR_TOP = 97, 415, 97, 230, 400, 262
DOOR_L, DOOR_R = 176, 336


def silhouette():
    return Polygon([(L, FOOT), (L, EAVE), (256, TOP), (R, EAVE), (R, FOOT)])


def square_door():
    c = 14  # the small bevels on the original's door
    return Polygon([(DOOR_L, 600), (DOOR_L, DOOR_TOP + c), (DOOR_L + c, DOOR_TOP),
                    (DOOR_R - c, DOOR_TOP), (DOOR_R, DOOR_TOP + c), (DOOR_R, 600)])


def arch_door():
    return unary_union([box(DOOR_L, 300, DOOR_R, 600), circle(256, 300, 80)])


def house(door=None, r=37):
    """Legs are 79 wide, so r just under half of that gives near half-circle
    leg ends like the original (r >= 39.5 would erase the legs)."""
    return round_out(silhouette().difference(door if door is not None else square_door()), r)


def stepped():
    g = unary_union([box(L, 236, R, FOOT), box(128, 186, 384, 240),
                     box(164, 140, 348, 190), box(204, 96, 308, 144)])
    g = round_in(round_out(g, 16), 8)
    return round_out(g.difference(square_door()), 16)


def bell():
    g = unary_union([box(L, 214, R, FOOT), box(170, 112, 342, 230)])
    g = round_out(round_in(g, 50), 40)
    return round_out(g.difference(square_door()), 37)


def neighbours():
    big = affinity.scale(house(), .62, .62, origin=(256, FOOT))
    small = affinity.scale(house(), .44, .44, origin=(256, FOOT))
    return unary_union([affinity.translate(big, 62, 0), affinity.translate(small, -128, 0)])


def doorway_glow():
    opening = square_door().intersection(box(0, 0, 512, FOOT - 37))
    return opening.intersection(silhouette().buffer(0))


def two_doors():
    """Same house as 01, three legs and two openings of equal width."""
    leg = 66
    gap = (R - L - 3 * leg) / 2
    c = 12
    doors = []
    for i in range(2):
        x1 = L + leg + i * (leg + gap)
        x2 = x1 + gap
        doors.append(Polygon([(x1, 600), (x1, DOOR_TOP + c), (x1 + c, DOOR_TOP),
                              (x2 - c, DOOR_TOP), (x2, DOOR_TOP + c), (x2, 600)]))
    return round_out(silhouette().difference(unary_union(doors)), 32)


VARIANTS = [
    ("01-reproduction", "Reproduction exacte", lambda: svg((house(), WHITE))),
    ("02-porte-arche", "Porte en arche", lambda: svg((house(arch_door()), WHITE))),
    ("03-hublot", "Avec hublot", lambda: svg((house().difference(circle(256, 186, 28)), WHITE))),
    ("04-porte-allumee", "Porte allumée", lambda: svg((house(), WHITE), (round_in(doorway_glow(), 0.1), AMBER))),
    ("05-soleil-seuil", "Soleil sur le seuil",
     lambda: svg((house(), WHITE), (circle(256, FOOT, 50).intersection(box(0, 0, 512, FOOT)), WHITE))),
    ("06-galet", "Galet", lambda: svg((round_in(house(box(200, 286, 312, 600), r=48), 18), WHITE))),
    ("07-pignon-gradins", "Pignon à gradins", lambda: svg((stepped(), WHITE))),
    ("08-pignon-cloche", "Pignon en cloche", lambda: svg((bell(), WHITE))),
    ("09-contour", "Contour", lambda: svg((house().difference(house().buffer(-30, quad_segs=Q)), WHITE))),
    ("10-quartier", "Quartier", lambda: svg((neighbours(), WHITE))),
    ("11-trois-piliers", "Trois piliers", lambda: svg((two_doors(), WHITE))),
]

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, _, make in VARIANTS:
        (OUT / f"{name}.svg").write_text(make())
    print("wrote", len(VARIANTS))
