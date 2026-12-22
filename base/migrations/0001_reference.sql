-- Copie des CSV de donnees/. Ne jamais modifier ces tables à la main :
-- base/scripts/importer.py les réaligne sur GitHub.

CREATE TABLE prenoms (
  prenom TEXT PRIMARY KEY,
  cle TEXT NOT NULL,                       -- minuscules, sans accents
  sexe TEXT NOT NULL CHECK (sexe IN ('f', 'm', 'x')),
  total_1900_2025 INTEGER NOT NULL,
  moyenne_2023_2025 INTEGER NOT NULL,
  annee_pic INTEGER NOT NULL,
  part_1970_1999 REAL NOT NULL,
  part_filles_2016_2025 REAL,              -- vide si aucune naissance récente
  origine TEXT,
  origine_source TEXT,
  CHECK (origine IS NULL OR origine_source IS NOT NULL)
) WITHOUT ROWID;
-- L'unicité est contrôlée à l'import : ici, elle bloquerait un simple changement d'accent.
CREATE INDEX prenoms_cle ON prenoms (cle);

-- Orthographes qui se prononcent pareil dans la langue des parents.
CREATE TABLE graphies (
  cle TEXT PRIMARY KEY,                    -- une graphie n'appartient qu'à un prénom
  prenom TEXT NOT NULL REFERENCES prenoms (prenom),
  graphie TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('retenue', 'meme_son')),
  formes_insee TEXT,
  total_1900_2025 INTEGER NOT NULL,
  total_2023_2025 INTEGER NOT NULL
) WITHOUT ROWID;

CREATE TABLE statistiques (
  pays TEXT NOT NULL,
  prenom TEXT NOT NULL REFERENCES prenoms (prenom),
  cle_graphie TEXT NOT NULL,
  sexe TEXT NOT NULL CHECK (sexe IN ('f', 'm')),
  annee INTEGER NOT NULL,
  nombre INTEGER NOT NULL,
  PRIMARY KEY (prenom, pays, cle_graphie, sexe, annee)
) WITHOUT ROWID;

CREATE TABLE attributs (
  code TEXT PRIMARY KEY,
  nom TEXT NOT NULL,
  sens_0 TEXT NOT NULL,
  sens_9 TEXT NOT NULL,
  obtention TEXT NOT NULL,
  position INTEGER NOT NULL                -- ordre dans la grille
) WITHOUT ROWID;

CREATE TABLE notes (
  prenom TEXT NOT NULL REFERENCES prenoms (prenom),
  attribut TEXT NOT NULL REFERENCES attributs (code),
  culture TEXT NOT NULL,
  note INTEGER NOT NULL CHECK (note BETWEEN 0 AND 9),
  certitude REAL NOT NULL CHECK (certitude BETWEEN 0 AND 1),
  source TEXT NOT NULL,
  version INTEGER NOT NULL,
  PRIMARY KEY (prenom, attribut, culture)
) WITHOUT ROWID;

-- Prénoms différents mais apparentés (Gaspard et Jasper) : information, jamais un bonus de score.
CREATE TABLE liens (
  prenom_a TEXT NOT NULL REFERENCES prenoms (prenom),
  prenom_b TEXT NOT NULL REFERENCES prenoms (prenom),
  type TEXT NOT NULL,
  commentaire TEXT,
  source TEXT NOT NULL,
  PRIMARY KEY (prenom_a, prenom_b, type),
  CHECK (prenom_a <> prenom_b)
) WITHOUT ROWID;
