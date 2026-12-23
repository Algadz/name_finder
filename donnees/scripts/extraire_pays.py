"""Réduit les fichiers officiels suisses et canadiens aux colonnes utiles, dans sources/pays_ch_ca.zip.

À relancer seulement pour une nouvelle édition. Les liens des fichiers sont dans sources/README.md.
Usage : python3 scripts/extraire_pays.py garcons.xlsx filles.xlsx 17100147.csv quebec_garcons.csv quebec_filles.csv
Demande openpyxl. Une ligne par zone, sexe et prénom ; serie = « 1998:12 1999:<5 ». Une année absente est inconnue, pas nulle.
"""
import csv, io, sys, zipfile
from collections import defaultdict
from pathlib import Path

import openpyxl

SORTIE = Path(__file__).resolve().parent.parent / "sources" / "pays_ch_ca.zip"
FEUILLES = {"Suisse": "CH", "Région linguistique française": "CH-romande", "Région linguistique italienne": "CH-it"}

def suisse(fichier, sexe):
    wb = openpyxl.load_workbook(fichier, read_only=True)
    for feuille, zone in FEUILLES.items():
        entete = None
        for l in wb[feuille].iter_rows(values_only=True):
            if entete is None:
                if l[0] == "firstname":
                    entete = l
                continue
            if l[0]:
                yield zone, sexe, l[0], [(int(k[2:]), n) for k, n in zip(entete[2:], l[2:]) if n is not None]

def canada(fichier):
    series = defaultdict(list)
    with open(fichier, encoding="utf-8-sig", newline="") as f:
        lignes = csv.reader(f, delimiter=";")
        e = next(lignes)
        an, sexe, nom, ind, val = map(e.index, ("PÉRIODE DE RÉFÉRENCE", "Sexe à la naissance", "Prénom à la naissance", "Indicateur", "VALEUR"))
        for l in lignes:
            if l[ind] == "Fréquence" and l[val]:
                series[{"Masculin": "m", "Féminin": "f"}[l[sexe]], l[nom]].append((int(l[an]), int(float(l[val]))))
    for (s, nom), serie in series.items():
        yield "CA", s, nom, serie

def quebec(fichier, sexe):
    with open(fichier, encoding="utf-8-sig", newline="") as f:
        for l in csv.DictReader(f):
            nom = l.pop("PRENOMS")
            yield "CA-QC", sexe, nom, [(int(k[2:]), n if n == "<5" else int(n)) for k, n in l.items() if n and n != "."]

def main(garcons, filles, statcan, qc_garcons, qc_filles):
    lignes = [*suisse(garcons, "m"), *suisse(filles, "f"), *canada(statcan), *quebec(qc_garcons, "m"), *quebec(qc_filles, "f")]
    t = io.StringIO()
    w = csv.writer(t, lineterminator="\n")
    w.writerow(["zone", "sexe", "prenom", "serie"])
    for zone, sexe, nom, serie in sorted(lignes, key=lambda l: l[:3]):
        if serie:
            w.writerow([zone, sexe, nom, " ".join(f"{a}:{n}" for a, n in sorted(serie))])
    with zipfile.ZipFile(SORTIE, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.writestr(zipfile.ZipInfo("pays_ch_ca.csv", (2026, 12, 22, 0, 0, 0)), t.getvalue(), zipfile.ZIP_DEFLATED, 9)
    print(len(lignes), "séries,", SORTIE.stat().st_size, "octets")

if __name__ == "__main__":
    main(*sys.argv[1:])
