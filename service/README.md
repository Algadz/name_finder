# Le service en ligne

Cloudflare Worker, https://name-finder.name-finder-jeu.workers.dev, publié par l'action « Service » à chaque changement sur `main`.

| Adresse | Rôle |
| --- | --- |
| `POST /partie` | enregistre une partie, ou remplace sa version précédente. Seulement depuis le site du jeu. |
| `GET /appris?langue=fr` | ce que le jeu a appris des parties |

Format d'une partie : [`partie.js`](partie.js). Seuls les champs prévus sont gardés. L'adresse IP sert à limiter les abus (40 envois par minute) et n'est pas enregistrée.

Une question dont on change l'ordre ou le sens des réponses doit changer de code : les parties gardent le rang de la réponse.

    node --test service/tests/*.test.js
