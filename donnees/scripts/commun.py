"""Lecture des sources, partagée par la construction et les contrôles."""
import csv, io, math, re, unicodedata, zipfile
from collections import defaultdict
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SRC = RACINE / "sources"

# Lettres que la décomposition Unicode ne ramène pas à une lettre simple.
LETTRES = str.maketrans({"ø": "o", "Ø": "O", "ł": "l", "Ł": "L", "đ": "d", "Đ": "D", "ð": "d", "Ð": "D", "þ": "th", "Þ": "Th", "ß": "ss", "æ": "ae", "Æ": "Ae"})

def cle(s):
    """Clé de recherche : minuscules, sans accents (Léo -> leo, Søren -> soren)."""
    s = s.translate(LETTRES)
    s = unicodedata.normalize("NFD", s)
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower().strip()

JUGES_PROTO = "dou voy epe ang all ret mar hau fre cla mod boh chi dec rom nat ant rel esp".split()
JUGES_NOUV = "dou epe ang all ret cla mod boh chi dec rom nat ant rel esp".split()
ORIGINES = "FANMCSRH"

def lire_prenoms():
    out = []
    def origines(t):
        return {o: int(n) for o, n in re.findall(r"(\w)(\d)", t)}
    for l in (SRC / "prototype_171.txt").read_text().splitlines():
        p, sx, *b, o = l.split()
        d = dict(zip(JUGES_PROTO, map(int, "".join(b))))
        fin = {0: "c", 9: "v"}.get(d["voy"], "n")
        out.append(dict(prenom=p, sexe_saisi=sx, finale=fin, j=d, o=origines(o), lot="prototype"))
    for fichier, lot in (("nouveaux_prenoms.txt", "ajout"), ("elargissement.txt", "elargissement"), ("suisse_canada.txt", "suisse_canada"), ("monde.txt", "monde"), ("monde_2.txt", "monde_2"), ("latin.txt", "latin")):
        for l in (SRC / fichier).read_text().splitlines():
            if l.startswith("#") or not l.strip():
                continue
            p, sx, fin, *b, o = l.split()
            out.append(dict(prenom=p, sexe_saisi=sx, finale=fin, j=dict(zip(JUGES_NOUV, map(int, "".join(b)))), o=origines(o), lot=lot))
    return out

def lire_graphies():
    g = {}
    for l in (SRC / "graphies_meme_son.txt").read_text().splitlines():
        if l.startswith("#") or ":" not in l:
            continue
        p, r = l.split(":", 1)
        g[p.strip()] = [x.strip() for x in r.split(",") if x.strip()]
    return g

def lire_pays():
    """{clé: {(zone, sexe): {année: nombre ou "<5"}}} pour la Suisse et le Canada. Une année absente est inconnue, pas nulle."""
    series = defaultdict(lambda: defaultdict(dict))
    with zipfile.ZipFile(SRC / "pays_ch_ca.zip") as z:
        with z.open("pays_ch_ca.csv") as f:
            for r in csv.DictReader(io.TextIOWrapper(f, "utf-8")):
                s = series[cle(r["prenom"])][r["zone"], r["sexe"]]
                for an, n in (t.split(":") for t in r["serie"].split()):
                    an = int(an)
                    if an not in s:
                        s[an] = n if n == "<5" else int(n)
                    elif "<5" in (n, s[an]):  # deux formes du même nom au Québec : on garde la part publiée
                        s[an] = s[an] if n == "<5" else int(n)
                    else:
                        s[an] += int(n)
    return series

def lire_monde():
    """Naissances des autres pays : {clé: {(zone, sexe): {année: nombre}}}. Une année absente est inconnue, pas nulle."""
    series = defaultdict(lambda: defaultdict(lambda: defaultdict(int)))
    with zipfile.ZipFile(SRC / "pays_monde.zip") as z:
        with z.open("pays_monde.csv") as f:
            for r in csv.DictReader(io.TextIOWrapper(f, "utf-8")):
                s = series[cle(r["prenom"])][r["zone"], r["sexe"]]
                for t in r["serie"].split():
                    an, n = t.split(":")
                    s[int(an)] += int(n)
    return series

def lire_bresil():
    """Brésil, recensement de 2022 : {clé: (nés de 2010 à 2019, nés de 2020 à 2022, part de filles ou None)}"""
    with open(SRC / "bresil.csv", encoding="utf-8") as f:
        return {cle(r["prenom"]): (int(r["nes_2010_2019"] or 0), int(r["nes_2020_2022"] or 0), float(r["part_filles"]) if r["part_filles"] else None) for r in csv.DictReader(f)}

def lire_population():
    """Finlande et Espagne, sans année de naissance : {clé: {(zone, sexe): [habitants, somme des âges ou None]}}"""
    pop = defaultdict(dict)
    with zipfile.ZipFile(SRC / "pays_monde.zip") as z:
        with z.open("population.csv") as f:
            for r in csv.DictReader(io.TextIOWrapper(f, "utf-8")):
                n, age = int(r["habitants"]), r["age_moyen"]
                p = pop[cle(r["prenom"])].setdefault((r["zone"], r["sexe"]), [0, 0.0 if age else None])
                p[0] += n
                if age:
                    p[1] += n * float(age)
    return pop

def lire_insee():
    """{clé: {(sexe, année): nombre}}, {clé: formes INSEE}, {(sexe, année): total}"""
    stats, formes, tot = defaultdict(lambda: defaultdict(int)), defaultdict(set), defaultdict(int)
    with zipfile.ZipFile(SRC / "insee_prenoms-2025-nat_csv.zip") as z:
        with z.open("prenoms-2025-nat.csv") as f:
            for r in csv.DictReader(io.TextIOWrapper(f, "utf-8-sig"), delimiter=";"):
                a, n, s = int(r["periode"]), int(r["valeur"]), {"1": "m", "2": "f"}[r["sexe"]]
                tot[s, a] += n
                if r["prenom"].startswith("_"):
                    continue
                k = cle(r["prenom"])
                stats[k][s, a] += n
                formes[k].add(r["prenom"])
    return stats, formes, tot
