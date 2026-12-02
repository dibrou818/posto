"""Generate the Posto logo explorations (v2).

Every glyph is built from simple geometry, then passed through one
morphological smoothing step (close + open with the same radius). That gives
every corner, inside and outside, the same rounding, so no construction
circles or seams show. Run with a Python that has shapely installed:

    python generate.py
"""

from pathlib import Path

from shapely import affinity
from shapely.geometry import MultiPolygon, Point, Polygon, box
from shapely.ops import unary_union

RED = "#FF3B30"
CREAM = "#FFF8F2"
OUT = Path(__file__).parent
Q = 48  # segments per quarter circle


def circle(x, y, r):
    return Point(x, y).buffer(r, quad_segs=Q)


def drop(x, y, r, tip):
    """Circle plus a point, joined by tangent lines: a seamless teardrop."""
    return unary_union([circle(x, y, r), Point(tip)]).convex_hull


def capsule(x1, y1, x2, y2, w):
    from shapely.geometry import LineString

    return LineString([(x1, y1), (x2, y2)]).buffer(w / 2, quad_segs=Q)


def rbox(x1, y1, x2, y2, r):
    return box(x1 + r, y1 + r, x2 - r, y2 - r).buffer(r, quad_segs=Q)


def smooth(g, r):
    """Same radius on every concave and convex corner."""
    g = g.buffer(r, quad_segs=Q).buffer(-r, quad_segs=Q)
    return g.buffer(-r, quad_segs=Q).buffer(r, quad_segs=Q)


def ring_path(coords):
    pts = list(coords)
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    d += "".join(f"L{x:.1f} {y:.1f}" for x, y in pts[1:-1])
    return d + "Z"


def to_path(g):
    g = g.simplify(0.35, preserve_topology=True)
    polys = g.geoms if isinstance(g, MultiPolygon) else [g]
    d = ""
    for p in polys:
        d += ring_path(p.exterior.coords)
        for hole in p.interiors:
            d += ring_path(hole.coords)
    return d


def centre(g):
    x1, y1, x2, y2 = g.bounds
    return affinity.translate(g, 256 - (x1 + x2) / 2, 256 - (y1 + y2) / 2)


def svg(glyph):
    glyph = centre(glyph)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
        f'<rect width="512" height="512" rx="116" fill="{RED}"/>'
        f'<path fill="{CREAM}" fill-rule="evenodd" d="{to_path(glyph)}"/></svg>'
    )


# 01 · P-repère: the bowl is a map pin's head, the stem tapers into the pin's
# point with tangent continuity (no arrow stuck under a column any more).
def p_repere():
    bowl = circle(292, 206, 110)
    stem = unary_union([box(154, 96, 246, 300), circle(200, 300, 46), Point(204, 440)]).convex_hull
    shoulder = box(154, 96, 292, 150)
    shape = unary_union([bowl, stem, shoulder]).difference(circle(292, 206, 44))
    return smooth(shape, 22)


# 02 · P-repère posé: same P, landed on the map (the drop shadow every map
# pin has), which makes the silhouette unmistakable at small sizes.
def p_repere_pose():
    bowl = circle(292, 190, 104)
    stem = unary_union([box(160, 86, 248, 276), circle(204, 276, 44), Point(208, 404)]).convex_hull
    shoulder = box(160, 86, 292, 136)
    shape = unary_union([bowl, stem, shoulder]).difference(circle(292, 190, 42))
    ground = affinity.scale(circle(208, 446, 50), 1, 0.22)
    return unary_union([smooth(shape, 22), ground])


# 03 · Ticket de sortie: a ticket (outings, events) with the pin punched out
# of it. Tilted so it feels handed to you.
def ticket():
    t = rbox(96, 156, 416, 356, 44)
    t = t.difference(circle(96, 256, 34)).difference(circle(416, 256, 34))
    for y in range(184, 340, 30):
        t = t.difference(circle(322, y, 8))
    pin = drop(208, 236, 50, (208, 322))
    t = t.difference(pin).union(circle(208, 236, 18))
    return affinity.rotate(smooth(t, 6), -10, origin=(256, 256))


# 04 · Pignon lillois: the stepped Flemish gable of Vieux-Lille facades. Keeps
# the roof-and-legs idea of the original logo, but it reads as a Lille street,
# not a house for sale. The round window is the "o" of Posto.
def pignon():
    g = unary_union([
        box(132, 252, 380, 412),
        box(160, 206, 352, 260),
        box(190, 160, 322, 214),
        box(220, 112, 292, 168),
    ])
    g = smooth(g, 14)
    door = unary_union([box(222, 344, 290, 430), circle(256, 344, 34)])
    g = g.difference(door).difference(circle(256, 262, 30))
    return smooth(g, 8)


# 05 · Épingle soleil: a pin holding a sun setting on the horizon. The app's
# signature feature (sunny terraces, live light) in one sign.
def epingle_soleil():
    pin = drop(256, 214, 128, (256, 442))
    import math

    cut = [circle(256, 214, 36)]
    for k in range(8):
        a = k * math.pi / 4
        cut.append(capsule(256 + 56 * math.cos(a), 214 + 56 * math.sin(a),
                           256 + 76 * math.cos(a), 214 + 76 * math.sin(a), 16))
    return smooth(pin.difference(unary_union(cut)), 6)


# 06 · Lys-repère: Lille's fleur de lys folded into a pin. Central petal up,
# two petals curling out, a band, and the stem becomes the pin's point.
def lys():
    centre = drop(256, 232, 46, (256, 104))
    ring = circle(204, 292, 92).difference(circle(204, 292, 46))
    left = ring.intersection(box(0, 0, 206, 292)).union(circle(138, 292, 18))
    right = affinity.scale(left, -1, 1, origin=(256, 256))
    band = capsule(190, 300, 322, 300, 36)
    tail = drop(256, 300, 46, (256, 444))
    return smooth(unary_union([centre, left, right, band, tail]), 10)


# 07 · Flèche-repère: the navigation arrow idea, made Posto's own: a soft,
# tilted arrow carrying the "o" spot, so it says "on y va" and "c'est ici".
def fleche():
    a = Polygon([(256, 92), (392, 410), (256, 342), (120, 410)])
    a = smooth(a.buffer(10, join_style=1), 22).difference(circle(256, 262, 34))
    return a


VARIANTS = {
    "01-p-repere": p_repere,
    "02-p-repere-pose": p_repere_pose,
    "03-ticket-sortie": ticket,
    "04-pignon-lillois": pignon,
    "05-epingle-soleil": epingle_soleil,
}

if __name__ == "__main__":
    for name, fn in VARIANTS.items():
        (OUT / f"{name}.svg").write_text(svg(fn()))
        print("wrote", name)
