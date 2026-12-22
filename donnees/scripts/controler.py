"""Contrôles : structure, cohérence avec l'INSEE, voisinages. Usage : python3 scripts/controler.py"""
import json, statistics as st
from commun import *

base = json.loads((RACINE / "base.json").read_text())
A, P = base["attributs"], base["prenoms"]
err = []
lire = lambda f: list(csv.DictReader(open(RACINE / f, encoding="utf-8")))
pren, notes, stat, gra = lire("faits/prenoms.csv"), lire("notes/notes.csv"), lire("faits/statistiques_insee.csv"), lire("faits/graphies.csv")
noms = [p["n"] for p in P]
if len(set(map(cle, noms))) != len(noms): err.append("prénom en double")
if len(notes) != len(noms) * len(A): err.append("notes manquantes")
if any(not 0 <= int(n["note"]) <= 9 for n in notes): err.append("note hors de 0-9")
cles = [g["cle"] for g in gra]
if len(set(cles)) != len(cles): err.append("graphie rattachée à deux prénoms")
tot, avant1950 = defaultdict(int), defaultdict(int)
for s in stat:
    tot[s["prenom"]] += int(s["nombre"])
    if int(s["annee"]) < 1950: avant1950[s["prenom"]] += int(s["nombre"])
for p in pren:
    if tot[p["prenom"]] != int(p["total_1900_2025"]): err.append(f"total faux : {p['prenom']}")
saisi = {p["prenom"]: p["sexe_saisi"] for p in lire_prenoms()}
print("Sexe INSEE différent du sexe saisi :", [(p["n"], saisi[p["n"]], p["g"]) for p in P if saisi[p["n"]] != p["g"]])
print("\nCorrélation des anciennes estimations avec l'INSEE (171 prénoms du prototype) :")
v = {p["n"]: dict(zip(A, p["v"])) for p in P}
proto = [p for p in lire_prenoms() if p["lot"] == "prototype"]
for a in ("fre", "hau", "mar"):
    x, y = [p["j"][a] for p in proto], [v[p["prenom"]][a] for p in proto]
    print(f"  {a} {st.correlation(x, y):.2f}  plus gros écarts :", sorted(((p["prenom"], i, j) for p, i, j in zip(proto, x, y)), key=lambda t: -abs(t[1] - t[2]))[:8])
print("\nRétro élevé, mais moins de 5 % des naissances avant 1950 :", [n for n in noms if v[n]["ret"] >= 6 and avant1950[n] < .05 * tot[n]])
mu = [st.mean(p["v"][i] for p in P) for i in range(len(A))]
sd = [st.pstdev(p["v"][i] for p in P) for i in range(len(A))]
print("\nÉcart-type par attribut :", {a: round(s, 1) for a, s in zip(A, sd)})
Z = {p["n"]: [(x - m) / s for x, m, s in zip(p["v"], mu, sd)] for p in P}
d = lambda a, b: math.dist(Z[a], Z[b])
print("\nVoisins :")
for n in "Gaspard Jasper Louise Alba Naël Hortense Kevin Maé Solveig Pablo Marcel Nathalie".split():
    print(" ", n, "->", ", ".join(sorted((m for m in noms if m != n), key=lambda m: d(n, m))[:5]))
paires = sorted((d(a, b), a, b) for i, a in enumerate(noms) for b in noms[i + 1:])
print("\nPaires presque confondues :", [(a, b, round(x, 1)) for x, a, b in paires[:12]])
print("\nERREURS :" if err else "\nStructure : aucune erreur.", err or "")
raise SystemExit(bool(err))
