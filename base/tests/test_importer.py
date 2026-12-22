"""Vérifie que l'import aligne la base sur les CSV, sans écriture inutile et sans toucher aux parties."""
import csv
import io
import shutil
import sqlite3
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "base/scripts"))
import importer


class TestImport(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        importer.DONNEES = Path(self.tmp.name)
        for d in ("faits", "notes"):
            shutil.copytree(RACINE / "donnees" / d, importer.DONNEES / d)
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("PRAGMA foreign_keys = ON")
        for m in sorted((RACINE / "base/migrations").glob("*.sql")):
            self.db.executescript(m.read_text(encoding="utf-8"))
        self.importer()

    def importer(self):
        """Lance l'import et renvoie le nombre de lignes écrites."""
        sql, avant = io.StringIO(), self.db.total_changes
        with redirect_stdout(sql), redirect_stderr(io.StringIO()):
            importer.main()
        self.db.executescript(sql.getvalue())
        return self.db.total_changes - avant

    def modifier(self, fichier, f):
        p = importer.DONNEES / fichier
        with open(p, encoding="utf-8", newline="") as h:
            lignes = list(csv.DictReader(h))
        cols = list(lignes[0])
        lignes = [l for l in map(f, lignes) if l]
        with open(p, "w", encoding="utf-8", newline="") as h:
            w = csv.DictWriter(h, cols)
            w.writeheader()
            w.writerows(lignes)

    def remplacer_prenom(self, ancien, nouveau):
        def f(l):
            for c in ("prenom", "prenom_a", "prenom_b"):
                if l.get(c) == ancien:
                    if nouveau is None:
                        return None
                    l[c] = nouveau
            return l
        for t in importer.TABLES.values():
            self.modifier(t[0], f)

    def un(self, sql, *p):
        return self.db.execute(sql, p).fetchone()[0]

    def test_contenu_identique_aux_csv(self):
        for table in importer.TABLES:
            attendu = importer.lire(table)
            cols = list(attendu[0])
            lu = self.db.execute(f"SELECT {', '.join(cols)} FROM {table}").fetchall()
            self.assertEqual(set(lu), {tuple(l.values()) for l in attendu}, table)
            self.assertEqual(len(lu), len(attendu))

    def test_rejouer_n_ecrit_rien(self):
        self.assertEqual(self.importer(), 0)

    def test_migration_des_statistiques_annuelles(self):
        """Les lignes annuelles déjà en ligne donnent exactement ce que l'import écrirait."""
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        m = sorted((RACINE / "base/migrations").glob("*.sql"))
        for f in m[:2]:
            db.executescript(f.read_text(encoding="utf-8"))
        with open(importer.DONNEES / "faits/statistiques_insee.csv", encoding="utf-8", newline="") as f:
            db.executemany("INSERT INTO statistiques VALUES ('FR', :prenom, :cle_graphie, :sexe, :annee, :nombre)", csv.DictReader(f))
        db.executescript(m[2].read_text(encoding="utf-8"))
        self.assertEqual(set(db.execute("SELECT pays, prenom, cle_graphie, sexe, annees FROM naissances")),
                         set(self.db.execute("SELECT pays, prenom, cle_graphie, sexe, annees FROM naissances")))

    def test_une_note_corrigee_ecrit_une_ligne(self):
        def f(l):
            if (l["prenom"], l["attribut"]) == ("Gaspard", "ret"):
                l["note"] = "1"
            return l
        self.modifier("notes/notes.csv", f)
        self.assertEqual(self.importer(), 1)
        self.assertEqual(self.un("SELECT note FROM notes WHERE prenom = 'Gaspard' AND attribut = 'ret'"), 1)

    def test_retirer_un_prenom_garde_les_parties(self):
        self.db.execute("INSERT INTO parties (id, langue, pays, sexe_cherche, version_moteur, version_base) VALUES ('p', 'fr', 'FR', 'm', '1', '1')")
        self.db.execute("INSERT INTO affichages (partie, liste, position, prenom, reaction) VALUES ('p', 1, 1, 'Gaspard', 'aime')")
        self.remplacer_prenom("Gaspard", None)
        self.importer()
        for t in ("prenoms", "graphies", "naissances", "notes"):
            self.assertEqual(self.un(f"SELECT count(*) FROM {t} WHERE prenom = 'Gaspard'"), 0, t)
        self.assertEqual(self.un("SELECT count(*) FROM affichages"), 1)

    def test_changer_un_accent(self):
        self.remplacer_prenom("Gaspard", "Gáspard")
        self.importer()
        self.assertEqual(self.un("SELECT prenom FROM prenoms WHERE cle = 'gaspard'"), "Gáspard")
        self.assertEqual(self.un("SELECT count(*) FROM prenoms"), len(importer.lire("prenoms")))
        self.assertEqual(self.importer(), 0)

    def test_fichier_vide_refuse(self):
        self.modifier("notes/liens.csv", lambda l: None)
        with self.assertRaises(SystemExit):
            self.importer()


if __name__ == "__main__":
    unittest.main()
