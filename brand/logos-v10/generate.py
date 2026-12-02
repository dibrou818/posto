"""Posto v10: the validated house (v8 base), tilted, built as layers for the
2025+ icon systems (iOS Liquid Glass, Android Material 3 Expressive).

Writes:
  layers/  the files to hand to Icon Composer / Android Studio (no baked
           corners, no baked shadow: the system adds both)
  page.html  the fragment shown in the v10 tab of brand/logos-v3
The glass look on the page is a mock-up of what the system renders.
Needs shapely: python generate.py
"""

import html
import importlib.util
from pathlib import Path

from shapely import affinity

_spec = importlib.util.spec_from_file_location("v8", Path(__file__).parent.parent / "logos-v8" / "generate.py")
v8 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(v8)
path = v8.path

HERE = Path(__file__).parent
H = v8.house()
RED, INK = "#FF4041", "#2A1B17"


def house_d(angle=7, scale=1.0):
    g = affinity.rotate(H, -angle, origin=(256, 256))
    if scale != 1:
        g = affinity.scale(g, scale, scale, origin=(256, 256))
    return path(g)


# ---------- one icon, mocked up as the system would render it ----------

STYLES = {
    #            bg top     bg bottom  glyph top  glyph bottom
    "rouge":    ("#FF5753", "#F2343A", "#FFFFFF", "#FFF0EE"),
    "aplat":    ("#FF4041", "#FF4041", "#FFFFFF", "#FFFFFF"),
    "chaud":    ("#FF6A4D", "#EC2D3E", "#FFFFFF", "#FFF0EA"),
    "sombre":   ("#34241F", "#17100E", "#FF5753", "#EE3338"),
    "teinte":   ("#1B1F27", "#0E1015", "#B9CCFF", "#93AEF5"),
}
_uid = [0]


def icon(style="rouge", angle=7, contact=False, clear=False, circle=False, scale=1.0, size=None, animate=False):
    _uid[0] += 1
    u = f"p{_uid[0]}"
    bt, bb, gt, gb = STYLES[style]
    shape = ('<circle cx="256" cy="256" r="256" {a}/>' if circle else '<rect width="512" height="512" rx="116" {a}/>')
    edge = ('<circle cx="256" cy="256" r="254.5" {a}/>' if circle else '<rect x="1.5" y="1.5" width="509" height="509" rx="115" {a}/>')
    wh = f' width="{size}" height="{size}"' if size else ""
    d = house_d(0 if animate else angle, scale)
    bg = (shape.format(a='fill="#FFFFFF" fill-opacity=".16"') if clear else shape.format(a=f'fill="url(#{u}b)"'))
    glyph_fill = 'fill="#FFFFFF" fill-opacity=".94"' if clear else f'fill="url(#{u}g)"'
    contact_el = (f'<ellipse cx="256" cy="404" rx="150" ry="16" fill="#8A0F14" opacity=".35" filter="url(#{u}c)"/>' if contact else "")
    edge_attr = f'fill="none" stroke="url(#{u}e)" stroke-width="3"'
    g_attr = f' class="walk" style="transform-origin:256px 256px"' if animate else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"{wh} role="img" aria-label="Icône Posto">'
        "<defs>"
        f'<linearGradient id="{u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bt}"/><stop offset="1" stop-color="{bb}"/></linearGradient>'
        f'<linearGradient id="{u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{gt}"/><stop offset="1" stop-color="{gb}"/></linearGradient>'
        f'<linearGradient id="{u}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/>'
        f'<stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>'
        f'<filter id="{u}s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity=".22"/></filter>'
        f'<filter id="{u}c" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="10"/></filter>'
        f'<clipPath id="{u}k">{shape.format(a="")}</clipPath>'
        "</defs>"
        f'<g clip-path="url(#{u}k)">{bg}{contact_el}'
        f'<g{g_attr}><g filter="url(#{u}s)"><path d="{d}" {glyph_fill}/></g>'
        f'<path d="{d}" fill="none" stroke="url(#{u}e)" stroke-width="4"/></g></g>'
        + edge.format(a=edge_attr) +
        "</svg>"
    )


# ---------- neutral neighbour icons for the home screen mock-ups ----------

NEIGHBOURS = [("#8FB8DE", "c"), ("#F2C57C", "b"), ("#9AD1B5", "t"), ("#C9B6E4", "c"), ("#F4A9A0", "b"),
              ("#A7C7C9", "t"), ("#E7D3A8", "b"), ("#B5C4E8", "c"), ("#CFE3A8", "t"), ("#F0B98E", "c"), ("#A9B8C9", "b")]
NAMES = ["Météo", "Notes", "Plans", "Photos", "Agenda", "Musique", "Livres", "Santé", "Réglages", "Horloge", "Fichiers"]


def neighbour(color, kind, mode, circle=False):
    shape = '<circle cx="50" cy="50" r="50" fill="{f}"/>' if circle else '<rect width="100" height="100" rx="23" fill="{f}"/>'
    if mode == "rouge":
        bg, fg, op = color, "#FFFFFF", 1
    elif mode == "sombre":
        bg, fg, op = "#232326", color, 1
    elif mode == "clair":
        bg, fg, op = "rgba(255,255,255,.18)", "#FFFFFF", .95
    else:  # teinte / themed
        bg, fg, op = ("#E7E1F4" if circle else "#14171E"), ("#4B4270" if circle else "#B9CCFF"), 1
    glyph = {"c": f'<circle cx="50" cy="50" r="19" fill="{fg}" opacity="{op}"/>',
             "b": f'<rect x="28" y="34" width="44" height="10" rx="5" fill="{fg}" opacity="{op}"/><rect x="28" y="54" width="30" height="10" rx="5" fill="{fg}" opacity="{op}"/>',
             "t": f'<path d="M50 28 74 70H26Z" fill="{fg}" opacity="{op}" stroke="{fg}" stroke-width="8" stroke-linejoin="round"/>'}[kind]
    return f'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">{shape.format(f=bg)}{glyph}</svg>'


def posto_for(mode, circle=False):
    if mode == "rouge":
        return icon("rouge", circle=circle, scale=.86 if circle else 1)
    if mode == "sombre":
        return icon("sombre")
    if mode == "clair":
        return icon("rouge", clear=True)
    if circle:  # Android themed icon: pale tone background, dark glyph
        _uid[0] += 1
        return (f'<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><circle cx="256" cy="256" r="256" fill="#E7E1F4"/>'
                f'<path d="{house_d(7, .86)}" fill="#4B4270"/></svg>')
    return icon("teinte")


WALL = {"rouge": "linear-gradient(165deg,#F6D7C1 0%,#E8A07F 50%,#8A6170 100%)",
        "sombre": "linear-gradient(165deg,#2B2530 0%,#151217 100%)",
        "clair": "linear-gradient(165deg,#F3C6A6 0%,#D97F6A 45%,#5E7FA6 100%)",
        "teinte": "linear-gradient(165deg,#1E2430 0%,#0D0F14 100%)"}


def phone(mode, android=False):
    cells = []
    for i in range(11):
        if i == 5:
            cells.append(f'<div class="app">{posto_for(mode, android)}<span>Posto</span></div>')
        c, k = NEIGHBOURS[i]
        cells.append(f'<div class="app">{neighbour(c, k, mode, android)}<span>{NAMES[i]}</span></div>')
    dock = "".join(f'<div class="app">{neighbour(*NEIGHBOURS[i], mode, android)}</div>' for i in (7, 2, 9, 4))
    dark_label = mode in ("sombre", "teinte")
    return (f'<div class="phone{" android" if android else ""}{" darkui" if dark_label else ""}" style="background:{WALL[mode]}">'
            f'<div class="status"><span>21:30</span><span class="isl"></span><span>5G</span></div>'
            f'<div class="apps">{"".join(cells)}</div><div class="dock">{dock}</div></div>')


# ---------- page fragment ----------

VARIATIONS = [
    (icon("rouge", 7), "7°, dégradé", "Ma recommandation. Le fond passe d'un rouge un peu plus clair en haut à un rouge plus profond en bas.", True),
    (icon("aplat", 7), "7°, aplat", "Le rouge pur, sans dégradé. Plus brut, le système ajoute quand même le verre.", False),
    (icon("rouge", 7, contact=True), "7°, ombre de contact", "Une ombre floue et légère sous les pieds, à la place de l'ombre géométrique.", False),
    (icon("chaud", 7), "7°, dégradé coucher de soleil", "Le haut tire vers l'orangé, le bas vers le cerise : le soleil de fin de journée, sans le dessiner.", False),
    (icon("rouge", 0), "Droite, dégradé", "Sans inclinaison, pour comparer : plus calme, moins de personnalité.", False),
    (icon("rouge", 10), "10°, dégradé", "Plus penchée, pour voir la limite : ça commence à tomber.", False),
]

MODES = [("rouge", "Normal", "Le rouge, la maison blanche."),
         ("sombre", "Sombre", "Fond encre, la maison devient rouge."),
         ("clair", "Transparent", "Le système floute le fond d'écran à travers le verre."),
         ("teinte", "Teinté", "Une seule couleur, choisie par l'utilisateur.")]


def layer_files():
    full = lambda i: f'<rect width="1024" height="1024" fill="url(#{i})"/>'
    grad = lambda a, b, i: f'<defs><linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs>'
    wrap = lambda body: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{body}</svg>'
    glyph = lambda fill, scale=1.0: f'<path transform="scale(2)" d="{house_d(7, scale)}" fill="{fill}"/>'
    return [
        ("ios-1-fond.svg", "iOS · fond", "Carré plein en dégradé, sans coins arrondis : iOS découpe lui-même.",
         wrap(grad("#FF5753", "#F2343A", "posto-fond") + full("posto-fond"))),
        ("ios-2-maison.svg", "iOS · maison", "La maison seule, penchée à 7°, fond transparent. Le système ajoute le relief et le reflet.",
         wrap(glyph("#FFFFFF"))),
        ("ios-sombre-1-fond.svg", "iOS sombre · fond", "Le fond encre pour le mode sombre.",
         wrap(grad("#34241F", "#17100E", "posto-fond-sombre") + full("posto-fond-sombre"))),
        ("ios-sombre-2-maison.svg", "iOS sombre · maison", "La maison rouge pour le mode sombre.",
         wrap(glyph(RED))),
        ("mono.svg", "Monochrome", "La maison en noir seule : modes teinté et transparent sur iOS, icône à thème sur Android.",
         wrap(glyph("#000000"))),
        ("android-premier-plan.svg", "Android · premier plan", "La maison réduite pour rester dans la zone sûre quand Android découpe en rond.",
         wrap(glyph("#FFFFFF", .86))),
    ]


def page():
    var_html = "".join(
        f'<figure class="v{" reco" if reco else ""}">{svg}<figcaption>{name}{"<em>Recommandée</em>" if reco else ""}<span>{desc}</span></figcaption></figure>'
        for svg, name, desc, reco in VARIATIONS)
    modes_html = "".join(
        f'<figure><div class="wall" style="background:{WALL[m]}">{posto_for(m)}</div><figcaption>{n}<span>{d}</span></figcaption></figure>'
        for m, n, d in MODES)
    phones_ios = "".join(f'<figure>{phone(m)}<figcaption>{n}</figcaption></figure>' for m, n, _ in MODES)
    phones_android = (f'<figure>{phone("rouge", True)}<figcaption>Android, normal</figcaption></figure>'
                      f'<figure>{phone("teinte", True)}<figcaption>Android, icône à thème</figcaption></figure>')
    layers = layer_files()
    files_html = "".join(
        f'<div class="file"><div class="thumb">{svg}</div><div><b>{label}</b><span>{desc}</span><code>{fname}</code></div>'
        f'<button class="copy small" type="button" data-copy="v10f{i}">Copier le SVG</button><pre hidden id="v10f{i}">{html.escape(svg)}</pre></div>'
        for i, (fname, label, desc, svg) in enumerate(layers))
    big = icon("rouge", 7, size=None, animate=True)

    css = """
<style>
#archive { grid-template-columns: minmax(0, 1fr); }
.v10 { display: grid; gap: 48px; grid-template-columns: minmax(0, 1fr); }
.v10 > section { min-width: 0; }
.v10 h2 { font: 700 22px/1.2 var(--display); margin: 0 0 4px; }
.v10 .sub { margin: 0 0 18px; color: var(--muted); max-width: 64ch; }
.v10 .panel { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; padding: 24px; }
.v10 .vars { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 28px 20px; }
.v10 figure { margin: 0; display: grid; gap: 10px; justify-items: center; text-align: center; align-content: start; }
.v10 .vars svg { width: 132px; height: 132px; }
.v10 figcaption { font-weight: 600; font-size: 14px; }
.v10 figcaption span { display: block; font-weight: 400; font-size: 12.5px; color: var(--muted); max-width: 30ch; margin: 3px auto 0; }
.v10 figcaption em { font-style: normal; font-size: 11px; font-weight: 600; color: #1E7A46; border: 1px solid #9BD3B0; border-radius: 999px; padding: 2px 8px; margin-left: 6px; }
.v10 .modes { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 20px; }
.v10 .wall { width: 100%; aspect-ratio: 1; border-radius: 18px; display: grid; place-items: center; }
.v10 .wall svg { width: 46%; height: auto; }
.v10 .phones { display: flex; gap: 20px; overflow-x: auto; padding-bottom: 8px; scroll-snap-type: x mandatory; }
.v10 .phones figure { scroll-snap-align: start; flex: none; }
.v10 .phone { width: 248px; aspect-ratio: 9 / 19.5; border-radius: 38px; padding: 14px 14px 12px; border: 6px solid #111; display: flex; flex-direction: column; color: #fff; box-sizing: border-box; }
.v10 .phone .status { display: flex; justify-content: space-between; align-items: center; font: 600 11px/1 var(--body); padding: 2px 10px 16px; }
.v10 .phone .isl { width: 62px; height: 18px; background: #111; border-radius: 999px; }
.v10 .apps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px 8px; }
.v10 .app { display: grid; justify-items: center; gap: 4px; }
.v10 .app svg { width: 46px; height: 46px; display: block; }
.v10 .app span { font-size: 9.5px; line-height: 1; text-shadow: 0 1px 2px rgba(0,0,0,.35); white-space: nowrap; }
.v10 .dock { margin-top: auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 10px 8px; border-radius: 26px; background: rgba(255,255,255,.22); }
.v10 .phone.darkui .dock { background: rgba(255,255,255,.08); }
.v10 .dock .app svg { width: 40px; height: 40px; }
.v10 .phone.android { border-radius: 30px; }
.v10 .phone.android .dock { border-radius: 999px; }
.v10 .anim { display: grid; grid-template-columns: minmax(0, 220px) 1fr; gap: 28px; align-items: center; }
.v10 .anim svg { width: 100%; height: auto; }
.v10 .walk { animation: posto-walk 3.2s cubic-bezier(.34,1.56,.64,1) infinite; transform-box: view-box; }
@keyframes posto-walk { 0%, 18% { transform: rotate(0deg); } 34%, 82% { transform: rotate(-7deg); } 100% { transform: rotate(0deg); } }
@media (prefers-reduced-motion: reduce) { .v10 .walk { animation: none; transform: rotate(-7deg); } }
.v10 .files { display: grid; gap: 12px; }
.v10 .file { display: grid; grid-template-columns: 64px 1fr auto; gap: 14px; align-items: center; padding: 12px; border: 1px solid var(--line); border-radius: 14px; }
.v10 .file .thumb { width: 64px; height: 64px; border-radius: 12px; overflow: hidden;
  background: repeating-conic-gradient(#E8E4E0 0 25%, #F7F5F3 0 50%) 0 0 / 12px 12px; }
.v10 .file .thumb svg { width: 100%; height: 100%; display: block; }
.v10 .file b { display: block; font-size: 14px; }
.v10 .file span { display: block; font-size: 12.5px; color: var(--muted); }
.v10 .file code { font: 11.5px ui-monospace, Menlo, monospace; color: var(--muted); }
.v10 ul { margin: 0; padding-left: 18px; color: var(--muted); display: grid; gap: 6px; max-width: 70ch; }
.v10 ul b { color: var(--fg); font-weight: 600; }
@media (max-width: 560px) { .v10 .anim { grid-template-columns: 1fr; } .v10 .file { grid-template-columns: 48px 1fr; } .v10 .file .thumb { width: 48px; height: 48px; } .v10 .file button { grid-column: 1 / -1; } }
</style>"""
    return css + f"""
<header class="top"><h1>Version 10, l'icône pour 2026-2027</h1>
<p>La maison validée, penchée, sans ombre dessinée. Elle est construite en couches : un fond et la maison. C'est le système (Liquid Glass sur iPhone, Material 3 Expressive sur Android) qui ajoute le relief, le reflet et l'ombre. Le rendu verre de cette page est une simulation de ce qu'il fera.</p></header>
<div class="v10">
<section><h2>Les variations</h2><p class="sub">Même maison, même rouge. Seuls l'angle et la lumière du fond changent.</p>
<div class="panel"><div class="vars">{var_html}</div></div></section>

<section><h2>Les 4 modes à fournir</h2><p class="sub">Depuis iOS 26, chaque icône existe en normal, sombre, transparent et teinté. Sans ombre dessinée, la maison reste propre dans les quatre.</p>
<div class="modes">{modes_html}</div></section>

<section><h2>Sur un écran d'accueil iPhone</h2><p class="sub">Au milieu d'icônes neutres, à la taille réelle d'un téléphone. Fais défiler pour voir les 4 modes.</p>
<div class="phones">{phones_ios}</div></section>

<section><h2>Sur Android</h2><p class="sub">Android découpe l'icône en rond, donc la maison est un peu réduite pour rester dans la zone sûre. Avec les thèmes, elle prend les couleurs du téléphone.</p>
<div class="phones">{phones_android}</div></section>

<section><h2>Le mouvement plutôt que l'effet</h2>
<div class="panel anim">{big}<ul>
<li><b>Le logo reste calme, l'app le fait bouger.</b> Au lancement, pendant un chargement ou au « tirer pour rafraîchir », la maison se penche comme si elle sortait.</li>
<li><b>Le soleil et l'ombre deviennent des animations</b> : une ombre qui s'allonge le soir dans l'écran « Ce soir », pas un dessin figé dans l'icône.</li>
<li><b>Une seule courbe de mouvement</b> avec un léger rebond, réutilisée partout : c'est elle qui donne la personnalité.</li>
</ul></div></section>

<section><h2>Fichiers des couches</h2><p class="sub">À glisser dans Icon Composer (iOS) et dans Android Studio. Canevas 1024 × 1024, sans coins arrondis ni ombre : le système s'en charge. Aussi dans brand/logos-v10/layers.</p>
<div class="panel files">{files_html}</div></section>
</div>"""


if __name__ == "__main__":
    out = HERE / "layers"
    out.mkdir(exist_ok=True)
    for fname, _, _, svg in layer_files():
        (out / fname).write_text(svg)
    (HERE / "page.html").write_text(page())
    print("ok")
