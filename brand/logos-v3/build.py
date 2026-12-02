"""Posto logo directions v3: writes the SVG files and the preview page.

Each direction has three files: the mark for light backgrounds, the mark for
dark backgrounds, and the app icon. Run: python3 build.py
"""

import json
from pathlib import Path

HERE = Path(__file__).parent

RED = "#E8432E"     # rouge brique Posto
CREAM = "#FFF4E8"   # crème chaud
INK = "#2A1B17"     # encre brun-noir
AMBER = "#FFB23E"   # lumière ambrée

VB = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"'


def doc(body, bg=None):
    tile = f'<rect width="512" height="512" rx="116" fill="{bg}"/>' if bg else ""
    return f"<svg {VB}>{tile}{body}</svg>"


# 1 · P-soleil: a P whose bowl is a sun rising beside the stem.
def p_soleil(fg):
    return (f'<rect x="144" y="104" width="84" height="304" rx="42" fill="{fg}"/>'
            f'<path d="M258 104a110 110 0 0 1 0 220z" fill="{fg}"/>')


# 2 · Lien: the two o's of "posto" as two interlocked rounded squares.
#     Ring A passes over ring B at the top, under it at the bottom.
def lien(a, b, uid):
    ring_a = '<rect x="116" y="144" width="168" height="168" rx="52"/>'
    ring_b = '<rect x="228" y="200" width="168" height="168" rx="52"/>'
    # Offset diagonally, the rings cross at right angles at (284, 200) and (228, 312). Each mask cuts
    # a gap only around one crossing, so the over/under reads cleanly.
    area = 'maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"'
    return (
        "<defs>"
        f'<clipPath id="{uid}t"><rect x="230" y="168" width="110" height="64"/></clipPath>'
        f'<clipPath id="{uid}b"><rect x="172" y="280" width="110" height="64"/></clipPath>'
        f'<mask id="{uid}mb" {area}><rect width="512" height="512" fill="#fff"/>'
        f'<g clip-path="url(#{uid}t)" fill="none" stroke="#000" stroke-width="76">{ring_a}</g></mask>'
        f'<mask id="{uid}ma" {area}><rect width="512" height="512" fill="#fff"/>'
        f'<g clip-path="url(#{uid}b)" fill="none" stroke="#000" stroke-width="76">{ring_b}</g></mask>'
        "</defs>"
        f'<g fill="none" stroke-width="52">'
        f'<g stroke="{b}" mask="url(#{uid}mb)">{ring_b}</g>'
        f'<g stroke="{a}" mask="url(#{uid}ma)">{ring_a}</g>'
        "</g>"
    )


# 3 · Fenêtre allumée: an arched Flemish window lit from inside.
#     Lit means open: the place is alive tonight.
def fenetre(frame, glow, scale=1.0):
    g = (f'<path d="M152 408V208a104 104 0 0 1 208 0v200a20 20 0 0 1-20 20H172a20 20 0 0 1-20-20z" fill="{frame}"/>'
         f'<path d="M182 390V208a74 74 0 0 1 148 0v182a8 8 0 0 1-8 8H190a8 8 0 0 1-8-8z" fill="{glow}"/>'
         f'<rect x="245" y="128" width="22" height="276" fill="{frame}"/>'
         f'<rect x="176" y="259" width="160" height="22" fill="{frame}"/>')
    t = f"translate(256 256) scale({scale}) translate(-256 -268)"
    return f'<g transform="{t}">{g}</g>'


DIRECTIONS = [
    {
        "id": "p-soleil",
        "name": "P-soleil",
        "kind": "Monogramme",
        "idea": "Le P de Posto, dont la boucle est un soleil qui se lève à côté de la hampe. "
                "Deux formes pleines, rien d'autre : solide comme une lettre, chaleureux comme "
                "une fin de journée en terrasse. La hampe dit « fiable », le demi-disque dit « on sort ».",
        "font": "Plus Jakarta Sans",
        "weight": 800,
        "palette": [("Rouge brique", RED), ("Crème", CREAM), ("Encre", INK)],
        "light": doc(p_soleil(RED)),
        "dark": doc(p_soleil(RED)),
        "icon": doc(f'<g transform="translate(256 256) scale(.74) translate(-256 -256)">{p_soleil(CREAM)}</g>', RED),
    },
    {
        "id": "lien",
        "name": "Lien",
        "kind": "Symbole abstrait",
        "idea": "Les deux o de posto, entrelacés comme deux maillons. Un o pour toi, un pour "
                "la personne que tu retrouves, ou pour la ville quand tu sors seul. Le maillon dit "
                "« sécurisé », les carrés arrondis rappellent une icône d'app et restent nets en petit.",
        "font": "Outfit",
        "weight": 600,
        "palette": [("Rouge brique", RED), ("Encre", INK), ("Crème", CREAM)],
        "light": doc(lien(RED, INK, "l")),
        "dark": doc(lien(RED, CREAM, "d")),
        "icon": doc(f'<g transform="translate(256 256) scale(.8) translate(-256 -256)">{lien(CREAM, INK, "i")}</g>', RED),
    },
    {
        "id": "fenetre",
        "name": "Fenêtre allumée",
        "kind": "Icône + logotype",
        "idea": "Une fenêtre en arc des façades du Vieux-Lille, allumée de l'intérieur. "
                "Une fenêtre éclairée le soir, c'est un lieu ouvert et vivant : la promesse de Posto "
                "(une info vraie, à jour). Le croisillon tient la forme en 16 px.",
        "font": "Fraunces",
        "weight": 600,
        "palette": [("Rouge brique", RED), ("Ambre", AMBER), ("Encre", INK)],
        "light": doc(fenetre(RED, AMBER)),
        "dark": doc(fenetre(RED, AMBER)),
        "icon": doc(fenetre(RED, AMBER, .8), INK),
    },
]


LOGOS = HERE.parent / "logos"

# Earlier rounds, shown under their own tab. Status is the feedback each got.
ARCHIVES = [
    {
        "id": "v10",
        "label": "v10",
        "title": "Version 10, l'icône pour 2026-2027",
        "html": HERE.parent / "logos-v10" / "page.html",
    },
    {
        "id": "v9",
        "label": "v9",
        "title": "Version 9, le twist",
        "intro": "Le logo v8 est validé. Ici, seulement le twist à ajouter, d'après tes retours : "
                 "l'ombre, la penchée, un soleil retravaillé, la courbe de la Terre et une route. "
                 "Toujours ton rouge, le blanc et le noir encre.",
        "simple": True,
        "items": [
            ("01-ombre-longue", "Ombre longue", "La 09 : l'ombre de fin de journée, l'heure où l'on sort.", ""),
            ("02-penchee", "Penchée", "La 07 : inclinée de 9°, vivante, un esprit sticker.", ""),
            ("03-penchee-ombre", "Penchée + ombre", "Les deux que tu aimes ensemble : la maison bouge et le soleil tombe.", ""),
            ("04-ombre-courte", "Ombre courte", "Une ombre plus discrète : le relief sans le côté effet.", ""),
            ("05-soleil-ton-sur-ton", "Soleil ton sur ton", "Un grand soleil rouge foncé derrière le toit : chaud, sans couleur en plus.", ""),
            ("06-soleil-ombre", "Le soleil fait l'ombre", "Un petit soleil blanc en haut à gauche, et c'est lui qui projette l'ombre : tout se tient.", ""),
            ("07-sur-la-terre", "Sur la Terre", "La maison posée sur la courbe de la Terre : un lieu dehors, dans le monde.", ""),
            ("08-penchee-sur-la-terre", "Penchée sur la Terre", "Toute la scène tourne : la maison reste posée sur sa petite planète.", ""),
            ("09-chemin", "Le chemin", "Une route douce part de la porte vers toi : on sort, on y va.", ""),
            ("10-chemin-zigzag", "Chemin en lacets", "La même route en zigzag léger : la balade, le dehors.", ""),
        ],
        "dir": HERE.parent / "logos-v9" / "svg",
    },
    {
        "id": "v8",
        "label": "v8",
        "title": "Version 8, la maison devient un logo",
        "intro": "Base : la v7/03 (jambes épaisses, toit pentu, joints ronds). Neuf twists légers "
                 "pour la rendre unique, chacun montré en icône et en logo complet avec le nom.",
        "simple": True,
        "items": [
            ("01-base", "Base", "La v7/03 telle quelle, avec le nom posto à côté.", ""),
            ("02-en-marche", "En marche", "Un pied levé : la maison sort. C'est le verbe de Posto, « on sort ».", ""),
            ("03-lumiere", "Lumière au seuil", "Un point ambré dans l'entrée : quelqu'un est là, c'est ouvert ce soir.", ""),
            ("04-etincelle", "Étincelle", "Un point qui s'échappe du toit : il se passe quelque chose ici.", ""),
            ("05-soleil", "Soleil derrière", "Un soleil ambré qui dépasse du toit : la terrasse, l'été lillois.", ""),
            ("06-seuil", "Sur le trottoir", "La maison posée sur une ligne : la rue, le dehors, juste devant chez toi.", ""),
            ("07-penchee", "Penchée", "Inclinée de 9° : un sticker, une app qui bouge, pas une agence immo.", ""),
            ("08-toit-debordant", "Toit débordant", "Le toit dépasse des murs comme un auvent : on s'abrite, on reste.", ""),
            ("09-ombre-longue", "Ombre longue", "L'ombre de fin de journée : l'heure où l'on sort.", ""),
            ("10-maison-o", "La maison est le o", "Dans le nom, le dernier o devient la maison : post… et tu es arrivé.", ""),
        ],
        "dir": HERE.parent / "logos-v8" / "svg",
    },
    {
        "id": "v7",
        "label": "v7",
        "title": "Version 7, 05 + 07 et joints arrondis",
        "intro": "Les jambes épaisses de la 05 avec le toit pentu de la 07. Puis la même maison "
                 "avec la jointure entre les piliers et le toit arrondie au lieu d'être coupée.",
        "simple": True,
        "items": [
            ("01-combo", "Combo 05 + 07", "Jambes épaisses, toit pentu, coins coupés comme avant.", ""),
            ("02-combo-joints-doux", "Combo, joints doux", "Jointure arrondie, petit rayon.", ""),
            ("03-combo-joints-ronds", "Combo, joints ronds", "Jointure arrondie, rayon moyen.", ""),
            ("04-combo-joints-tres-ronds", "Combo, joints très ronds", "Jointure arrondie, l'ouverture devient presque une arche.", ""),
            ("05-jambes-epaisses-joints-ronds", "05 seule, joints ronds", "Pour comparer : toit d'origine, jambes épaisses.", ""),
            ("06-toit-pentu-joints-ronds", "07 seule, joints ronds", "Pour comparer : jambes d'origine, toit pentu.", ""),
        ],
        "dir": HERE.parent / "logos-v7" / "svg",
    },
    {
        "id": "v6",
        "label": "v6",
        "title": "Version 6, mêmes traits, autres proportions",
        "intro": "Exactement ta maison : sommet arrondi, deux pieds terminés en demi-cercle, ouverture "
                 "aux coins coupés, ton rouge #FF4041. Seules les proportions changent.",
        "simple": True,
        "items": [
            ("01-reference", "Référence", "Tes proportions, symétriques.", ""),
            ("02-plus-haute", "Plus haute", "Toute la maison s'étire vers le haut.", ""),
            ("03-plus-large", "Plus large", "Plus d'envergure, mêmes jambes.", ""),
            ("04-plus-etroite", "Plus étroite", "Plus resserrée, plus verticale.", ""),
            ("05-jambes-epaisses", "Jambes épaisses", "Pieds plus gros, ouverture plus étroite.", ""),
            ("06-jambes-fines", "Jambes fines", "Pieds plus fins, ouverture plus large.", ""),
            ("07-toit-pentu", "Toit pentu", "Le sommet monte, le toit est plus pointu.", ""),
            ("08-toit-doux", "Toit doux", "Le sommet descend, le toit est plus plat.", ""),
            ("09-ouverture-haute", "Ouverture haute", "L'ouverture monte sous le toit.", ""),
            ("10-ouverture-basse", "Ouverture basse", "L'ouverture descend, plus de toit.", ""),
        ],
        "dir": HERE.parent / "logos-v6" / "svg",
    },
    {
        "id": "v5",
        "label": "v5",
        "title": "Version 5, ta maison affinée",
        "intro": "Ta maison et ton rouge (#FF4041). La 01 est la référence ; chacune des autres "
                 "change une seule proportion, pour choisir au millimètre.",
        "simple": True,
        "items": [
            ("01-reference", "Référence", "Ta maison, symétrique, dans ton rouge #FF4041.", ""),
            ("02-toit-pointu", "Toit pointu", "Sommet plus haut : plus élancée, plus « maison ».", ""),
            ("03-toit-bas", "Toit bas", "Toit plus plat : plus posée, plus moderne.", ""),
            ("04-plus-grasse", "Plus grasse", "Jambes plus épaisses : plus solide, plus lisible en 16 px.", ""),
            ("05-plus-fine", "Plus fine", "Jambes plus fines : plus légère, plus élégante en grand.", ""),
            ("06-porte-haute", "Porte haute", "L'ouverture monte sous le toit : plus d'air, plus accueillante.", ""),
            ("07-porte-basse", "Porte basse", "L'ouverture descend : plus de toit, plus protectrice.", ""),
            ("08-toute-ronde", "Toute ronde", "Sommet et gouttières très arrondis : plus doux, plus amical.", ""),
            ("09-angles-nets", "Angles nets", "Presque pas d'arrondis : plus architecture, plus sérieux.", ""),
            ("10-trapue", "Trapue", "Plus large et plus basse : plus stable, plus bistrot.", ""),
        ],
        "extra": {
            "title": "Ta couleur et ses voisines",
            "intro": "La même maison (01) dans ton rouge et dans trois rouges proches. Le chiffre, c'est "
                     "le contraste avec le blanc (3 minimum pour une icône, 4,5 pour du texte).",
            "items": [
                ("c1-actuel", "#FF4041, ton rouge", "Contraste 3,5. Vif, un peu rosé : proche du rouge d'Airbnb.", ""),
                ("c2-tomate", "#F5452C, tomate", "Contraste 3,6. Plus chaud, moins rose : terrasse au soleil.", ""),
                ("c3-brique-vive", "#E5382A, brique vive", "Contraste 4,3. Le plus lisible, le plus solide.", ""),
                ("c4-corail", "#FF5A36, corail", "Contraste 3,1. Le plus pop, mais limite en petit.", ""),
                ("c5-creme", "Tomate sur crème", "La version inversée, pour les fonds clairs et l'impression.", ""),
            ],
        },
        "dir": HERE.parent / "logos-v5" / "svg",
    },
    {
        "id": "v4",
        "label": "v4",
        "title": "Version 4, ta maison",
        "intro": "Onze variations de ton logo d'origine. La 01 le reproduit proprement et symétrique ; "
                 "chacune des autres change une seule chose.",
        "simple": True,
        "items": [
            ("01-reproduction", "Reproduction exacte", "Ton dessin, redessiné symétrique et propre.", ""),
            ("02-porte-arche", "Porte en arche", "L'ouverture devient une arche : plus douce, c'est le o de Posto.", ""),
            ("03-hublot", "Avec hublot", "Un hublot rond sous le toit, le o de Posto.", ""),
            ("04-porte-allumee", "Porte allumée", "L'intérieur est éclairé : c'est ouvert ce soir.", ""),
            ("05-soleil-seuil", "Soleil sur le seuil", "Un soleil qui se lève dans l'ouverture : on sort.", ""),
            ("06-galet", "Galet", "Plus trapue, ouverture plus étroite : plus douce et plus solide.", ""),
            ("07-pignon-gradins", "Pignon à gradins", "Le toit devient un pignon à gradins du Vieux-Lille.", ""),
            ("08-pignon-cloche", "Pignon en cloche", "L'autre pignon lillois, aux épaules arrondies.", ""),
            ("09-contour", "Contour", "La même maison en trait, pour l'interface de l'app.", ""),
            ("10-quartier", "Quartier", "Deux maisons côte à côte : ta rue, ton quartier.", ""),
            ("11-trois-piliers", "Trois piliers", "La 01 avec une jambe de plus : deux ouvertures, trois piliers.", ""),
        ],
        "dir": HERE.parent / "logos-v4" / "svg",
    },
    {
        "id": "v2",
        "label": "v2",
        "title": "Version 2, cinq pistes",
        "intro": "Le tour suivant : une seule forme continue par logo, le même arrondi partout. "
                 "Encore des repères et un ticket, que le brief v3 a ensuite exclus.",
        "items": [
            ("01-p-repere", "P-repère", "Le P devient un repère : jambe droite qui s'affine en pointe.", ""),
            ("02-p-repere-pose", "P-repère posé", "Le même P posé sur la carte, avec son ombre au sol.", ""),
            ("03-ticket-sortie", "Ticket de sortie", "Un ticket de sortie poinçonné d'un repère.", ""),
            ("04-pignon-lillois", "Pignon lillois", "Ta maison devenue un pignon à gradins du Vieux-Lille.", ""),
            ("05-epingle-soleil", "Épingle soleil", "Un repère avec un soleil : la terrasse au soleil.", ""),
        ],
        "dir": LOGOS,
    },
    {
        "id": "v1",
        "label": "v1",
        "title": "Version 1, dix pistes",
        "intro": "Le premier tour, tiré de ta maison rouge d'origine. Les pastilles reprennent tes retours.",
        "items": [
            ("01-p-epingle", "P-épingle", "Le P-épingle de l'app, passé en rouge.", "Retenu, à améliorer"),
            ("02-p-porte", "P-porte", "Un P avec une porte en arche dans la boucle.", "Écarté"),
            ("03-epingle-porte", "Épingle-porte", "Un repère avec une porte au centre.", "À retravailler"),
            ("04-maison-epingle", "Maison → épingle", "La maison retournée en pointe de repère.", "Écarté"),
            ("05-bulle-spot", "Bulle-spot", "Une bulle avec le o de Posto.", "À retravailler"),
            ("06-arcades", "Arcades", "Deux arches façon Vieille Bourse.", "Écarté"),
            ("07-porte-ouverte", "Porte ouverte", "Une porte entrouverte.", "Écarté"),
            ("08-o-spot", "O-spot", "Le o de Posto qui devient un repère.", "Écarté"),
            ("09-toit-soleil", "Toit + soleil", "Un toit en chevron au-dessus d'un soleil.", "Piste à creuser"),
            ("10-fleche-chemin", "Flèche-chemin", "La silhouette en flèche de navigation.", "Idée retenue, trop simple"),
        ],
        "dir": LOGOS / "v1",
    },
]


def archives():
    out = []
    for a in ARCHIVES:
        if "html" in a:
            out.append({"id": a["id"], "label": a["label"], "title": a["title"], "html": a["html"].read_text()})
            continue
        items = [{"file": f"{f}.svg", "name": n, "desc": d, "status": s,
                  "svg": (a["dir"] / f"{f}.svg").read_text().strip()} for f, n, d, s in a["items"]]
        for it in items:
            logo = a["dir"] / it["file"].replace(".svg", "-logo.svg")
            if logo.exists():
                it["lockup"] = logo.read_text().strip()
        entry = {k: a[k] for k in ("id", "label", "title", "intro")} | {"items": items, "simple": a.get("simple", False)}
        if "extra" in a:
            x = a["extra"]
            entry["extra"] = {"title": x["title"], "intro": x["intro"], "items": [
                {"file": f"{f}.svg", "name": n, "desc": d, "svg": (a["dir"] / f"{f}.svg").read_text().strip()}
                for f, n, d, _ in x["items"]]}
        out.append(entry)
    return out


def main():
    out = HERE / "svg"
    out.mkdir(exist_ok=True)
    for d in DIRECTIONS:
        for variant, label in (("light", "clair"), ("dark", "sombre"), ("icon", "icone")):
            (out / f"posto-{d['id']}-{label}.svg").write_text(d[variant])
    template = (HERE / "template.html").read_text()
    page = template.replace("/*DIRECTIONS*/[]", json.dumps(DIRECTIONS, ensure_ascii=False))
    page = page.replace("/*ARCHIVES*/[]", json.dumps(archives(), ensure_ascii=False))
    (HERE / "index.html").write_text(page)
    print("ok", len(DIRECTIONS), "directions")


if __name__ == "__main__":
    main()
