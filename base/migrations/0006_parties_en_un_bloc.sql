-- Une partie = une ligne. Les tables de 0002 n'ont jamais servi et ne connaissaient ni les trios,
-- ni les réponses multiples, ni les raisons « longueur » et « orthographe ».
-- Le détail est en JSON : une seule écriture par envoi, et une nouvelle sorte de question ne demande pas de migration.
--
-- Vie privée : ni nom de famille, ni prénoms « déjà en tête », de la fratrie ou à éviter, ni adresse IP,
-- ni appareil, ni compte, ni heure. L'identifiant est tiré au hasard à chaque partie et ne relie pas deux parties.
DROP TABLE affichages;
DROP TABLE reponses;
DROP TABLE parties;

CREATE TABLE parties (
  id TEXT PRIMARY KEY,                      -- UUID aléatoire
  jour TEXT NOT NULL DEFAULT (date('now')), -- le jour suffit, pas l'heure
  envoi INTEGER NOT NULL,                   -- numéro de l'envoi : une version plus ancienne ne remplace pas la dernière
  langue TEXT NOT NULL,                     -- langue du jeu
  pays TEXT NOT NULL,                       -- pays choisi pour le jeu, pas la position du joueur
  genre TEXT NOT NULL CHECK (genre IN ('f', 'm', 'a')),
  version_moteur TEXT NOT NULL,
  version_base TEXT NOT NULL,
  contenu TEXT NOT NULL CHECK (json_valid(contenu)) -- format : service/partie.js
) WITHOUT ROWID;

-- Ce que le jeu a appris des parties, recalculé en entier à chaque fois. Une ligne par langue.
CREATE TABLE appris (
  langue TEXT PRIMARY KEY,
  parties INTEGER NOT NULL,                 -- nombre de parties utilisées
  signature TEXT NOT NULL,                  -- pour ne rien recalculer sans nouvelle partie
  contenu TEXT NOT NULL CHECK (json_valid(contenu))
) WITHOUT ROWID;
