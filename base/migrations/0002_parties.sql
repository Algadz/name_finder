-- Parties des joueurs. Ces tables n'existent que dans D1 et l'import n'y touche jamais.
--
-- Vie privée : ni nom de famille, ni prénoms « déjà en tête », ni adresse IP, ni appareil,
-- ni compte. L'identifiant est tiré au hasard à chaque partie et ne relie pas deux parties.
-- Pas de clé étrangère vers prenoms : retirer un prénom ne doit pas effacer l'historique.

CREATE TABLE parties (
  id TEXT PRIMARY KEY,                     -- UUID aléatoire
  jour TEXT NOT NULL DEFAULT (date('now')), -- le jour suffit, pas l'heure
  langue TEXT NOT NULL,
  pays TEXT NOT NULL,                      -- pays choisi pour le jeu, pas la position du joueur
  sexe_cherche TEXT NOT NULL CHECK (sexe_cherche IN ('f', 'm', 'a')),
  langues_exigees TEXT NOT NULL DEFAULT '', -- 'en', 'de' ou 'de,en'
  version_moteur TEXT NOT NULL,
  version_base TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE reponses (
  partie TEXT NOT NULL REFERENCES parties (id) ON DELETE CASCADE,
  ordre INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('situation', 'duel', 'reaction')),
  question TEXT,                           -- code de la question, pour une situation
  prenom_a TEXT,
  prenom_b TEXT,                           -- pour un duel seulement
  choix TEXT NOT NULL,
  PRIMARY KEY (partie, ordre),
  CHECK (CASE type
    WHEN 'situation' THEN question IS NOT NULL AND prenom_a IS NULL AND prenom_b IS NULL
    WHEN 'duel' THEN prenom_a IS NOT NULL AND prenom_b IS NOT NULL
    ELSE prenom_a IS NOT NULL AND prenom_b IS NULL END)
) WITHOUT ROWID;

-- Prénoms montrés dans les listes finales. Sans réaction, le prénom a été ignoré.
CREATE TABLE affichages (
  partie TEXT NOT NULL REFERENCES parties (id) ON DELETE CASCADE,
  liste INTEGER NOT NULL,                  -- 1 pour la première liste, 2 après affinage, etc.
  position INTEGER NOT NULL,
  prenom TEXT NOT NULL,
  surprise INTEGER NOT NULL DEFAULT 0 CHECK (surprise IN (0, 1)),
  reaction TEXT CHECK (reaction IN ('aime', 'presque', 'non')),
  raison TEXT CHECK (raison IN ('son', 'style', 'trop_donne', 'connu')),
  PRIMARY KEY (partie, liste, position),
  CHECK (raison IS NULL OR reaction = 'presque')
) WITHOUT ROWID;
