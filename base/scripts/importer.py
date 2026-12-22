"""Écrit le SQL qui aligne les tables de référence de D1 sur les CSV de donnees/.

Usage : python3 base/scripts/importer.py > import.sql
        python3 base/scripts/importer.py --compter   (nombre de lignes attendu par table, en JSON)

Le SQL peut être rejoué sans risque : seules les lignes nouvelles, changées ou retirées
sont écrites, pour rester sous les 100 000 écritures par jour de l'offre gratuite.
Les tables des parties ne sont jamais touchées.
"""
import csv
import json
import sys
from itertools import groupby
from pathlib import Path

DONNEES = Path(__file__).resolve().parents[2] / "donnees"
TAILLE_MAX = 40_000  # octets de données par instruction (D1 : 100 000 octets par instruction)

# table: (fichier, clé primaire, colonnes numériques, colonnes ajoutées)
# L'ordre compte : une table vient après celles qu'elle référence.
TABLES = {
    "zones": ("faits/zones.csv", ["code"], {"debut": int, "fin": int}, {}),
    "prenoms": ("faits/prenoms.csv", ["prenom"],
                {"total_1900_2025": int, "moyenne_2023_2025": int, "annee_pic": int,
                 "part_1970_1999": float, "part_filles_2016_2025": float}, {}),
    "attributs": ("notes/attributs.csv", ["code"], {}, {"position": lambda i: i}),
    "graphies": ("faits/graphies.csv", ["cle"],
                 {"total_1900_2025": int, "total_2023_2025": int}, {}),
    "naissances": ("faits/statistiques_insee.csv", ["prenom", "pays", "cle_graphie", "sexe"],
                   {"annee": int, "nombre": int}, {"pays": lambda i: "FR"}),
    "habitants": ("faits/habitants_suisse.csv", ["prenom", "pays", "cle_graphie", "sexe"], {}, {}),
    "usages": ("faits/usages_monde.csv", ["prenom"],
               {"total": int, "moyenne_recente": float, "annee_pic": int, "age_moyen": float}, {}),
    "notes": ("notes/notes.csv", ["prenom", "attribut", "culture"],
              {"note": int, "certitude": float, "version": int}, {}),
    "liens": ("notes/liens.csv", ["prenom_a", "prenom_b", "type"], {}, {}),
}
# Séries déjà regroupées, à ajouter à une table : autres pays où l'on compte aussi des naissances.
COMPLEMENTS = {"naissances": "faits/naissances_canada.csv"}


def lire_csv(fichier):
    with open(DONNEES / fichier, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def lire(table):
    fichier, cle, nombres, ajouts = TABLES[table]
    lignes = lire_csv(fichier)
    if not lignes:
        raise SystemExit(f"{fichier} est vide : import refusé, il viderait la table {table}")
    for i, l in enumerate(lignes):
        for c, v in l.items():
            l[c] = None if v == "" else nombres.get(c, str)(v)
        for c, f in ajouts.items():
            l[c] = f(i)
    if table == "naissances":
        lignes = regrouper_annees(lignes)
    if table == "habitants":
        lignes = lire_series(lignes)
    if table == "usages":
        lignes = regrouper_pays(lignes)
    if table in COMPLEMENTS:
        lignes += lire_series(lire_csv(COMPLEMENTS[table]))
    vues = {tuple(l[c] for c in cle) for l in lignes}
    if len(vues) != len(lignes):
        raise SystemExit(f"{fichier} : clé en double ({', '.join(cle)})")
    return sorted(lignes, key=lambda l: [l[c] for c in cle])


def regrouper_annees(lignes):
    """Une ligne par graphie et par sexe, avec toutes les années en JSON."""
    series = {}
    for l in lignes:
        serie = series.setdefault((l["pays"], l["prenom"], l["cle_graphie"], l["sexe"]), {})
        if l["annee"] in serie:
            raise SystemExit(f"statistiques_insee.csv : année en double ({l['cle_graphie']}, {l['annee']})")
        serie[l["annee"]] = l["nombre"]
    return [dict(zip(("pays", "prenom", "cle_graphie", "sexe"), k), annees=json.dumps(dict(sorted(v.items())), separators=(",", ":")))
            for k, v in series.items()]


def regrouper_pays(lignes):
    """Une ligne par prénom, avec tous les pays et les deux sexes en JSON."""
    prenoms = {}
    for l in lignes:
        prenoms.setdefault(l["prenom"], []).append([l[c] for c in ("pays", "sexe", "total", "moyenne_recente", "annee_pic", "age_moyen")])
    return [{"prenom": p, "pays_json": json.dumps(sorted(v, key=lambda u: u[:2]), separators=(",", ":"))} for p, v in prenoms.items()]


def lire_series(lignes):
    """« 1998:12 1999:<5 » devient {"1998":12,"1999":"<5"}. Une année absente est inconnue, pas nulle."""
    def annees(serie):
        paires = (t.split(":") for t in serie.split())
        return json.dumps({a: n if n == "<5" else int(n) for a, n in paires}, separators=(",", ":"))
    return [{**{c: l[c] for c in ("pays", "prenom", "cle_graphie", "sexe")}, "annees": annees(l["serie"])} for l in lignes]


def texte(v):
    return "'" + v.replace("'", "''") + "'"


def en_json(lignes):
    return texte(json.dumps([list(l.values()) for l in lignes], ensure_ascii=False, separators=(",", ":")))


def paquets(lignes, cle):
    """Découpe en paquets, sans séparer les lignes qui partagent la première colonne de la clé."""
    paquet, taille = [], 0
    for _, g in groupby(lignes, key=lambda l: l[cle[0]]):
        g = list(g)
        t = len(en_json(g).encode())
        if paquet and taille + t > TAILLE_MAX:
            yield paquet
            paquet, taille = [], 0
        paquet += g
        taille += t
    yield paquet


def ajouter(table, lignes):
    cle, cols = TABLES[table][1], list(lignes[0])
    autres = [c for c in cols if c not in cle]
    for p in paquets(lignes, cle):
        yield (f"INSERT INTO {table} ({', '.join(cols)}) "
               f"SELECT {', '.join(f'value ->> {i}' for i in range(len(cols)))} FROM json_each({en_json(p)}) WHERE true "
               f"ON CONFLICT ({', '.join(cle)}) DO UPDATE SET {', '.join(f'{c} = excluded.{c}' for c in autres)} "
               f"WHERE {' OR '.join(f'{table}.{c} IS NOT excluded.{c}' for c in autres)};")


def retirer(table, lignes):
    """Retire de D1 ce qui n'est plus dans le CSV."""
    cle = TABLES[table][1]
    tete, reste = cle[0], cle[1:]
    tetes = texte(json.dumps(sorted({l[tete] for l in lignes}), ensure_ascii=False, separators=(",", ":")))
    yield f"DELETE FROM {table} WHERE {tete} NOT IN (SELECT value FROM json_each({tetes}));"
    if not reste:
        return
    for p in paquets(lignes, cle):
        cles = [{c: l[c] for c in cle} for l in p]
        presents = texte(json.dumps(sorted({l[tete] for l in p}), ensure_ascii=False, separators=(",", ":")))
        yield (f"DELETE FROM {table} WHERE {tete} IN (SELECT value FROM json_each({presents})) "
               f"AND ({', '.join(cle)}) NOT IN "
               f"(SELECT {', '.join(f'value ->> {i}' for i in range(len(cle)))} FROM json_each({en_json(cles)}));")


def main():
    donnees = {t: lire(t) for t in TABLES}
    sql = []
    if len({l["cle"] for l in donnees["prenoms"]}) != len(donnees["prenoms"]):
        raise SystemExit("prenoms.csv : deux prénoms ont la même clé")
    # Ajouts des tables référencées vers les autres, retraits dans l'ordre inverse.
    for t in TABLES:
        sql += ajouter(t, donnees[t])
    for t in reversed(TABLES):
        sql += retirer(t, donnees[t])
    trop = max(len(s.encode()) for s in sql)
    if trop > 100_000:
        raise SystemExit(f"instruction trop longue pour D1 : {trop} octets")
    print("\n".join(sql))
    print({t: len(l) for t, l in donnees.items()}, f"{len(sql)} instructions, la plus longue {trop} octets", file=sys.stderr)


if __name__ == "__main__":
    if sys.argv[1:] == ["--compter"]:
        print(json.dumps({t: len(lire(t)) for t in TABLES}))
    else:
        main()
