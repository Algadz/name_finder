# name_finder

Un jeu qui aide des parents à trouver un prénom, à partir de questions sur leurs goûts.

| Dossier | Contenu |
| --- | --- |
| [`donnees/`](donnees/README.md) | la référence : prénoms, orthographes, statistiques par pays, grille d'attributs, notes |
| [`jeu/`](jeu/README.md) | le jeu : page web, moteur, tests |
| [`service/`](service/README.md) | le service en ligne (Cloudflare Worker) : reçoit les parties |
| [`base/`](base/README.md) | la base en ligne (Cloudflare D1) : tables, import des CSV, tests |

Jouer : https://algadz.github.io/name_finder/

Statistiques : INSEE (France), Office fédéral de la statistique (Suisse), Statistique Canada et Retraite Québec, et les organismes de 14 autres pays. Sources et licences : [`donnees/sources/`](donnees/sources/README.md).
