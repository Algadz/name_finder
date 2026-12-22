-- Statistiques annuelles regroupées : une ligne par graphie et par sexe au lieu d'une par année.
-- L'offre gratuite limite les lignes écrites par jour ; il en fallait environ 110 par prénom.
-- Lire une année : SELECT annees ->> '$."2025"' FROM naissances WHERE prenom = 'Gaspard'.
-- Lire la série : SELECT key AS annee, value AS nombre FROM naissances, json_each(annees) WHERE prenom = 'Gaspard'.
CREATE TABLE naissances (
  pays TEXT NOT NULL,
  prenom TEXT NOT NULL REFERENCES prenoms (prenom),
  cle_graphie TEXT NOT NULL,
  sexe TEXT NOT NULL CHECK (sexe IN ('f', 'm')),
  annees TEXT NOT NULL CHECK (json_valid(annees)),  -- {"1900":5,"1901":10}
  PRIMARY KEY (prenom, pays, cle_graphie, sexe)
) WITHOUT ROWID;

INSERT INTO naissances (pays, prenom, cle_graphie, sexe, annees)
SELECT pays, prenom, cle_graphie, sexe, json_group_object(annee, nombre)
FROM (SELECT * FROM statistiques ORDER BY prenom, pays, cle_graphie, sexe, annee)
GROUP BY prenom, pays, cle_graphie, sexe;

DROP TABLE statistiques;
