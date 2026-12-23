-- Mode à deux : un salon par couple, supprimé au bout de 30 jours (service/duo.js).
--
-- Vie privée : ni nom de famille, ni prénoms de la fratrie ou à éviter (ils restent dans le lien d'invitation),
-- ni adresse IP, ni compte. Rien ne relie un salon aux lignes de la table parties.
CREATE TABLE duos (
  code TEXT PRIMARY KEY,                    -- tiré au hasard, dans le lien
  jour TEXT NOT NULL DEFAULT (date('now')),
  cle_a TEXT NOT NULL,                      -- clé de chaque parent : la seule façon d'écrire ou de lire sa moitié
  envoi_a INTEGER NOT NULL DEFAULT 0,
  contenu_a TEXT CHECK (json_valid(contenu_a)), -- vide tant que ce parent joue encore
  cle_b TEXT,
  envoi_b INTEGER NOT NULL DEFAULT 0,
  contenu_b TEXT CHECK (json_valid(contenu_b))
) WITHOUT ROWID;
