"""Télécharge les prénoms du recensement brésilien de 2022 (IBGE, « Nomes no Brasil ») dans sources/bresil.csv.

À relancer seulement pour une nouvelle édition. Usage : python3 scripts/extraire_bresil.py
Colonnes : prénom sans accents, habitants nés de 2010 à 2019, puis de 2020 à 2022, part de filles parmi tous les habitants.
Le service ne croise pas la décennie et le sexe : la part de filles n'est connue que pour les prénoms portés par
20 000 personnes ou plus du même sexe. Une valeur absente est inconnue, pas nulle.
"""
import csv, json, time, urllib.request
from collections import defaultdict
from pathlib import Path

SORTIE = Path(__file__).resolve().parent.parent / "sources" / "bresil.csv"
ADRESSE = "https://servicodados.ibge.gov.br/api/v3/nomes/2022/localidade/0/ranking/nome"

def classement(**filtre):
    page, pages = 1, 1
    while page <= pages:
        with urllib.request.urlopen(ADRESSE + "?" + "&".join(f"{k}={v}" for k, v in {**filtre, "page": page}.items())) as r:
            d = json.load(r)
        pages = d["totalPages"]
        yield from ((x["nome"].lower(), int(x["frequencia"])) for x in d["items"])
        page += 1
        time.sleep(.2)

def ecrire(decennies, sexes):
    """decennies : {2010: {nom: nombre}, 2020: ...} ; sexes : {"f": {nom: nombre}, "m": ...}"""
    with open(SORTIE, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["prenom", "nes_2010_2019", "nes_2020_2022", "part_filles"])
        for nom in sorted(set(decennies[2010]) | set(decennies[2020])):
            a, b = (sexes[s].get(nom, 0) for s in "fm")
            w.writerow([nom, decennies[2010].get(nom, ""), decennies[2020].get(nom, ""), round(a / (a + b), 3) if a + b else ""])

if __name__ == "__main__":
    ecrire({d: dict(classement(decada=d)) for d in (2010, 2020)}, {s: dict(classement(sexo=s.upper())) for s in "fm"})
