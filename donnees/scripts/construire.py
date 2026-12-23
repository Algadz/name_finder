"""Construit faits/, notes/ et base.json à partir de sources/. Usage : python3 scripts/construire.py"""
import json
from commun import *
from langues import ecrire_langues
from origines import ecrire_origines, lire_origines, resume_origine

VERSION = 7
VERSION_LOT = {"prototype": 1, "ajout": 1, "elargissement": 2, "suisse_canada": 3, "monde": 5, "monde_2": 6, "latin": 7}  # version où les notes d'un prénom sont entrées
SEUIL_MIXTE = 0.075      # part du sexe minoritaire, 2016-2025
MIN_RECENTES = 100       # naissances 2016-2025 en dessous desquelles le sexe se lit sur 1900-2025
MIN_SEXE = 100            # total 1900-2025 en dessous duquel le sexe se lit dans les autres pays
MIN_NAISSANCES = 50      # total 1900-2025 pour entrer dans la base
DER = 2025

# Entrée par la Suisse ou le Canada : nombre minimal d'enfants nés de 2016 à 2025 dans au moins une zone.
MIN_ZONE = {"CH": 100, "CH-romande": 20, "CA": 300, "CA-QC": 50}
# Entrée par un autre pays : au moins 1 naissance sur 10 000 dans les dix dernières années publiées (et 20 naissances),
# ou 900 habitants là où seule la population est connue.
MIN_MONDE, MIN_MONDE_NAISSANCES, MIN_POPULATION = 1e-4, 20, 900
# Un prénom venu d'un autre pays entre dans le jeu s'il s'écrit sans trop de peine en France, ou s'il y est déjà donné.
EPELER_JEU, NAISSANCES_JEU = 6, 20
ZONES = [  # code, nom, mesure, première et dernière année, seuil de publication, source, licence, adresse
 ("FR", "France", "naissances", 1900, 2025, "3 par an et 20 sur la période", "INSEE, Fichier des prénoms, édition 2025", "Licence Ouverte 2.0", "https://www.insee.fr/fr/statistiques/8595130"),
 ("CH", "Suisse", "habitants", 1919, 2025, "3 habitants", "Office fédéral de la statistique (OFS), STATPOP, prénoms de la population selon l'année de naissance, 2025", "Utilisation libre, obligation de citer la source", "https://www.bfs.admin.ch"),
 ("CH-romande", "Suisse romande (région linguistique française)", "habitants", 1916, 2025, "aucun", "Office fédéral de la statistique (OFS), STATPOP, prénoms de la population selon l'année de naissance, 2025", "Utilisation libre, obligation de citer la source", "https://www.bfs.admin.ch"),
 ("CH-it", "Suisse italienne (région linguistique italienne)", "habitants", 1916, 2025, "aucun", "Office fédéral de la statistique (OFS), STATPOP, prénoms de la population selon l'année de naissance, 2025", "Utilisation libre, obligation de citer la source", "https://www.bfs.admin.ch"),
 ("CA", "Canada (Québec compris)", "naissances", 1991, 2025, "5 par an", "Adapté de Statistique Canada, tableau 17-10-0147-01, 2026. Cela ne constitue pas une approbation de ce produit par Statistique Canada", "Licence ouverte de Statistique Canada", "https://www150.statcan.gc.ca/t1/tbl1/fr/tv.action?pid=1710014701"),
 ("CA-QC", "Québec", "naissances", 1980, 2025, "effectifs de 1 à 4 notés <5, prénoms donnés une seule fois absents", "Retraite Québec, Banque de prénoms, 1980-2025, Données Québec", "CC BY 4.0", "https://www.donneesquebec.ca/recherche/dataset/banque-de-prenoms-filles"),
 ("US", "États-Unis", "naissances", 1880, 2017, "5 par an", "Social Security Administration, copie du paquet R babynames 1.0.1", "CC0", "https://cran.r-project.org/package=babynames"),
 ("GB-EAW", "Angleterre et pays de Galles", "naissances", 1996, 2025, "3 par an", "Office for National Statistics, Baby names in England and Wales", "Open Government Licence 3.0", "https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/livebirths/datasets/babynamesinenglandandwalesfrom1996"),
 ("GB-SCT", "Écosse", "naissances", 1974, 2025, "3 par an", "National Records of Scotland, Babies' First Names 2025", "Open Government Licence 3.0", "https://www.nrscotland.gov.uk/publications/babies-first-names-2025/"),
 ("GB-NIR", "Irlande du Nord", "naissances", 1997, 2024, "3 par an", "Northern Ireland Statistics and Research Agency, Baby Names 2024", "Open Government Licence 3.0", "https://www.nisra.gov.uk/publications/baby-names-2024"),
 ("IE", "Irlande", "naissances", 1964, 2025, "3 par an", "Central Statistics Office, tableaux VSA50 et VSA60", "CC BY 4.0", "https://data.cso.ie/table/VSA60"),
 ("AT", "Autriche", "naissances", 1984, 2025, "aucun ; nationalité autrichienne seulement avant 2010", "Statistik Austria, Vornamen, data.statistik.gv.at", "CC BY 4.0", "https://data.statistik.gv.at/web/meta.jsp?dataset=OGDEXT_VORNAMEN_1"),
 ("DE-MUC", "Munich (ville)", "naissances", 2013, 2025, "variable selon l'année", "Landeshauptstadt München, Vornamen von Neugeborenen", "Datenlizenz Deutschland Namensnennung 2.0", "https://opendata.muenchen.de/dataset/vornamen-von-neugeborenen"),
 ("PL", "Pologne", "naissances", 2000, 2025, "5 par an jusqu'en 2012, puis 2", "Ministère du Numérique, registre PESEL, dane.gov.pl", "CC0", "https://dane.gov.pl/pl/dataset/219"),
 ("NO", "Norvège", "naissances", 1945, 2025, "4 par an, prénoms portés par 200 personnes ou plus", "Statistisk sentralbyrå, tableau 10467", "CC BY 4.0", "https://www.ssb.no/en/statbank/table/10467"),
 ("SE", "Suède", "naissances", 1998, 2022, "10 par an, puis 2 depuis 2004", "Statistiska centralbyrån, Nyfödda, tilltalsnamn", "CC BY 4.0", "https://www.statistikdatabasen.scb.se"),
 ("CL", "Chili", "naissances", 1920, 2021, "aucun repéré", "Servicio de Registro Civil e Identificación, compilation du paquet R guaguas 0.3.0", "CC0", "https://cran.r-project.org/package=guaguas"),
 ("AU-NSW", "Nouvelle-Galles du Sud (Australie)", "naissances", 1952, 2025, "100 premiers prénoms par an et par sexe", "NSW Registry of Births, Deaths and Marriages, Popular Baby Names", "CC BY 3.0 AU", "https://data.nsw.gov.au/data/dataset/a677cbe2-91e1-4e45-b771-08830d3d9e41"),
 ("AU-SA", "Australie-Méridionale", "naissances", 1944, 2025, "aucun jusqu'en 2017, puis 100 premiers prénoms par an et par sexe", "Government of South Australia, Attorney-General's Department, Popular Baby Names", "CC BY 3.0 AU", "https://data.sa.gov.au/data/dataset/9849aa7f-e316-426e-8ab5-74658a62c7e6"),
 ("CZ", "Tchéquie", "naissances", 2010, 2025, "100 premiers prénoms par sexe, 2010, 2011 et 2025 seulement", "Český statistický úřad (ČSÚ), Nejoblíbenější dětská jména, données adaptées", "CC BY 4.0", "https://csu.gov.cz/nejoblibenejsi_detska_jmena"),
 ("AR", "Argentine", "naissances", 2012, 2024, "aucun repéré ; le deuxième prénom compte aussi, le sexe est déduit", "Registro Nacional de las Personas (RENAPER), Nombres propios en Argentina", "CC BY 4.0", "https://datos.gob.ar/dataset/renaper-nombres-propios-argentina"),
 ("BR", "Brésil", "habitants", 2010, 2022, "134 personnes environ par décennie ; nés de 2010 à 2022 seulement, sexe publié pour les prénoms les plus portés, déduit sinon", "Instituto Brasileiro de Geografia e Estatística (IBGE), Nomes no Brasil, Censo Demográfico 2022", "Données fédérales ouvertes (décret 8.777/2016), source à citer", "https://censo2022.ibge.gov.br/nomes/"),
 ("FI", "Finlande", "habitants", 2026, 2026, "5 personnes, sans année de naissance", "Digi- ja väestötietovirasto (DVV), prénoms au 3 août 2026", "CC BY 4.0", "https://avoindata.suomi.fi/data/fi/dataset/none"),
 ("ES", "Espagne", "habitants", 2022, 2022, "20 personnes, sans année de naissance", "Instituto Nacional de Estadística (INE), Estadística del Padrón Continuo, 1er janvier 2022", "CC BY 4.0", "https://www.ine.es/daco/daco42/nombyapel/nombyapel2.htm"),
]
AILLEURS = {"CH": "en Suisse", "CH-romande": "en Suisse romande", "CH-it": "en Suisse italienne", "CA": "au Canada", "CA-QC": "au Québec"}
# La Suisse et le Canada, plus proches du français, gardent la priorité, sauf si un autre pays donne le prénom 3 fois plus.
AILLEURS_MONDE = {"US": "aux États-Unis", "GB-EAW": "en Angleterre", "GB-SCT": "en Écosse", "IE": "en Irlande", "AT": "en Autriche", "DE-MUC": "à Munich", "PL": "en Pologne", "NO": "en Norvège", "SE": "en Suède", "CL": "au Chili", "AU-NSW": "en Australie", "AU-SA": "en Australie", "CZ": "en Tchéquie", "AR": "en Argentine", "BR": "au Brésil", "FI": "en Finlande", "ES": "en Espagne"}
# Part des naissances couverte par les 100 premiers prénoms : mesurée en Australie-Méridionale en 2017 (46 %), approximative ailleurs.
COUVERTURE = {"AU-NSW": .45, "AU-SA": .45, "CZ": .7}
FIN = {z[0]: z[4] for z in ZONES}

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

def sexe_ailleurs(zones, monde, pop):
    """Effectifs (filles, garçons) hors de France : Suisse et Canada d'abord, sinon la moyenne des parts dans les autres pays."""
    f, m = par_sexe(zones, ("CH", "CA"), DER - 9)
    if f + m >= 20:
        return f, m
    # L'Argentine et le Brésil ne publient pas toujours le sexe : ils ne servent que si aucun autre pays ne le donne.
    connus = {z for z, _ in monde}
    parts = [par_sexe(monde, (z,), FIN[z] - 9) for z in connus - {"AR", "BR"} or connus] + [tuple(pop.get((z, s), [0])[0] for s in "fm") for z in {z for z, _ in pop}]
    parts = [(f / (f + m), m / (f + m)) for f, m in parts if f + m >= MIN_MONDE_NAISSANCES]
    return tuple(sum(p[i] for p in parts) for i in (0, 1)) if parts else (f, m)

def calculer(nom, saisi, S, tot, zones, monde, pop):
    an = lambda a, b, sx="fm": sum(S.get((s, a_), 0) for s in sx for a_ in range(a, b + 1))
    toutes = lambda a, b: sum(tot[s, x] for s in "fm" for x in range(a, b + 1))
    recent = an(DER - 2, DER) / 3
    total = an(1900, DER)
    f10, m10 = an(DER - 9, DER, "f"), an(DER - 9, DER, "m")
    if f10 + m10 < MIN_RECENTES:  # trop peu pour conclure : toute la période
        f10, m10 = an(1900, DER, "f"), an(1900, DER, "m")
    if total < MIN_SEXE:  # presque inconnu en France : sexe lu ailleurs
        dehors = sexe_ailleurs(zones, monde, pop)
        if sum(dehors):
            f10, m10 = dehors
        elif not total:  # aucune donnée : sexe de la liste
            f10, m10 = {"f": (1, 0), "m": (0, 1), "x": (1, 1)}[saisi]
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
    """La zone de Suisse ou du Canada où un prénom rare en France est nettement plus donné (au moins 5 fois la part française), et sa part."""
    if recent_fr >= 50:
        return None, 0
    fr = max(recent_fr, 3) * 3 / sum(tot[s, a] for s in "fm" for a in range(DER - 2, DER + 1))
    parts = {}
    for z in AILLEURS:
        n = sum(par_sexe(zones, (z,), DER - 2))
        if n >= 10:
            parts[z] = n / tot_zones[z]
    z = max(parts, key=parts.get, default=None)
    return (AILLEURS[z], parts[z]) if z and parts[z] >= 5 * fr else (None, 0)

def ou_monde(monde, pop, recent_fr, S, tot, tot_monde, tot_pop):
    """Comme ou_ailleurs, pour les autres pays. En Finlande et en Espagne : part des habitants comparée aux naissances françaises depuis 1940."""
    if recent_fr >= 50:
        return None, 0
    annees = range(DER - 2, DER + 1)
    fr = max(recent_fr, 3) * 3 / sum(tot[s, a] for s in "fm" for a in annees)
    fr_pop = max(sum(n for (s, a), n in S.items() if a >= 1940), 20) / sum(n for (s, a), n in tot.items() if a >= 1940)
    parts = {}
    for z in AILLEURS_MONDE:
        if z in tot_pop:
            n = sum(pop.get((z, s), [0])[0] for s in "fm")
            if n >= MIN_POPULATION and n / tot_pop[z] >= 5 * fr_pop:
                parts[z] = n / tot_pop[z]
        else:
            n = sum(par_sexe(monde, (z,), FIN[z] - 2))
            if n >= 10 and n / tot_monde[z] >= 5 * fr:
                parts[z] = n / tot_monde[z]
    z = max(parts, key=parts.get, default=None)
    return (AILLEURS_MONDE[z], parts[z]) if z else (None, 0)

def usages(nom, monde, pop):
    """Une ligne par pays et par sexe. moyenne_recente : naissances par an sur les trois dernières années publiées."""
    for (z, s), serie in sorted(monde.items()):
        recent = sum(serie.get(a, 0) for a in range(FIN[z] - 2, FIN[z] + 1))
        yield [z, nom, s, sum(serie.values()), round(recent / 3, 1) if recent else "", max(sorted(serie), key=serie.get) if z != "BR" else "", ""]
    for (z, s), (n, ages) in sorted(pop.items()):
        yield [z, nom, s, n, "", "", round(ages / n, 1) if ages is not None else ""]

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
    tous_monde, tous_pop, bresil = lire_monde(), lire_population(), lire_bresil()
    tot_monde, tot_monde10, tot_pop = defaultdict(int), defaultdict(int), defaultdict(int)
    for v in tous_monde.values():
        for (z, _), serie in v.items():
            tot_monde[z] += sum(n for a, n in serie.items() if a > FIN[z] - 3)
            tot_monde10[z] += sum(n for a, n in serie.items() if a > FIN[z] - 10)
    for v in tous_pop.values():
        for (z, _), (n, _) in v.items():
            tot_pop[z] += n
    tot_monde["BR"], tot_monde10["BR"] = sum(b[1] for b in bresil.values()), sum(b[0] + b[1] for b in bresil.values())
    for z, part in COUVERTURE.items():  # le total publié ne compte que les prénoms de la liste
        tot_monde[z] /= part
        tot_monde10[z] /= part
    tot_zones = {z: sum(sum(par_sexe(v, (z,), DER - 2)) for v in pays.values()) for z in AILLEURS}
    origines = lire_origines({p["prenom"] for p in lire_prenoms()})
    lots, usages_langue, ailleurs_part = {}, {}, {}
    fiches, L_pren, L_graph, L_stat, L_notes, L_zones, L_monde = [], [], [], [], [], [], []
    for p in sorted(lire_prenoms(), key=lambda p: cle(p["prenom"])):
        nom = p["prenom"]
        S = defaultdict(int)
        zones = defaultdict(lambda: defaultdict(int))
        monde = defaultdict(lambda: defaultdict(int))
        pop = {}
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
            for zs, serie in tous_monde.get(k, {}).items():
                for a, n in serie.items():
                    monde[zs][a] += n
            if k in bresil:  # rangés au milieu de chaque période, faute d'année de naissance
                decennie, debut, filles = bresil[k]
                filles = {"f": 1, "m": 0, "x": .5}[p["sexe_saisi"]] if filles is None else filles
                for s, part in (("f", filles), ("m", 1 - filles)):
                    for a, n in ((2015, decennie), (2021, debut)):
                        if n * part >= 1:
                            monde["BR", s][a] += round(n * part)
            for zs, (n, ages) in tous_pop.get(k, {}).items():
                p0 = pop.setdefault(zs, [0, None if ages is None else 0])
                p0[0] += n
                if ages is not None:
                    p0[1] += ages
            L_graph.append([nom, g, "retenue" if g == nom else "meme_son", k, " ".join(sorted(formes.get(k, []))),
                            sum(stats.get(k, {}).values()), sum(n for (s, a), n in stats.get(k, {}).items() if a >= DER - 2)])
        if p["lot"] != "latin" and sum(S.values()) < MIN_NAISSANCES and not any(sum(par_sexe(zones, (z,), DER - 9)) >= n for z, n in MIN_ZONE.items()) \
                and not any(n >= max(MIN_MONDE_NAISSANCES, MIN_MONDE * tot_monde10[z]) for z in tot_monde for n in [sum(par_sexe(monde, (z,), FIN[z] - 9))]) \
                and not any(sum(pop.get((z, s), [0])[0] for s in "fm") >= MIN_POPULATION for z in tot_pop):
            raise SystemExit(f"{nom} : trop peu donné dans tous les pays")
        lots[nom] = p["lot"], p["sexe_saisi"]
        usages_langue[nom] = zones, monde, pop
        L_monde += usages(nom, monde, pop)
        calc, faits, sexe = calculer(nom, p["sexe_saisi"], S, tot, zones, monde, pop)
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
        L_pren.append([nom, cle(nom), sexe, *faits.values(), *resume_origine(origines.get(nom))])
        recent_fr = faits["moyenne_2023_2025"] or 0
        (proche, part_proche), (loin, part_loin) = ou_ailleurs(zones, recent_fr, tot, tot_zones), ou_monde(monde, pop, recent_fr, S, tot, tot_monde, tot_pop)
        ailleurs = loin if part_loin > 3 * part_proche else proche
        jeu = p["lot"] not in ("monde", "monde_2", "latin") or note["epe"] >= EPELER_JEU or recent_fr >= NAISSANCES_JEU
        ailleurs_part[nom] = part_loin if part_loin > 3 * part_proche else part_proche
        fiches.append(dict(n=nom, **({} if jeu else {"cache": True}), g=sexe, v=[note[a] for a in ATTR], graphies=graph.get(nom, []), **{k: None if absent else faits[k] for k in ("moyenne_2023_2025", "annee_pic")}, **({"ailleurs": ailleurs} if ailleurs else {}),
                           **({"filles": faits["part_filles_2016_2025"]} if sexe == "x" and faits["part_filles_2016_2025"] != "" else {})))
    ecrire("faits/frequences_langues.csv", ["prenom", "langue", "pays_reference", "naissances_equivalentes_france", "niveau", "source"],
           ecrire_langues(VERSION, fiches, lots, usages_langue, ailleurs_part, list(ATTR), SEUIL_MIXTE))
    ecrire("faits/prenoms.csv", ["prenom", "cle", "sexe", "total_1900_2025", "moyenne_2023_2025", "annee_pic", "part_1970_1999", "part_filles_2016_2025", "origine", "origine_source"], L_pren)
    ecrire_origines(origines)
    ecrire("faits/graphies.csv", ["prenom", "graphie", "type", "cle", "formes_insee", "total_1900_2025", "total_2023_2025"], L_graph)
    ecrire("faits/statistiques_insee.csv", ["prenom", "cle_graphie", "sexe", "annee", "nombre"], sorted(L_stat, key=lambda r: (cle(r[0]), r[1], r[2], r[3])))
    ecrire("faits/zones.csv", ["code", "nom", "mesure", "debut", "fin", "seuil", "source", "licence", "adresse"], ZONES)
    L_zones.sort(key=lambda r: (cle(r[1]), r[2], r[0], r[3]))
    for fichier, debut in (("habitants_suisse", "CH"), ("naissances_canada", "CA")):
        ecrire(f"faits/{fichier}.csv", ["pays", "prenom", "cle_graphie", "sexe", "serie"], [l for l in L_zones if l[0].startswith(debut)])
    ecrire("faits/usages_monde.csv", ["pays", "prenom", "sexe", "total", "moyenne_recente", "annee_pic", "age_moyen"], L_monde)
    ecrire("notes/notes.csv", ["prenom", "attribut", "note", "certitude", "source", "culture", "version"], L_notes)
    ecrire("notes/attributs.csv", ["code", "nom", "sens_0", "sens_9", "obtention"], [[c, *d[:4]] for c, d in ATTR.items()])
    noms = {f["n"] for f in fiches}
    with open(SRC / "liens.csv", encoding="utf-8") as f:
        liens = list(csv.DictReader(f))
    for l in liens:
        if not {l["prenom_a"], l["prenom_b"]} <= noms:
            raise SystemExit(f"lien vers un prénom absent : {l}")
    ecrire("notes/liens.csv", ["prenom_a", "prenom_b", "type", "commentaire", "source"], [[*l.values(), "de_memoire_a_verifier"] for l in liens])
    ecrire("relecture.csv", ["Prénom", "Dans le jeu", "Sexe", "Naissances par an (2023-2025)", "Année du pic"] + [d[0] for d in ATTR.values()],
           [[f["n"], "non" if f.get("cache") else "oui", {"f": "Fille", "m": "Garçon", "x": "Mixte"}[f["g"]], f["moyenne_2023_2025"], f["annee_pic"], *f["v"]] for f in fiches])
    (RACINE / "base.json").write_text(json.dumps(dict(version=VERSION, source="INSEE, Fichier des prénoms, édition 2025 ; autres pays : voir faits/zones.csv", attributs=list(ATTR), prenoms=fiches), ensure_ascii=False, separators=(",", ":")).replace('{"n"', '\n{"n"'), encoding="utf-8")
    jeu = [f for f in fiches if not f.get("cache")]
    print(len(L_pren), "prénoms dont", len(jeu), "dans le jeu en français", {s: sum(f["g"] == s for f in jeu) for s in "fmx"}, len(L_notes), "notes", len(L_stat), "lignes de statistiques")

if __name__ == "__main__":
    main()
