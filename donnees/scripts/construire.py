"""Construit faits/, notes/ et base.json à partir de sources/. Usage : python3 scripts/construire.py"""
import json
from commun import *

VERSION = 2
VERSION_LOT = {"prototype": 1, "ajout": 1, "elargissement": 2}  # version où les notes d'un prénom sont entrées
SEUIL_MIXTE = 0.075      # part du sexe minoritaire, 2016-2025
MIN_RECENTES = 100       # naissances 2016-2025 en dessous desquelles le sexe se lit sur 1900-2025
MIN_NAISSANCES = 50      # total 1900-2025 pour entrer dans la base
DER = 2025

ATTR = {  # code: (nom, sens de 0, sens de 9, obtention, certitude de départ)
 "lon": ("Longueur", "très court", "très long", "calculé", 1),
 "dou": ("Douceur", "sons durs", "sons doux", "estimé", .7),
 "voy": ("Finale voyelle", "consonne entendue", "voyelle entendue (5 = nasale)", "estimé", .95),
 "epe": ("Facile à épeler", "toujours à épeler", "évident", "estimé", .7),
 "ang": ("Facile en anglais", "déformé", "naturel", "estimé", .7),
 "all": ("Facile en allemand", "déformé", "naturel", "estimé", .65),
 "ret": ("Rétro", "aucun parfum d'autrefois", "arrière-grands-parents", "estimé", .7),
 "mar": ("Marqué 1970-1999", "pas marqué", "très marqué", "calculé", 1),
 "hau": ("En hausse", "en chute", "en forte hausse", "calculé", 1),
 "fre": ("Fréquence", "rarissime", "parmi les plus donnés", "calculé", 1),
 "cla": ("Classique", "hors tradition", "valeur sûre", "estimé", .7),
 "mod": ("Moderne", "ancien", "contemporain", "estimé", .6),
 "boh": ("Bohème", "sage", "libre, artiste", "estimé", .5),
 "chi": ("Chic", "sans prétention", "très chic", "estimé", .55),
 "dec": ("Décontracté", "solennel", "très détendu", "estimé", .55),
 "rom": ("Romanesque", "neutre", "héros de roman", "estimé", .5),
 "nat": ("Nature", "aucun lien", "évoque la nature", "estimé", .7),
 "ant": ("Antique", "aucun lien", "Grèce ou Rome antique", "estimé", .7),
 "rel": ("Religieux", "non perçu", "très perçu", "estimé", .6),
 "esp": ("Espièglerie", "posé", "malicieux", "estimé", .45),
 "mix": ("Mixité", "un seul genre", "vraiment mixte", "calculé", 1),
 "F": ("Français", "pas du tout", "très français", "estimé", .7),
 "A": ("Anglo-saxon", "pas du tout", "très anglo-saxon", "estimé", .7),
 "N": ("Nordique", "pas du tout", "nordique ou germanique", "estimé", .7),
 "M": ("Méditerranéen", "pas du tout", "très méditerranéen", "estimé", .7),
 "C": ("Celtique", "pas du tout", "breton ou celtique", "estimé", .7),
 "S": ("Slave", "pas du tout", "très slave", "estimé", .7),
 "R": ("Arabe", "pas du tout", "arabe", "estimé", .7),
 "H": ("Hébraïque", "pas du tout", "hébraïque", "estimé", .7),
}
borne = lambda x: max(0, min(9, round(x)))

def calculer(nom, S, tot):
    an = lambda a, b, sx="fm": sum(S.get((s, a_), 0) for s in sx for a_ in range(a, b + 1))
    toutes = lambda a, b: sum(tot[s, x] for s in "fm" for x in range(a, b + 1))
    recent = an(DER - 2, DER) / 3
    total = an(1900, DER)
    f10, m10 = an(DER - 9, DER, "f"), an(DER - 9, DER, "m")
    if f10 + m10 < MIN_RECENTES:  # trop peu pour conclure : toute la période
        f10, m10 = an(1900, DER, "f"), an(1900, DER, "m")
    minor = min(f10, m10) / (f10 + m10) if f10 + m10 else 0
    # tendance : part des naissances 2023-2025 comparée à 2015-2017, amortie pour les petits effectifs
    k = 20
    t = math.log2(((recent + k) / (toutes(DER - 2, DER) / 3)) / ((an(DER - 10, DER - 8) / 3 + k) / (toutes(DER - 10, DER - 8) / 3)))
    part7099 = an(1970, 1999) / total
    pic = max(range(1900, DER + 1), key=lambda a: an(a, a))
    pic7099 = max(an(a, a) for a in range(1970, 2000))
    notes = {
        "lon": borne((len(nom) - 2) * 1.3),
        "fre": borne((math.log10(max(recent, 10)) - 1) / (math.log10(3000) - 1) * 9),
        "hau": borne(4.5 + 2.2 * t),
        "mar": borne(9 * min(1, part7099 / .7) * min(1, math.log10(pic7099 + 1) / 3.3)),
        "mix": borne(9 * min(1, minor / .3)),
    }
    f, m = an(DER - 9, DER, "f"), an(DER - 9, DER, "m")
    faits = dict(total_1900_2025=total, moyenne_2023_2025=round(recent), annee_pic=pic,
                 part_1970_1999=round(part7099, 3), part_filles_2016_2025=round(f / (f + m), 3) if f + m else "")
    sexe = "x" if minor >= SEUIL_MIXTE else ("f" if f10 > m10 else "m")
    return notes, faits, sexe

def ecrire(chemin, entete, lignes):
    p = RACINE / chemin
    p.parent.mkdir(exist_ok=True)
    with open(p, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(entete)
        w.writerows(lignes)

def main():
    stats, formes, tot = lire_insee()
    graph = lire_graphies()
    fiches, L_pren, L_graph, L_stat, L_notes = [], [], [], [], []
    for p in sorted(lire_prenoms(), key=lambda p: cle(p["prenom"])):
        nom = p["prenom"]
        S = defaultdict(int)
        vus = set()
        for g in [nom] + graph.get(nom, []):
            k = cle(g)
            if k in vus:
                continue
            vus.add(k)
            for sa, n in stats.get(k, {}).items():
                S[sa] += n
                L_stat.append([nom, k, sa[0], sa[1], n])
            L_graph.append([nom, g, "retenue" if g == nom else "meme_son", k, " ".join(sorted(formes.get(k, []))),
                            sum(stats.get(k, {}).values()), sum(n for (s, a), n in stats.get(k, {}).items() if a >= DER - 2)])
        if sum(S.values()) < MIN_NAISSANCES:
            raise SystemExit(f"{nom} : trop peu de naissances INSEE")
        calc, faits, sexe = calculer(nom, S, tot)
        j = dict(p["j"], voy={"v": 9, "n": 5, "c": 0}[p["finale"]])
        note = {a: calc[a] if a in calc else p["o"].get(a, 0) if a in ORIGINES else j[a] for a in ATTR}
        # une note estimée est moins sûre quand le prénom est rare ou d'usage récent en France
        malus = (.1 if faits["total_1900_2025"] < 5000 else 0)
        for a, v in note.items():
            c = ATTR[a][4]
            est = ATTR[a][3] == "estimé"
            L_notes.append([nom, a, v, round(c - malus, 2) if est else 1, "estimation_ia" if est else ("calcul_insee" if a != "lon" else "calcul_forme"), "FR", VERSION_LOT[p["lot"]]])
        L_pren.append([nom, cle(nom), sexe, *faits.values(), "", ""])
        fiches.append(dict(n=nom, g=sexe, v=[note[a] for a in ATTR], graphies=graph.get(nom, []), **{k: faits[k] for k in ("moyenne_2023_2025", "annee_pic")}))
    ecrire("faits/prenoms.csv", ["prenom", "cle", "sexe", "total_1900_2025", "moyenne_2023_2025", "annee_pic", "part_1970_1999", "part_filles_2016_2025", "origine", "origine_source"], L_pren)
    ecrire("faits/graphies.csv", ["prenom", "graphie", "type", "cle", "formes_insee", "total_1900_2025", "total_2023_2025"], L_graph)
    ecrire("faits/statistiques_insee.csv", ["prenom", "cle_graphie", "sexe", "annee", "nombre"], sorted(L_stat, key=lambda r: (cle(r[0]), r[1], r[2], r[3])))
    ecrire("notes/notes.csv", ["prenom", "attribut", "note", "certitude", "source", "culture", "version"], L_notes)
    ecrire("notes/attributs.csv", ["code", "nom", "sens_0", "sens_9", "obtention"], [[c, *d[:4]] for c, d in ATTR.items()])
    noms = {f["n"] for f in fiches}
    with open(SRC / "liens.csv", encoding="utf-8") as f:
        liens = list(csv.DictReader(f))
    for l in liens:
        if not {l["prenom_a"], l["prenom_b"]} <= noms:
            raise SystemExit(f"lien vers un prénom absent : {l}")
    ecrire("notes/liens.csv", ["prenom_a", "prenom_b", "type", "commentaire", "source"], [[*l.values(), "de_memoire_a_verifier"] for l in liens])
    ecrire("relecture.csv", ["Prénom", "Sexe", "Naissances par an (2023-2025)", "Année du pic"] + [d[0] for d in ATTR.values()],
           [[f["n"], {"f": "Fille", "m": "Garçon", "x": "Mixte"}[f["g"]], f["moyenne_2023_2025"], f["annee_pic"], *f["v"]] for f in fiches])
    (RACINE / "base.json").write_text(json.dumps(dict(version=VERSION, source="INSEE, Fichier des prénoms, édition 2025", attributs=list(ATTR), prenoms=fiches), ensure_ascii=False, separators=(",", ":")).replace('{"n"', '\n{"n"'), encoding="utf-8")
    print(len(fiches), "prénoms", {s: sum(f["g"] == s for f in fiches) for s in "fmx"}, len(L_notes), "notes", len(L_stat), "lignes de statistiques")

if __name__ == "__main__":
    main()
