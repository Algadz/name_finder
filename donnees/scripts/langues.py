"""Ce qui change d'une langue à l'autre : fréquence, sexe, orthographe affichée et prénoms montrés.

Écrit donnees/langues/<langue>.json, que le jeu applique à base.json (voir jeu/base-langue.js), et faits/frequences_langues.csv.
Le français n'a pas de fichier : base.json est écrit pour lui.
"""
import json
from commun import *

NAISSANCES_FR = 640_000   # naissances par an en France : on y ramène la fréquence des autres pays, pour garder les seuils du jeu
VISIBLE = 20              # naissances par an, ramenées à la France, à partir desquelles un prénom difficile est montré quand même
EPELER = 6                # facilité à épeler à partir de laquelle un prénom masqué en France est montré
MIN_SEXE = 30             # personnes nécessaires pour lire le sexe d'un prénom dans les pays de la langue
AGE_ES = 25               # l'Espagne donne l'âge moyen, pas l'année : au-delà de cet âge, le prénom est de moins en moins donné
NIVEAUX = [(1500, "très courant"), (300, "courant"), (50, "peu courant"), (0, "rare")]  # mêmes seuils que NIVEAUX dans jeu/moteur.js
ESTIMES = {3: 2200, 2: 650}  # naissances supposées pour un niveau estimé

# langue: (pays qui donne le niveau de fréquence, autres pays où l'on regarde si un prénom est donné, façon de citer le premier)
LANGUES = {
    "en": ("US", ("GB-EAW",), "aux États-Unis"),
    "es": ("ES", ("CL", "AR"), "en Espagne"),
    "de": ("DE-MUC", ("AT",), "à Munich"),
    "pt": ("BR", (), "au Brésil"),
    "it": ("CH-it", (), "en Suisse italienne"),
}
FIN = {"US": 2017, "GB-EAW": 2025, "CL": 2021, "AR": 2024, "AT": 2025, "DE-MUC": 2025, "BR": 2022, "CH-it": 2025}
FENETRE = {"CH-it": 10}   # années lues ; 3 000 naissances par an en Suisse italienne, il en faut plus
MIN_NES = {"CH-it": 5, "DE-MUC": 3}  # naissances en dessous desquelles une si petite région ne dit rien
# Prénoms masculins en Italie que la Suisse italienne, plus mêlée, donne aussi à des filles.
SEXE_RELU = {"it": dict.fromkeys(("Andréa", "Gabrielle", "Michèle", "Simone", "Nikola", "Daniele", "Emanuele", "Manuele", "Pasquale", "Leone", "Élia", "Enéa", "Carmine"), "m")}
FAITES_MAIN = {"it": "Italien", "pt": "Portugais"}

def lignes(fichier):
    return [l for l in (SRC / fichier).read_text().splitlines() if l.strip() and not l.startswith("#")]

def lire_facile():
    """Facilité à épeler des prénoms masqués en français : {prénom: {langue: note}}"""
    mots = " ".join(lignes("facile_ailleurs.txt")).split()
    return {n: dict(zip(LANGUES, map(int, v))) for n, v in zip(mots[::2], mots[1::2])}

def lire_affichage():
    """Orthographe de chaque langue : {langue: {prénom de la base: prénom affiché}}"""
    r = {}
    for l in lignes("affichage.txt"):
        langue, reste = l.split(":", 1)
        r[langue] = dict(map(str.strip, paire.split("=")) for paire in reste.split(","))
    return r

def lire_estimees(par_cle):
    """Niveaux estimés : {langue: {prénom de la base: niveau}}"""
    r = defaultdict(dict)
    for l in lignes("frequences_estimees.txt"):
        tete, reste = l.split(":", 1)
        langue, niveau = tete.split()
        for n in reste.split(","):
            if cle(n) not in par_cle:
                raise SystemExit(f"frequences_estimees : prénom inconnu {n}")
            r[langue].setdefault(par_cle[cle(n)], int(niveau))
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

def lire_totaux():
    """Naissances de chaque pays, lues dans les fichiers entiers et pas seulement dans nos prénoms."""
    t = defaultdict(int)
    for series in (lire_monde(), lire_pays()):
        for parts in series.values():
            for (z, _), serie in parts.items():
                if z in FIN:
                    t[z] += nes(serie, z, FENETRE.get(z, 3))
    t["BR"] = sum(b[1] for b in lire_bresil().values())
    t["ES"] = 330_000  # naissances par an en Espagne
    return t

def equivalent(zone, zones, monde, pop, totaux):
    """Naissances par an de ce prénom si le pays était grand comme la France."""
    if zone == "ES":
        habitants, ages = (sum(pop.get((zone, s), [0, 0])[i] or 0 for s in "fm") for i in (0, 1))
        if not habitants or not ages:
            return 0
        age = ages / habitants
        return habitants / (2 * age) * min(1, (AGE_ES / age) ** 2) / totaux[zone] * NAISSANCES_FR
    series = {**monde, **zones}
    n = sum(nes(series.get((zone, s), {}), zone, FENETRE.get(zone, 3)) for s in "fm")
    return n / totaux[zone] * NAISSANCES_FR if n >= MIN_NES.get(zone, 1) else 0

def ecrire_langues(version, fiches, lots, usages, ailleurs_part, attributs, seuil_mixte):
    par_cle = {cle(g): f["n"] for f in fiches for g in [f["n"], *f["graphies"]]}
    facile, affichage, latin, estimees = lire_facile(), lire_affichage(), lire_latin(), lire_estimees(par_cle)
    noms, caches = {f["n"] for f in fiches}, {f["n"] for f in fiches if f.get("cache")}
    for quoi, l in (("facile_ailleurs", set(facile)), *((f"affichage {k}", set(v)) for k, v in affichage.items())):
        if l - noms:
            raise SystemExit(f"{quoi} : prénoms inconnus {sorted(l - noms)}")
    if manque := {n for n in caches if n not in facile and lots[n][0] != "latin"}:
        raise SystemExit(f"facile_ailleurs : à noter dans les autres langues {sorted(manque)}")
    totaux, table = lire_totaux(), []
    (RACINE / "langues").mkdir(exist_ok=True)
    for langue, (reference, autres, ici) in LANGUES.items():
        propres, montres = {}, []
        for f in fiches:
            nom = f["n"]
            zones, monde, pop = usages[nom]
            nb = equivalent(reference, zones, monde, pop, totaux)
            source = "estimation_ia" if reference == "CH-it" else "calcul"
            if langue in estimees:  # sans chiffres du pays, on ne dit « courant » que des prénoms relus un par un
                nb = ESTIMES[estimees[langue][nom]] if nom in estimees[langue] else min(nb, 299)
                if nom in latin[langue]:
                    nb = max(nb, 60)
            nb = round(nb)
            ailleurs = max([nb, *(equivalent(z, zones, monde, pop, totaux) for z in autres)])
            d, v = {}, {}
            if nb >= 3:
                d["nb"] = nb
            if nb > 10:
                v["fre"] = max(0, min(9, round((math.log10(nb) - 1) / (math.log10(3000) - 1) * 9)))
            # Un prénom courant dans le pays s'y écrit sans peine, même s'il faut l'épeler en France.
            j = dict(zip(attributs, f["v"]))
            note = facile[nom][langue] if nom in facile else j["epe"]
            note = max(note, 9 if ailleurs >= 640 else 8 if ailleurs >= 60 or nom in latin[langue] else 0)
            if note != j["epe"]:
                v["epe"] = note
            # Sexe dans les pays de la langue : Andrea est un garçon en Italie, une fille en Allemagne.
            filles, garcons = (sum(pop.get((z, s), [0])[0] if z == "ES" else nes({**monde, **zones}.get((z, s), {}), z, 40) for z in (reference, *autres)) for s in "fm")
            if relu := SEXE_RELU.get(langue, {}).get(nom):
                filles, garcons = (MIN_SEXE, 0) if relu == "f" else (0, MIN_SEXE)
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
            if nom in affichage[langue]:
                d["nom"] = affichage[langue][nom]
            # Pays où ce prénom, rare ici, est au moins 5 fois plus donné.
            if nb < 50:
                if (f["moyenne_2023_2025"] or 0) >= max(50, 5 * nb):
                    d["ailleurs"] = "en France"
                elif f.get("ailleurs") not in (None, ici) and ailleurs_part[nom] * NAISSANCES_FR >= 5 * max(nb, 3):
                    d["ailleurs"] = f["ailleurs"]
            if nom in caches and (note >= EPELER or ailleurs >= VISIBLE):
                montres.append(nom)
            if d:
                propres[nom] = d
            table.append([nom, langue, reference, nb, next(t for m, t in NIVEAUX if nb >= m), source])
        compact = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
        (RACINE / "langues" / f"{langue}.json").write_text(
            f'{{"version":{version},"langue":"{langue}",\n"montres":{compact(montres)},\n"propres":[\n' + ",\n".join(compact(x) for x in propres.items()) + "\n]}\n", encoding="utf-8")
        niveaux = defaultdict(int)
        for l in table:
            if l[1] == langue:
                niveaux[l[4]] += 1
        print(f"{langue} : {len(montres)} prénoms masqués en français y sont montrés, sexe différent pour {sum('g' in d for d in propres.values())}, {dict(niveaux)}")
    return table
