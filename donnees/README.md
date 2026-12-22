# Base de prénoms, version 2

1 789 prénoms (854 filles, 843 garçons, 92 mixtes) notés sur 29 attributs, de 0 à 9.

| Fichier | Contenu | Nature |
| --- | --- | --- |
| `faits/prenoms.csv` | prénom, sexe, naissances, année du pic | calculé depuis l'INSEE |
| `faits/graphies.csv` | orthographes de même son, avec leurs effectifs | effectifs INSEE, regroupement jugé |
| `faits/statistiques_insee.csv` | naissances par graphie, sexe et année, 1900-2025 | INSEE |
| `notes/attributs.csv` | définition des 29 attributs | grille |
| `notes/notes.csv` | une ligne par prénom et par attribut, avec certitude et source | 24 attributs estimés par IA, 5 calculés |
| `notes/liens.csv` | même origine, dérivé, féminin et masculin | de mémoire, à vérifier |
| `relecture.csv` | tout sur une ligne par prénom, pour relire | vue générée |
| `base.json` | version compacte pour le jeu | vue générée |

Pour corriger une note, modifier `sources/`, puis lancer :

    python3 scripts/construire.py
    python3 scripts/controler.py

## Règles

- **Graphies** : même son en français = un seul prénom (Margaux et Margot). Les effectifs sont additionnés. Un masculin et un féminin de même son (Gabriel, Gabrielle) restent séparés.
- **Accents** : l'INSEE les note irrégulièrement, les formes sont donc réunies sans tenir compte des accents.
- **Sexe** : mixte si le sexe minoritaire atteint 7,5 % des naissances de 2016 à 2025 (de 1900 à 2025 s'il y a moins de 100 naissances récentes).
- **Fréquence** : naissances annuelles moyennes 2023-2025, échelle logarithmique (0 = 10 ou moins, 9 = 3 000 ou plus).
- **En hausse** : part des naissances 2023-2025 comparée à 2015-2017, amortie pour les petits effectifs. Entre 4 et 5 = stable.
- **Marqué 1970-1999** : part des naissances de cette période, pondérée par l'ampleur du pic.
- **Mixité** : part du sexe minoritaire, 9 à partir de 30 %.
- **Certitude** : fixée par règle, selon l'attribut, avec 0,1 de moins sous 5 000 naissances depuis 1900. Elle n'est pas mesurée.
- **Entrée dans la base** : au moins 50 naissances depuis 1900. Choix à la main, pour varier styles, origines et raretés. La plupart des prénoms typiques des années 1930-1980 et presque plus donnés sont laissés de côté.
- **Version** : dans `notes.csv`, 1 pour les 369 premiers prénoms, 2 pour l'élargissement du 22/12/2026.

## Limites

- Les notes estimées n'ont pas encore été comparées à des notes humaines.
- `origine` est vide : aucune étymologie n'est inscrite sans source.
- Effectifs INSEE arrondis au multiple de 5 ; les prénoms très rares sont incomplets.

Source : INSEE, Fichier des prénoms, édition 2025, Licence Ouverte 2.0.
