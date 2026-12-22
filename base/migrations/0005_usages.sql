-- Usage dans les autres pays : une seule ligne par prénom, pour rester sous la limite d'écritures quotidienne de l'offre gratuite.
-- pays_json : [[pays, sexe, total, moyenne_recente, annee_pic, age_moyen], ...], pays renvoie à zones.code.
-- total compte des naissances ou des habitants selon zones.mesure : ne pas les additionner. Un pays absent est inconnu, pas nul.
-- Lire un pays : SELECT value FROM usages, json_each(pays_json) WHERE prenom = 'Aoife' AND value ->> 0 = 'IE'.
CREATE TABLE usages (
  prenom TEXT PRIMARY KEY REFERENCES prenoms (prenom),
  pays_json TEXT NOT NULL CHECK (json_valid(pays_json))
) WITHOUT ROWID;
