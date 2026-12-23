"""Ce qui change d'une langue à l'autre : naissances, sexe, orthographe affichée et prénoms propres à chaque langue.

Écrit donnees/langues/<langue>.json, que le jeu ajoute à base.json (voir jeu/base-langue.js). En français, rien ne s'ajoute.
"""
import json
from commun import *

NAISSANCES_FR = 640_000   # naissances par an en France : on y ramène la fréquence des autres pays, pour garder les seuils du jeu
VISIBLE = 20              # naissances par an, ramenées à la France, à partir desquelles un prénom difficile est montré quand même
EPELER = 6                # facilité à épeler à partir de laquelle un prénom masqué en France est montré
PLANCHER = 60             # prénoms italiens et portugais choisis à la main : l'Italie et le Portugal ne publient pas de chiffres réutilisables
MIN_SEXE = 30             # personnes nécessaires pour lire le sexe d'un prénom dans les pays de la langue
AGE_ES = 20               # l'Espagne donne l'âge moyen, pas l'année : naissances récentes estimées si cet âge est plus bas

LANGUES = {  # langue: zones, dont on garde la fréquence la plus haute
    "en": ("US", "GB-EAW"),
    "es": ("CL", "AR", "ES"),
    "de": ("AT", "DE-MUC"),
    "pt": ("BR",),
    "it": ("CH-it",),
}
FIN = {"US": 2017, "GB-EAW": 2025, "CL": 2021, "AR": 2024, "AT": 2025, "DE-MUC": 2025, "BR": 2022, "CH-it": 2025}
FENETRE = {"CH-it": 10}   # années lues ; 3 000 naissances par an en Suisse italienne, il en faut plus
MIN_NES = {"CH-it": 3}    # naissances en dessous desquelles une si petite région ne dit rien
FAITES_MAIN = {"it": "Italien", "pt": "Portugais"}

def lire_facile():
    """Facilité à épeler des prénoms absents du jeu en français : {prénom: {langue: note}}"""
    mots = [m for l in (SRC / "facile_ailleurs.txt").read_text().splitlines() if not l.startswith("#") for m in l.split()]
    return {n: dict(zip(LANGUES, map(int, v))) for n, v in zip(mots[::2], mots[1::2])}

def lire_affichage():
    """Orthographe de chaque langue : {langue: {prénom de la base: prénom affiché}}"""
    r = defaultdict(dict)
    for l in (SRC / "affichage.txt").read_text().splitlines():
        if l.startswith("#") or ":" not in l:
            continue
        langue, reste = l.split(":", 1)
        for paire in reste.split(","):
            a, b = paire.split("=")
            r[langue.strip()][a.strip()] = b.strip()
    return r

def lire_latin():
    """Prénoms de latin.txt par langue d'origine."""
    r, langue = defaultdict(set), None
    for l in (SRC / "latin.txt").read_text().splitlines():
        if l.startswith("#"):
            langue = next((c for c, titre in FAITES_MAIN.items() if l.startswith(f"# {titre}")), langue)
        elif l.strip():
            r[langue].add(l.split()[0])
    return r

def nes(serie, zone, duree):
    return sum(n for a, n in serie.items() if n != "<5" and a > FIN[zone] - duree)

def ecrire_langues(version, fiches, lots, usages, attributs, seuil_mixte):
    facile, affichage, latin = lire_facile(), lire_affichage(), lire_latin()
    noms = {f["n"] for f in fiches}
    for quoi, l in (("facile_ailleurs", set(facile)), *((f"affichage {k}", set(v)) for k, v in affichage.items())):
        if l - noms:
            raise SystemExit(f"{quoi} : prénoms inconnus {sorted(l - noms)}")
    epe, mix = attributs.index("epe"), attributs.index("mix")
    # Totaux lus dans les fichiers entiers, pas seulement dans nos prénoms.
    totaux = defaultdict(int)
    for lire, zones in ((lire_monde, FIN), (lire_pays, ("CH-it",))):
        for parts in lire().values():
            for (z, _), serie in parts.items():
                if z in zones:
                    totaux[z] += nes(serie, z, FENETRE.get(z, 3))
    totaux["BR"] = sum(b[1] for b in lire_bresil().values())
    totaux["ES"] = 330_000  # naissances par an en Espagne
    bilan = {}
    for langue, pays in LANGUES.items():
        propres, ajouts = {}, []
        for f in fiches:
            zones, monde, pop = usages[f["n"]]
            series = {**monde, **zones}
            part = 0
            for z in pays:
                if z == "ES":
                    habitants, ages = (sum(pop.get((z, s), [0, 0])[i] or 0 for s in "fm") for i in (0, 1))
                    if habitants and 0 < ages / habitants < AGE_ES:
                        part = max(part, habitants / (2 * ages / habitants) / totaux[z])
                    continue
                n = sum(nes(series.get((z, s), {}), z, FENETRE.get(z, 3)) for s in "fm")
                if n >= MIN_NES.get(z, 1):
                    part = max(part, n / totaux[z])
            nb = round(part * NAISSANCES_FR)
            d = {}
            if f["n"] in latin[langue]:
                nb = max(nb, PLANCHER)
            if nb >= 3:
                d["nb"] = nb
            # Un prénom courant dans le pays s'y écrit sans peine, même s'il faut l'épeler en France.
            note = f["v"][epe] if f["jeu"] or f["n"] not in facile else facile[f["n"]][langue]
            v = {}
            connu = 9 if nb >= 640 else 8 if nb >= PLANCHER else 0
            if max(note, connu) != f["v"][epe]:
                v["epe"] = max(note, connu)
            # Sexe dans les pays de la langue : Andrea est un garçon en Italie, une fille en Allemagne.
            filles, garcons = (sum(nes(series.get((z, s), {}), z, 40) for z in pays if z != "ES") + sum(pop.get((z, s), [0])[0] for z in pays if z == "ES") for s in "fm")
            saisi = lots[f["n"]][1]
            if filles + garcons >= MIN_SEXE:
                p = filles / (filles + garcons)
                g = "x" if min(p, 1 - p) >= seuil_mixte else "f" if p > .5 else "m"
                if g != f["g"]:
                    d["g"] = g
                    v["mix"] = max(0, min(9, round(9 * min(1, min(p, 1 - p) / .3))))
                if g == "x":
                    d["filles"] = round(p, 3)
            if v:
                d["v"] = v
            if f["n"] in affichage[langue]:
                d["nom"] = affichage[langue][f["n"]]
            if not f["jeu"]:
                if max(note, connu) < EPELER and nb < VISIBLE:
                    continue
                ajouts.append({k: x for k, x in f.items() if k != "jeu"})
            if d:
                propres[f["n"]] = d
        (RACINE / "langues").mkdir(exist_ok=True)
        lignes = lambda l: ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in l)
        (RACINE / "langues" / f"{langue}.json").write_text(
            f'{{"version":{version},"langue":"{langue}","prenoms":[\n{lignes(ajouts)}\n],"propres":[\n{lignes([[n, d] for n, d in propres.items()])}\n]}}\n', encoding="utf-8")
        bilan[langue] = (len(ajouts), [f["n"] for f in fiches if propres.get(f["n"], {}).get("g")])
    for l, (n, sexes) in bilan.items():
        print(f"{l} : {n} prénoms de plus qu'en français, sexe différent pour {len(sexes)} :", " ".join(sexes[:400]))
