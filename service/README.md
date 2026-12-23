# Le service en ligne

Cloudflare Worker, https://name-finder.name-finder-jeu.workers.dev, publié par l'action « Service » à chaque changement sur `main`.

| Adresse | Rôle |
| --- | --- |
| `POST /partie` | enregistre une partie, ou remplace sa version précédente. Seulement depuis le site du jeu. |
| `POST /duo` | mode à deux : écrit la moitié d'un parent, rend celle de l'autre quand les deux ont fini. Voir [`duo.js`](duo.js). |
| `GET /appris?langue=fr` | ce que le jeu a appris des parties |

Format d'une partie : [`partie.js`](partie.js). Seuls les champs prévus sont gardés. L'adresse IP sert à limiter les abus (40 envois par minute) et n'est pas enregistrée.

## Apprendre des parties

L'action « Apprendre » relit les parties chaque heure, recalcule tout et met à jour la table `appris`. Le jeu la charge au démarrage ; sans réponse en 2 secondes, il joue avec les notes de départ.

Pour chaque réaction, on compare ce que le joueur a répondu à ce que ses autres réponses laissaient prévoir. L'écart, corrigé de la générosité du joueur, sert à trois choses : l'attrait du prénom, les paires de prénoms aimés ensemble, les notes de style. Il n'y a pas de seuil : chaque correction part de zéro et grandit avec le nombre de réactions concordantes. Tout est plafonné. Détail : [`../jeu/apprentissage.js`](../jeu/apprentissage.js).

Pour tout oublier : vider la table `appris`. Pour ignorer des parties : les retirer de `parties`, le prochain calcul repart de zéro.

Une question dont on change l'ordre ou le sens des réponses doit changer de code : les parties gardent le rang de la réponse.

    node --test service/tests/*.test.js
