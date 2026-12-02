"""Posto v5: ten refinements of the kept house logo, in its colour #FF4041,
plus the same house in a few nearby reds to compare. Each refinement changes
one proportion of 01. Needs shapely: python generate.py
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "logos-v4"))
from generate import Polygon, path, round_out  # noqa: E402

OUT = Path(__file__).parent / "svg"
RED = "#FF4041"   # the colour the user kept (sampled from PhotoScape)
WHITE = "#FFFFFF"

BASE = dict(L=97, R=415, TOP=97, EAVE=230, FOOT=400, DOOR_TOP=262, DOOR_L=176, DOOR_R=336, r=37, bevel=14, outer=0)


def house(**kw):
    p = BASE | kw
    shape = Polygon([(p["L"], p["FOOT"]), (p["L"], p["EAVE"]), (256, p["TOP"]), (p["R"], p["EAVE"]), (p["R"], p["FOOT"])])
    if p["outer"]:
        tall = Polygon([(p["L"], 700), (p["L"], p["EAVE"]), (256, p["TOP"]), (p["R"], p["EAVE"]), (p["R"], 700)])
        shape = round_out(tall, p["outer"]).intersection(shape.buffer(0).envelope)
    c, dl, dr, dt = p["bevel"], p["DOOR_L"], p["DOOR_R"], p["DOOR_TOP"]
    door = Polygon([(dl, 600), (dl, dt + c), (dl + c, dt), (dr - c, dt), (dr, dt + c), (dr, 600)])
    return round_out(shape.difference(door), p["r"])


def svg(g, bg=RED, fg=WHITE):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f'<rect width="512" height="512" rx="116" fill="{bg}"/>'
            f'<path fill="{fg}" fill-rule="evenodd" d="{path(g)}"/></svg>')


VARIANTS = [
    ("01-reference", dict()),
    ("02-toit-pointu", dict(TOP=68)),
    ("03-toit-bas", dict(TOP=124, EAVE=236, DOOR_TOP=276)),
    ("04-plus-grasse", dict(DOOR_L=194, DOOR_R=318, r=44)),
    ("05-plus-fine", dict(DOOR_L=160, DOOR_R=352, r=30)),
    ("06-porte-haute", dict(DOOR_TOP=244, EAVE=214, TOP=92)),
    ("07-porte-basse", dict(DOOR_TOP=298)),
    ("08-toute-ronde", dict(outer=64)),
    ("09-angles-nets", dict(r=12, bevel=0)),
    ("10-trapue", dict(L=78, R=434, TOP=116, EAVE=238, FOOT=392, DOOR_L=170, DOOR_R=342, r=40)),
]

COLORS = [
    ("c1-actuel", "#FF4041"),
    ("c2-tomate", "#F5452C"),
    ("c3-brique-vive", "#E5382A"),
    ("c4-corail", "#FF5A36"),
    ("c5-creme", None),  # inverted: red house on cream
]

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, kw in VARIANTS:
        (OUT / f"{name}.svg").write_text(svg(house(**kw)))
    for name, col in COLORS:
        out = svg(house(), "#FFF4E8", "#F5452C") if col is None else svg(house(), col)
        (OUT / f"{name}.svg").write_text(out)
    print("wrote", len(VARIANTS) + len(COLORS))
