-- Suisse et Canada.

-- D'où viennent les statistiques, ce qu'elles mesurent et à partir de quel effectif elles sont publiées.
CREATE TABLE zones (
  code TEXT PRIMARY KEY,                   -- valeur de la colonne pays : FR, CH, CH-romande, CA, CA-QC
  nom TEXT NOT NULL,
  mesure TEXT NOT NULL CHECK (mesure IN ('naissances', 'habitants')),
  debut INTEGER NOT NULL,
  fin INTEGER NOT NULL,
  seuil TEXT NOT NULL,
  source TEXT NOT NULL,
  licence TEXT NOT NULL,
  adresse TEXT NOT NULL
) WITHOUT ROWID;

-- Personnes vivantes par année de naissance. Ce ne sont pas des naissances : table à part, pour ne jamais les additionner.
-- Une année absente est inconnue, pas nulle. CH contient déjà CH-romande.
CREATE TABLE habitants (
  pays TEXT NOT NULL,
  prenom TEXT NOT NULL REFERENCES prenoms (prenom),
  cle_graphie TEXT NOT NULL,
  sexe TEXT NOT NULL CHECK (sexe IN ('f', 'm')),
  annees TEXT NOT NULL CHECK (json_valid(annees)),
  PRIMARY KEY (prenom, pays, cle_graphie, sexe)
) WITHOUT ROWID;

-- La table naissances reçoit aussi CA et CA-QC (CA contient déjà CA-QC). Au Québec, "<5" veut dire de 1 à 4.

-- Un prénom absent du fichier INSEE a des chiffres français inconnus : ces colonnes acceptent maintenant le vide.
ALTER TABLE prenoms ADD COLUMN n1 INTEGER;
ALTER TABLE prenoms ADD COLUMN n2 INTEGER;
ALTER TABLE prenoms ADD COLUMN n3 INTEGER;
ALTER TABLE prenoms ADD COLUMN n4 REAL;
UPDATE prenoms SET n1 = total_1900_2025, n2 = moyenne_2023_2025, n3 = annee_pic, n4 = part_1970_1999;
ALTER TABLE prenoms DROP COLUMN total_1900_2025;
ALTER TABLE prenoms DROP COLUMN moyenne_2023_2025;
ALTER TABLE prenoms DROP COLUMN annee_pic;
ALTER TABLE prenoms DROP COLUMN part_1970_1999;
ALTER TABLE prenoms RENAME COLUMN n1 TO total_1900_2025;
ALTER TABLE prenoms RENAME COLUMN n2 TO moyenne_2023_2025;
ALTER TABLE prenoms RENAME COLUMN n3 TO annee_pic;
ALTER TABLE prenoms RENAME COLUMN n4 TO part_1970_1999;
