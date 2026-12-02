"""Posto v6: the kept house, same drawing every time (round apex and eaves,
two legs ending in half-circles, bevelled opening), only proportions change.
Needs shapely: python generate.py
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "logos-v4"))
from generate import Polygon, path, round_out  # noqa: E402

OUT = Path(__file__).parent / "svg"
RED = "#FF4041"
BASE = dict(L=97, R=415, TOP=97, EAVE=230, FOOT=400, DOOR_TOP=262, DOOR_L=176, DOOR_R=336, bevel=14)


def house(**kw):
    p = BASE | kw
    shape = Polygon([(p["L"], p["FOOT"]), (p["L"], p["EAVE"]), (256, p["TOP"]), (p["R"], p["EAVE"]), (p["R"], p["FOOT"])])
    c, dl, dr, dt = p["bevel"], p["DOOR_L"], p["DOOR_R"], p["DOOR_TOP"]
    door = Polygon([(dl, 600), (dl, dt + c), (dl + c, dt), (dr - c, dt), (dr, dt + c), (dr, 600)])
    leg = dl - p["L"]
    r = leg / 2 - 2  # just under half the leg: the feet always end in a half-circle
    return round_out(shape.difference(door), r)


def svg(g):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f'<rect width="512" height="512" rx="116" fill="{RED}"/>'
            f'<path fill="#FFFFFF" fill-rule="evenodd" d="{path(g)}"/></svg>')


VARIANTS = [
    ("01-reference", dict()),
    ("02-plus-haute", dict(TOP=78, EAVE=214, FOOT=412, DOOR_TOP=250)),
    ("03-plus-large", dict(L=82, R=430, DOOR_L=161, DOOR_R=351)),
    ("04-plus-etroite", dict(L=114, R=398, DOOR_L=193, DOOR_R=319)),
    ("05-jambes-epaisses", dict(DOOR_L=190, DOOR_R=322)),
    ("06-jambes-fines", dict(DOOR_L=165, DOOR_R=347)),
    ("07-toit-pentu", dict(TOP=74)),
    ("08-toit-doux", dict(TOP=120, EAVE=240, DOOR_TOP=270)),
    ("09-ouverture-haute", dict(DOOR_TOP=246, TOP=80, EAVE=214)),
    ("10-ouverture-basse", dict(DOOR_TOP=286)),
]

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, kw in VARIANTS:
        (OUT / f"{name}.svg").write_text(svg(house(**kw)))
    print("wrote", len(VARIANTS))
