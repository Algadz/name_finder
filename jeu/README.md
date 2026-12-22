# Le jeu

Page statique, sans installation ni construction. GitHub Pages la publie depuis la racine de `main`.

| Fichier | Rôle |
| --- | --- |
| `../index.html` | la page |
| `appli.js`, `style.css` | affichage, boutons, retour en arrière |
| `textes.js` | textes de l'interface, pour la traduction |
| `sauvegarde.js` | partie gardée dans le navigateur et questions déjà posées, retrouvée même quand la base s'agrandit |
| `moteur.js` | réserve de questions par thème, duels et trios, choix des questions, apprentissage des goûts, classement, étape finale |
| `tests/` | tests du moteur |

Le jeu lit directement `donnees/base.json` et `donnees/notes/liens.csv` : une correction de la base arrive dans le jeu dès qu'elle est dans `main`.

La partie en cours reste dans le navigateur (localStorage). Rien n'est envoyé.

    python3 -m http.server          # puis http://localhost:8000
    node --test jeu/tests/*.test.js # tests
