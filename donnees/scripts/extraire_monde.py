"""Réduit les fichiers officiels des autres pays aux colonnes utiles, dans sources/pays_monde.zip.

À relancer seulement pour une nouvelle édition. Les liens et licences des fichiers sont dans sources/README.md.
Usage : python3 scripts/extraire_monde.py DOSSIER   (un sous-dossier par pays, voir FICHIERS)
Demande openpyxl, xlrd et pyreadr.

pays_monde.csv : une ligne par zone, sexe et prénom ; serie = « 1998:12 1999:7 ». Une année absente est inconnue, pas nulle.
population.csv : Finlande et Espagne, qui comptent les personnes vivantes sans année de naissance.
Prénoms écartés pour alléger : moins de TOTAL_MIN naissances publiées dans la zone, ou en plusieurs mots.
"""
import csv, io, json, re, sys, zipfile
from collections import defaultdict
from pathlib import Path

import openpyxl, pyreadr, xlrd

SORTIE = Path(__file__).resolve().parent.parent / "sources" / "pays_monde.zip"
TOTAL_MIN = 10
PLUSIEURS_MOTS = re.compile(r"[\s,/()]")

def lignes_csv(f, sep=",", enc="utf-8-sig"):
    with open(f, encoding=enc, newline="") as h:
        yield from csv.reader(h, delimiter=sep)

def etats_unis(d):
    t = pyreadr.read_r(str(d / "us/x/babynames/data/babynames.rda"))["babynames"]
    for an, sx, nom, n in zip(t["year"], t["sex"], t["name"], t["n"]):
        yield "US", sx.lower(), nom, int(an), int(n)

def chili(d):
    t = pyreadr.read_r(str(d / "cl/x/guaguas/R/sysdata.rda"))["guaguas"]
    for an, sx, nom, n in zip(t["anio"], t["sexo"], t["nombre"], t["n"]):
        if sx in ("F", "M"):
            yield "CL", sx.lower(), nom, int(an), int(n)

def angleterre(d):
    wb = openpyxl.load_workbook(d / "ew/n.xlsx", read_only=True)
    for feuille, sx in (("Table_1", "f"), ("Table_2", "m")):
        cols = None
        for l in wb[feuille].iter_rows(values_only=True):
            if l[0] == "Name":
                cols = [(i, int(c[:4])) for i, c in enumerate(l) if c and str(c).endswith("Count")]
            elif cols and l[0]:
                for i, an in cols:
                    if isinstance(l[i], (int, float)):
                        yield "GB-EAW", sx, str(l[0]), an, int(l[i])

def ecosse(d):
    it = lignes_csv(d / "sc/x/full-list-1974-2025.csv")
    assert next(it)[:4] == ["Year", "Sex", "Name", "Number"]
    for an, sx, nom, n, *_ in it:
        yield "GB-SCT", {"Boy": "m", "Girl": "f"}[sx], nom, int(an), int(n)

def irlande_nord(d):
    wb = openpyxl.load_workbook(d / "ni/n.xlsx", read_only=True)
    for feuille, sx in (("Table 1", "m"), ("Table 2", "f")):
        cols = None
        for l in wb[feuille].iter_rows(values_only=True):
            if cols is None:
                if str(l[0]).endswith(" Name"):
                    cols = [(i, int(c[:4])) for i, c in enumerate(l) if c and str(c).endswith(" Name")]
                continue
            for i, an in cols:
                if l[i] and isinstance(l[i + 1], (int, float)):
                    yield "GB-NIR", sx, str(l[i]), an, int(l[i + 1])

def irlande(d):
    for f, sx in (("m", "m"), ("f", "f")):
        it = lignes_csv(d / f"ie/{f}.csv")
        e = next(it)
        for l in it:
            if not l[1].endswith("Rank") and l[-1]:
                yield "IE", sx, l[5], int(l[2]), int(float(l[-1]))

def autriche(d):
    it = lignes_csv(d / "at/v.csv", ";")
    next(it)
    for an, _, sx, nom, n in it:
        yield "AT", {"1": "m", "2": "f"}[sx], nom, int(an), int(n)

def munich(d):
    for f in sorted((d / "muc").glob("*.csv")):
        an = int(re.search(r"20\d\d", f.name)[0])
        it = lignes_csv(f)
        next(it)
        for l in it:
            if len(l) >= 3 and l[2] in ("m", "w") and l[1].isdigit():
                yield "DE-MUC", {"m": "m", "w": "f"}[l[2]], l[0], an, int(l[1])

def pologne(d):
    it = lignes_csv(d / "pl/2000.csv")
    next(it)
    for an, nom, n, sx in it:
        if int(an) < 2019:
            yield "PL", {"M": "m", "K": "f"}[sx], nom, int(an), int(n)
    for f in sorted((d / "pl").glob("20[12][0-9][fm].csv")):
        it = lignes_csv(f)
        next(it)
        for l in it:
            if l and l[0]:
                yield "PL", f.stem[4], l[0], int(f.stem[:4]), int(l[2])

def norvege(d):
    codes, annees = [], 0
    for v in json.loads((d / "no/meta.json").read_text())["variables"]:
        if v["code"] == "Fornavn":
            codes = list(zip(v["values"], v["valueTexts"]))
        elif v["code"] == "Tid":
            annees = len(v["values"])
    # Le fichier ne donne pas le sexe, mais suit l'ordre des codes, qui commencent par 1 (filles) ou 2 (garçons).
    it = lignes_csv(d / "no/n.csv", enc="cp1252")
    next(it)
    for i, (nom, an, _, n) in enumerate(it):
        code, texte = codes[i // annees]
        assert nom == texte
        if n.isdigit() and n != "0":
            yield "NO", {"1": "f", "2": "m"}[code[0]], nom, int(an), int(n)

def suede(d):
    for f in sorted((d / "se").glob("[12]_*.csv")):
        it = lignes_csv(f, enc="cp1252")
        ans = [int(c[-4:]) for c in next(it)[2:]]
        for nom, sx, *v in it:
            for an, n in zip(ans, v):
                if n.isdigit() and n != "0":
                    yield "SE", {"boys": "m", "girls": "f"}[sx], nom, an, int(n)

def finlande(d):
    wb = openpyxl.load_workbook(d / "fi/n.xlsx", read_only=True)
    for feuille, sx in (("Miehet ens", "m"), ("Naiset ens", "f")):
        for i, l in enumerate(wb[feuille].iter_rows(values_only=True)):
            if i and l[0]:
                yield "FI", sx, str(l[0]), int(l[1]), ""

def espagne(d):
    wb = xlrd.open_workbook(d / "es/nombres_por_edad_media.xls")
    for feuille, sx in (("Hombres", "m"), ("Mujeres", "f")):
        ws = wb.sheet_by_name(feuille)
        for i in range(ws.nrows):
            o, nom, n, age = ws.row_values(i)[:4]
            if str(o).split(".")[0].isdigit():
                yield "ES", sx, str(nom), int(n), age

def main(dossier):
    d = Path(dossier)
    series = defaultdict(lambda: defaultdict(int))
    for source in (etats_unis, chili, angleterre, ecosse, irlande_nord, irlande, autriche, munich, pologne, norvege, suede):
        avant = len(series)
        for zone, sx, nom, an, n in source(d):
            nom = nom.strip()
            if n > 0 and nom and not PLUSIEURS_MOTS.search(nom):
                series[zone, sx, nom.title() if nom.isupper() else nom][an] += n
        print(source.__name__, len(series) - avant, "séries", flush=True)
    t, p = io.StringIO(), io.StringIO()
    w = csv.writer(t, lineterminator="\n")
    w.writerow(["zone", "sexe", "prenom", "serie"])
    for (zone, sx, nom), s in sorted(series.items()):
        if sum(s.values()) >= TOTAL_MIN:
            w.writerow([zone, sx, nom, " ".join(f"{a}:{n}" for a, n in sorted(s.items()))])
    w = csv.writer(p, lineterminator="\n")
    w.writerow(["zone", "sexe", "prenom", "habitants", "age_moyen"])
    for zone, sx, nom, n, age in sorted([*finlande(d), *espagne(d)], key=lambda l: l[:3]):
        if not PLUSIEURS_MOTS.search(nom):
            w.writerow([zone, sx, nom.title() if nom.isupper() else nom, n, age])
    with zipfile.ZipFile(SORTIE, "w") as z:
        for nom, contenu in (("pays_monde.csv", t), ("population.csv", p)):
            z.writestr(zipfile.ZipInfo(nom, (2026, 12, 22, 0, 0, 0)), contenu.getvalue(), zipfile.ZIP_DEFLATED, 9)
    print(SORTIE.stat().st_size, "octets")

if __name__ == "__main__":
    main(*sys.argv[1:])
