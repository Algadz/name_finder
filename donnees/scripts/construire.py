"""Construit faits/, notes/ et base.json à partir de sources/. Usage : python3 scripts/construire.py"""
import json
from commun import *

VERSION = 4
VERSION_LOT = {"prototype": 1, "ajout": 1, "elargissement": 2, "suisse_canada": 3}  # version où les notes d'un prénom sont entrées
SEUIL_MIXTE = 0.075      # part du sexe minoritaire, 2016-2025
MIN_RECENTES = 100       # naissances 2016-2025 en dessous desquelles le sexe se lit sur 1900-2025
MIN_NAISSANCES = 50      # total 1900-2025 pour entrer dans la base
DER = 2025

# Entrée par la Suisse ou le Canada : nombre minimal d'enfants nés de 2016 à 2025 dans au moins une zone.
MIN_ZONE = {"CH": 100, "CH-romande": 20, "CA": 300, "CA-QC": 50}
ZONES = [  # code, nom, mesure, première et dernière année, seuil de publication, source, licence, adresse
 ("FR", "France", "naissances", 1900, 2025, "3 par an et 20 sur la période", "INSEE, Fichier des prénoms, édition 2025", "Licence Ouverte 2.0", "https://www.insee.fr/fr/statistiques/8595130"),
 ("CH", "Suisse", "habitants", 1919, 2025, "3 habitants", "Office fédéral de la statistique (OFS), STATPOP, prénoms de la population selon l'année de naissance, 2025", "Utilisation libre, obligation de citer la source", "https://www.bfs.admin.ch"),
 ("CH-romande", "Suisse romande (région linguistique française)", "habitants", 1916, 2025, "aucun", "Office fédéral de la statistique (OFS), STATPOP, prénoms de la population selon l'année de naissance, 2025", "Utilisation libre, obligation de citer la source", "https://www.bfs.admin.ch"),
 ("CA", "Canada (Québec compris)", "naissances", 1991, 2025, "5 par an", "Adapté de Statistique Canada, tableau 17-10-0147-01, 2026. Cela ne constitue pas une approbation de ce produit par Statistique Canada", "Licence ouverte de Statistique Canada", "https://www150.statcan.gc.ca/t1/tbl1/fr/tv.action?pid=1710014701"),
 ("CA-QC", "Québec", "naissances", 1980, 2025, "effectifs de 1 à 4 notés <5, prénoms donnés une seule fois absents", "Retraite Québec, Banque de prénoms, 1980-2025, Données Québec", "CC BY 4.0", "https://www.donneesquebec.ca/recherche/dataset/banque-de-prenoms-filles"),
]
AILLEURS = {"CH": "en Suisse", "CH-romande": "en Suisse romande", "CA": "au Canada", "CA-QC": "au Québec"}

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
 "des": ("Désuet", "toujours donné", "porté avant 1970, presque plus donné", "calculé", 1),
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

entier = lambda n: 0 if n == "<5" else n

def par_sexe(zones, codes, debut):
    """Effectifs (filles, garçons) nés depuis debut dans ces zones ; les « <5 » ne sont pas comptés."""
    return tuple(sum(entier(n) for (z, s), serie in zones.items() if z in codes and s == sx for a, n in serie.items() if a >= debut) for sx in "fm")

def calculer(nom, S, tot, zones):
    an = lambda a, b, sx="fm": sum(S.get((s, a_), 0) for s in sx for a_ in range(a, b + 1))
    toutes = lambda a, b: sum(tot[s, x] for s in "fm" for x in range(a, b + 1))
    recent = an(DER - 2, DER) / 3
    total = an(1900, DER)
    f10, m10 = an(DER - 9, DER, "f"), an(DER - 9, DER, "m")
    if f10 + m10 < MIN_RECENTES:  # trop peu pour conclure : toute la période
        f10, m10 = an(1900, DER, "f"), an(1900, DER, "m")
    if total < MIN_NAISSANCES:  # presque inconnu en France : sexe lu en Suisse et au Canada
        f10, m10 = par_sexe(zones, ("CH", "CA"), DER - 9)
    minor = min(f10, m10) / (f10 + m10) if f10 + m10 else 0
    # tendance : part des naissances 2023-2025 comparée à 2015-2017, amortie pour les petits effectifs
    k = 20
    t = math.log2(((recent + k) / (toutes(DER - 2, DER) / 3)) / ((an(DER - 10, DER - 8) / 3 + k) / (toutes(DER - 10, DER - 8) / 3)))
    part7099 = an(1970, 1999) / total if total else 0
    pic = max(range(1900, DER + 1), key=lambda a: an(a, a))
    pic7099 = max(an(a, a) for a in range(1970, 2000))
    notes = {
        "lon": borne((len(nom) - 2) * 1.3),
        "fre": borne((math.log10(max(recent, 10)) - 1) / (math.log10(3000) - 1) * 9),
        "hau": borne(4.5 + 2.2 * t),
        "mar": borne(9 * min(1, part7099 / .7) * min(1, math.log10(pic7099 + 1) / 3.3)),
        "mix": borne(9 * min(1, minor / .3)),
    }
    notes["des"] = borne((an(1900, 1969) / total if total else 0) * (9 - notes["fre"]))
    f, m = an(DER - 9, DER, "f"), an(DER - 9, DER, "m")
    if not total:  # absent du fichier INSEE : sous le seuil de publication, donc inconnu et non nul
        return notes, dict.fromkeys(("total_1900_2025", "moyenne_2023_2025", "annee_pic", "part_1970_1999", "part_filles_2016_2025"), ""), "x" if minor >= SEUIL_MIXTE else ("f" if f10 > m10 else "m")
    faits = dict(total_1900_2025=total, moyenne_2023_2025=round(recent), annee_pic=pic,
                 part_1970_1999=round(part7099, 3), part_filles_2016_2025=round(f / (f + m), 3) if f + m else "")
    sexe = "x" if minor >= SEUIL_MIXTE else ("f" if f10 > m10 else "m")
    return notes, faits, sexe

def installe(S):
    """De 0 à 1 : à quel point un prénom est porté par des adultes en France (naissances avant 2006, de 100 à 100 000)."""
    n = sum(v for (s, a), v in S.items() if a < 2006)
    return max(0, min(1, (math.log10(max(n, 100)) - 2) / 3))

def ajuster_origines(note, S):
    """Origine perçue en France : un prénom installé de longue date sonne moins étranger. Même règle pour toutes les origines."""
    i = installe(S)
    return {o: borne(max(note[o], 5.4 * i) if o == "F" else note[o] * (1 - .5 * i)) for o in ORIGINES}

def ou_ailleurs(zones, recent_fr, tot, tot_zones):
    """La zone où un prénom rare en France est nettement plus donné (au moins 5 fois la part française), sinon rien."""
    if recent_fr >= 50:
        return None
    fr = max(recent_fr, 3) * 3 / sum(tot[s, a] for s in "fm" for a in range(DER - 2, DER + 1))
    parts = {}
    for z in AILLEURS:
        n = sum(par_sexe(zones, (z,), DER - 2))
        if n >= 10:
            parts[z] = n / tot_zones[z]
    z = max(parts, key=parts.get, default=None)
    return AILLEURS[z] if z and parts[z] >= 5 * fr else None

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
    pays = lire_pays()
    tot_zones = {z: sum(sum(par_sexe(v, (z,), DER - 2)) for v in pays.values()) for z in AILLEURS}
    fiches, L_pren, L_graph, L_stat, L_notes, L_zones = [], [], [], [], [], []
    for p in sorted(lire_prenoms(), key=lambda p: cle(p["prenom"])):
        nom = p["prenom"]
        S = defaultdict(int)
        zones = defaultdict(lambda: defaultdict(int))
        vus = set()
        for g in [nom] + graph.get(nom, []):
            k = cle(g)
            if k in vus:
                continue
            vus.add(k)
            for sa, n in stats.get(k, {}).items():
                S[sa] += n
                L_stat.append([nom, k, sa[0], sa[1], n])
            for (z, s), serie in sorted(pays.get(k, {}).items()):
                L_zones.append([z, nom, k, s, " ".join(f"{a}:{n}" for a, n in sorted(serie.items()))])
                for a, n in serie.items():
                    zones[z, s][a] += entier(n)
            L_graph.append([nom, g, "retenue" if g == nom else "meme_son", k, " ".join(sorted(formes.get(k, []))),
                            sum(stats.get(k, {}).values()), sum(n for (s, a), n in stats.get(k, {}).items() if a >= DER - 2)])
        if sum(S.values()) < MIN_NAISSANCES and not any(sum(par_sexe(zones, (z,), DER - 9)) >= n for z, n in MIN_ZONE.items()):
            raise SystemExit(f"{nom} : trop peu donné en France, en Suisse et au Canada")
        calc, faits, sexe = calculer(nom, S, tot, zones)
        absent = faits["total_1900_2025"] == ""
        j = dict(p["j"], voy={"v": 9, "n": 5, "c": 0}[p["finale"]])
        note = {a: calc[a] if a in calc else p["o"].get(a, 0) if a in ORIGINES else j[a] for a in ATTR}
        ajust = ajuster_origines(note, S)
        ajustees = {o for o in ORIGINES if ajust[o] != note[o]}
        note |= ajust
        # une note estimée est moins sûre quand le prénom est rare ou d'usage récent en France
        malus = .1 if absent or faits["total_1900_2025"] < 5000 else 0
        for a, v in note.items():
            c = ATTR[a][4]
            est = ATTR[a][3] == "estimé"
            L_notes.append([nom, a, v, round(c - malus, 2) if est else 0 if absent and a == "hau" else 1, "estimation_ia_ajustee_insee" if a in ajustees else "estimation_ia" if est else ("calcul_insee" if a != "lon" else "calcul_forme"), "FR", VERSION_LOT[p["lot"]]])
        L_pren.append([nom, cle(nom), sexe, *faits.values(), "", ""])
        ailleurs = ou_ailleurs(zones, faits["moyenne_2023_2025"] or 0, tot, tot_zones)
        fiches.append(dict(n=nom, g=sexe, v=[note[a] for a in ATTR], graphies=graph.get(nom, []), **{k: None if absent else faits[k] for k in ("moyenne_2023_2025", "annee_pic")}, **({"ailleurs": ailleurs} if ailleurs else {}),
                           **({"filles": faits["part_filles_2016_2025"]} if sexe == "x" and faits["part_filles_2016_2025"] != "" else {})))
    ecrire("faits/prenoms.csv", ["prenom", "cle", "sexe", "total_1900_2025", "moyenne_2023_2025", "annee_pic", "part_1970_1999", "part_filles_2016_2025", "origine", "origine_source"], L_pren)
    ecrire("faits/graphies.csv", ["prenom", "graphie", "type", "cle", "formes_insee", "total_1900_2025", "total_2023_2025"], L_graph)
    ecrire("faits/statistiques_insee.csv", ["prenom", "cle_graphie", "sexe", "annee", "nombre"], sorted(L_stat, key=lambda r: (cle(r[0]), r[1], r[2], r[3])))
    ecrire("faits/zones.csv", ["code", "nom", "mesure", "debut", "fin", "seuil", "source", "licence", "adresse"], ZONES)
    L_zones.sort(key=lambda r: (cle(r[1]), r[2], r[0], r[3]))
    for fichier, debut in (("habitants_suisse", "CH"), ("naissances_canada", "CA")):
        ecrire(f"faits/{fichier}.csv", ["pays", "prenom", "cle_graphie", "sexe", "serie"], [l for l in L_zones if l[0].startswith(debut)])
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
    (RACINE / "base.json").write_text(json.dumps(dict(version=VERSION, source="INSEE, Fichier des prénoms, édition 2025 ; Suisse et Canada : voir faits/zones.csv", attributs=list(ATTR), prenoms=fiches), ensure_ascii=False, separators=(",", ":")).replace('{"n"', '\n{"n"'), encoding="utf-8")
    print(len(fiches), "prénoms", {s: sum(f["g"] == s for f in fiches) for s in "fmx"}, len(L_notes), "notes", len(L_stat), "lignes de statistiques")

if __name__ == "__main__":
    main()
