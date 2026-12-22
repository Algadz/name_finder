# Base de prénoms, version 6

3 742 prénoms notés sur 30 attributs, de 0 à 9. 3 165 sont proposés dans le jeu (1 502 filles, 1 460 garçons, 203 mixtes), les autres restent dans la base seulement.

| Fichier | Contenu | Nature |
| --- | --- | --- |
| `faits/prenoms.csv` | prénom, sexe, naissances, année du pic | calculé depuis l'INSEE |
| `faits/graphies.csv` | orthographes de même son, avec leurs effectifs | effectifs INSEE, regroupement jugé |
| `faits/statistiques_insee.csv` | naissances par graphie, sexe et année, 1900-2025 | INSEE |
| `faits/habitants_suisse.csv` | habitants fin 2025 par année de naissance, Suisse et Suisse romande | OFS |
| `faits/naissances_canada.csv` | naissances par année, Canada et Québec | Statistique Canada, Retraite Québec |
| `faits/usages_monde.csv` | total, moyenne récente et année du pic dans 17 autres zones : États-Unis, Royaume-Uni (3), Irlande, Autriche, Munich, Pologne, Norvège, Suède, Finlande, Chili, Espagne, Australie (2), Tchéquie, Argentine | organismes cités dans `zones.csv` |
| `faits/zones.csv` | pour chaque zone : mesure, période, seuil, source, licence | organismes cités |
| `notes/attributs.csv` | définition des 30 attributs | grille |
| `notes/notes.csv` | une ligne par prénom et par attribut, avec certitude et source | 24 attributs estimés par IA, 6 calculés |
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
- **Désuet** : part des naissances d'avant 1970, multipliée par la rareté actuelle. Euphrasie ou Odile ont 9 et 8 ; Louise et Suzanne, revenues, restent basses. Distinct de « Rétro », qui décrit le parfum du prénom.
- **Origine perçue en France** : les notes d'origine de `sources/` décrivent la provenance. À la construction, plus un prénom a été donné en France avant 2006 (de 100 à 100 000 naissances, échelle logarithmique), plus « Français » monte (jusqu'à 5 au moins) et plus les autres origines baissent (jusqu'à moitié). Même règle pour toutes les origines ; source `estimation_ia_ajustee_insee` dans `notes.csv`.
- **Part de filles** (`filles` dans `base.json`) : pour les prénoms mixtes, 2016-2025. Le jeu ne propose pas un prénom mixte sous 7,5 % pour le genre cherché.
- **Certitude** : fixée par règle, selon l'attribut, avec 0,1 de moins sous 5 000 naissances depuis 1900. Elle n'est pas mesurée.
- **Entrée dans la base** : au moins 50 naissances en France depuis 1900, ou bien, de 2016 à 2025, au moins 100 enfants en Suisse, 20 en Suisse romande, 300 au Canada ou 50 au Québec. Choix à la main, pour varier styles, origines et raretés. La plupart des prénoms typiques des années 1930-1980 et presque plus donnés sont laissés de côté.
- **Entrée par un autre pays** : au moins 1 naissance sur 10 000 sur les dix dernières années publiées (et 20 naissances) dans une zone, ou 900 habitants en Finlande ou en Espagne. `monde.txt` est un choix à la main au-dessus de ce seuil. `monde_2.txt` ajoute tous ceux qui manquaient au-dessus de 2,5 naissances sur 10 000, ou de 300 naissances en France de 2016 à 2025. Restent dehors environ 1200 orthographes entre 1 et 2,5 sur 10 000, les composés à trait d'union (Ella-Rose) et Syed et Syeda, qui sont des titres.
- **Dans le jeu** : un prénom de `monde.txt` ou `monde_2.txt` n'est écrit dans `base.json` que si « Facile à épeler » vaut au moins 6, ou s'il compte au moins 20 naissances par an en France. Krzysztof ou Caoimhe restent donc dans la base sans être proposés.
- **Version** : dans `notes.csv`, 1 pour les 369 premiers prénoms, 2 pour l'élargissement du 22/12/2026, 3 pour les 305 prénoms venus de Suisse et du Canada, 5 pour les 974 prénoms des autres pays, 6 pour les 674 suivants.
- **Autres pays** : fréquence, tendance, « marqué 1970-1999 » et mixité restent calculés sur la France. Seule exception : sous 100 naissances en France depuis 1900, le sexe et la mixité se lisent en Suisse et au Canada, ou à défaut dans les autres pays. La Finlande et l'Espagne comptent des habitants, sans année de naissance. L'Argentine compte aussi les deuxièmes prénoms et ne publie pas le sexe, déduit des autres listes. La Nouvelle-Galles du Sud, la Tchéquie et, depuis 2018, l'Australie-Méridionale ne publient que les 100 premiers prénoms : la part d'un prénom y est rapportée à une couverture estimée (`COUVERTURE` dans `construire.py`). Les zones ne s'additionnent pas : la Suisse compte des habitants, le Canada des naissances.
- **Inconnu** : un prénom ou une année absents d'un fichier sont sous le seuil de publication, donc laissés vides et non mis à zéro. Au Québec, `<5` veut dire de 1 à 4.
- **Plus donné ailleurs** (`ailleurs` dans `base.json`) : prénom à moins de 50 naissances par an en France, dont la part dans une autre zone est au moins 5 fois plus grande (trois dernières années publiées ; part des habitants en Finlande et en Espagne). La Suisse et le Canada gardent la priorité, sauf si un autre pays le donne 3 fois plus.

## Limites

- Les notes estimées n'ont pas encore été comparées à des notes humaines.
- `origine` est vide : aucune étymologie n'est inscrite sans source.
- Effectifs INSEE arrondis au multiple de 5 ; les prénoms très rares sont incomplets.
- Les fichiers canadiens n'ont pas d'accents. Le total canadien contient des valeurs tirées au hasard de 1 à 4 pour les petits effectifs du Québec. L'année 2025 y est provisoire.
- États-Unis jusqu'en 2017, Chili jusqu'en 2021, Suède jusqu'en 2022, Espagne au 1er janvier 2022 : éditions les plus récentes accessibles. L'Allemagne se limite à la ville de Munich, qui ne représente pas le pays.
- Pas encore importés : Belgique, Nouvelle-Zélande, Italie, Australie, Brésil, Argentine, Tchéquie.
- La Suisse compte les habitants actuels, y compris ceux nés à l'étranger, sans les personnes décédées ou parties.

Sources et licences : [`sources/README.md`](sources/README.md).
