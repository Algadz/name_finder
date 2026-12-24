# Le jeu

Page statique, sans installation ni construction. GitHub Pages la publie depuis la racine de `main`.

| Fichier | Rôle |
| --- | --- |
| `../index.html` | la page |
| `appli.js`, `style.css` | affichage, boutons, retour en arrière |
| `cigogne.js` | la cigogne : dessin, mouvements, réactions ; ses répliques sont dans `langues/` (`cigogne`), ses réflexions viennent de `reflexion()` dans `moteur.js` |
| `langue.js` | choix de la langue (`?lang=en`, menu, navigateur) et traduction de la page |
| `base-langue.js` | prénoms, fréquences et orthographes propres à chaque langue |
| `langues/` | tous les textes, un fichier par langue : français, anglais, espagnol, allemand, portugais, italien |
| `sauvegarde.js` | partie gardée dans le navigateur et questions déjà posées, retrouvée même quand la base s'agrandit |
| `moteur.js` | réserve de questions par thème, duels et trios, choix des questions, apprentissage des goûts, classement, première liste contrastée, miroir des goûts, étape finale |
| `envoi.js` | enregistrement anonyme de la partie, vers [`../service/`](../service/README.md) |
| `apprentissage.js` | ce que les parties enregistrées apprennent au moteur |
| `duo.js` | mode à deux : accords, prénoms pour les deux, analyse, vétos, duels communs, lien d'invitation |
| `duo-ecran.js` | mode à deux : écrans |
| `salon.js` | mode à deux : échanges avec l'autre téléphone, par [`../service/duo.js`](../service/duo.js) |
| `image.js` | image des prénoms retenus, à envoyer aux proches ; le nom du jeu vient du titre de la page et l'adresse vient du site : rien à changer ici s'ils changent |
| `tests/` | tests du moteur |

## La cigogne

Elle est douce et sûre d'elle : chaque réponse lui apprend quelque chose, elle ne boude pas et ne s'excuse jamais (un test le vérifie). Avant un prénom, elle montre ceux entre lesquels elle hésite : ce sont de vrais prénoms, les mieux classés du moment. Toucher la scène abrège. Après « Retour », elle n'attend pas.

## Ajouter ou corriger un texte

Les fichiers de `langues/` ont tous les mêmes clés ; les tests signalent un oubli. Le français de l'accueil est dans `../index.html` (attributs `data-t`), celui du reste dans `langues/fr.js`. Une question a son texte dans `langues/`, et ses effets dans `moteur.js`, avec les réponses dans le même ordre. Pour une nouvelle langue : copier `langues/en.js`, le traduire, puis l'ajouter à `LANGUES` dans `langues/commun.js`.

`base-langue.js` adapte la base à la langue, avec `donnees/langues/<langue>.json` : niveau de fréquence dans un pays de référence (France, États-Unis, Espagne, Allemagne, Brésil, Italie), orthographe locale (Lucía, Leonor), sexe, et prénoms masqués en français mais faciles ailleurs. La mode et les années 80-90 ne sont connues que pour la France : les autres langues n'en parlent pas. `n` identifie un prénom dans toutes les langues, `nom` est ce qu'on affiche. Un prénom masqué (`cache`) reste connu du moteur, pour le mode à deux.

Le jeu lit directement `donnees/base.json` et `donnees/notes/liens.csv` : une correction de la base arrive dans le jeu dès qu'elle est dans `main`.

L'origine et le sens d'un prénom viennent de `donnees/origines/<langue>.json`. Le jeu marche sans ce fichier, et n'affiche rien pour un prénom qui n'y est pas.

La partie en cours est gardée dans le navigateur (localStorage). Ses réponses et réactions sont aussi envoyées au service, sans rien de personnel, seulement depuis le site publié : les essais en local n'envoient rien.

    python3 -m http.server          # puis http://localhost:8000
    node --test jeu/tests/*.test.js # tests
