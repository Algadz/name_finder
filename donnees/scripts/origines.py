"""Origine et sens des prénoms : lit sources/sens_prenoms.txt et sources/origines.txt, écrit origines/<langue>.json pour le jeu."""
import json
import re
from urllib.parse import quote
from commun import *

LANGUES = ("en", "fr", "es", "de", "pt", "it")  # ordre des colonnes de sens_prenoms.txt
GUILLEMETS = {"en": "“”", "fr": ("«\u00a0", "\u00a0»"), "es": "«»", "de": "„“", "pt": "“”", "it": "«»"}
LICENCE = "Wiktionary et Wiktionnaire, CC BY-SA 4.0, résumé et traduit"

def lignes(fichier):
    return [l for l in (SRC / fichier).read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]

def adresse(page):
    """« fr:Malo » → la page du Wiktionnaire, « Malo » → celle du Wiktionary anglais."""
    site, titre = ("fr", page[3:]) if page.startswith("fr:") else ("en", page)
    return f"https://{site}.wiktionary.org/wiki/{quote(titre.replace(' ', '_'), safe='/:')}"

def lire_sens():
    r = {}
    for l in lignes("sens_prenoms.txt"):
        cle_sens, origine, certitude, page, *textes = l.split("|")
        if cle_sens in r or len(textes) != len(LANGUES) or not origine or not page or certitude not in ("s", "p"):
            raise SystemExit(f"sens_prenoms : ligne à corriger : {l}")
        if any(textes) and not all(textes) or len({t.startswith("~") for t in textes}) > 1:
            raise SystemExit(f"sens_prenoms : texte manquant dans une langue, ou « ~ » pas partout : {cle_sens}")
        r[cle_sens] = origine, certitude, page, dict(zip(LANGUES, textes))
    return r

def lire_origines(noms):
    """{prénom: origine, probable, textes par langue, source du sens, page du prénom}"""
    sens, r, utiles = lire_sens(), {}, set()
    for l in lignes("origines.txt"):
        cle_sens, prenoms = l.split(": ", 1)
        if cle_sens not in sens:
            raise SystemExit(f"origines : sens inconnu {cle_sens}")
        utiles.add(cle_sens)
        origine, certitude, page, textes = sens[cle_sens]
        for x in prenoms.split(", "):
            nom, doute, sienne = re.fullmatch(r"([^?<]+)(\?)?(?:<(.+)>)?", x).groups()
            if nom not in noms or nom in r:
                raise SystemExit(f"origines : prénom inconnu ou en double : {nom}")
            sienne = sienne or nom
            r[nom] = dict(origine=origine, probable=certitude == "p" or bool(doute), textes=textes,
                          source=adresse(sienne if page == "=" else page), page_prenom=adresse(sienne))
    if inutiles := set(sens) - utiles:
        raise SystemExit(f"sens_prenoms : sens sans prénom {sorted(inutiles)}")
    return r

def afficher(texte, langue):
    """Une traduction est entre guillemets, une explication (« ~ ») ne l'est pas."""
    if not texte or texte.startswith("~"):
        return texte.removeprefix("~")
    ouvrant, fermant = GUILLEMETS[langue]
    return f"{ouvrant}{texte}{fermant}"

def ecrire_origines(origines):
    """Dans chaque fichier : prénom → [code de la langue d'origine, sens, adresse de la source, 1 si ce n'est que probable]"""
    (RACINE / "origines").mkdir(exist_ok=True)
    for x in LANGUES:
        fiches = {n: [o["origine"], afficher(o["textes"][x], x), o["source"], *([1] if o["probable"] else [])]
                  for n, o in sorted(origines.items(), key=lambda no: cle(no[0]))}
        corps = ",\n".join(f"{json.dumps(n, ensure_ascii=False)}:{json.dumps(f, ensure_ascii=False, separators=(',', ':'))}" for n, f in fiches.items())
        (RACINE / "origines" / f"{x}.json").write_text(f'{{"licence":{json.dumps(LICENCE, ensure_ascii=False)},"prenoms":{{\n{corps}\n}}}}\n', encoding="utf-8")

def resume_origine(o):
    """Les deux colonnes de faits/prenoms.csv : « he, « grâce » » et l'adresse de la source, vides si rien n'est connu."""
    if not o:
        return "", ""
    return ", ".join(filter(None, (o["origine"] + (" (probable)" if o["probable"] else ""), afficher(o["textes"]["fr"], "fr")))), o["source"]
