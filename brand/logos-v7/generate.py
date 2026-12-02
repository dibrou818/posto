"""Posto v7: v6/05 (thick legs) combined with v6/07 (steep roof), and the
inner joints between legs and roof rounded instead of cut. Needs shapely.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "logos-v4"))
from generate import Polygon, box, path, round_out  # noqa: E402

OUT = Path(__file__).parent / "svg"
RED = "#FF4041"
BASE = dict(L=97, R=415, TOP=97, EAVE=230, FOOT=400, DOOR_TOP=262, DOOR_L=176, DOOR_R=336)
THICK = dict(DOOR_L=190, DOOR_R=322)   # v6/05
STEEP = dict(TOP=74)                   # v6/07


def house(inner=None, **kw):
    """inner=None keeps the cut corners (14px bevel); a number rounds them with that radius."""
    p = BASE | kw
    shape = Polygon([(p["L"], p["FOOT"]), (p["L"], p["EAVE"]), (256, p["TOP"]), (p["R"], p["EAVE"]), (p["R"], p["FOOT"])])
    dl, dr, dt = p["DOOR_L"], p["DOOR_R"], p["DOOR_TOP"]
    if inner is None:
        c = 14
        door = Polygon([(dl, 600), (dl, dt + c), (dl + c, dt), (dr - c, dt), (dr, dt + c), (dr, 600)])
    else:
        door = round_out(box(dl, dt, dr, 600), inner)
    r = (dl - p["L"]) / 2 - 2  # feet always end in a half-circle
    return round_out(shape.difference(door), r)


def svg(g):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f'<rect width="512" height="512" rx="116" fill="{RED}"/>'
            f'<path fill="#FFFFFF" fill-rule="evenodd" d="{path(g)}"/></svg>')


VARIANTS = [
    ("01-combo", dict(**THICK, **STEEP)),
    ("02-combo-joints-doux", dict(**THICK, **STEEP, inner=16)),
    ("03-combo-joints-ronds", dict(**THICK, **STEEP, inner=30)),
    ("04-combo-joints-tres-ronds", dict(**THICK, **STEEP, inner=44)),
    ("05-jambes-epaisses-joints-ronds", dict(**THICK, inner=30)),
    ("06-toit-pentu-joints-ronds", dict(**STEEP, inner=30)),
]

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, kw in VARIANTS:
        (OUT / f"{name}.svg").write_text(svg(house(**kw)))
    print("wrote", len(VARIANTS))
