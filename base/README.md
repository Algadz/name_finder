# Base en ligne (Cloudflare D1)

Base `name-finder`. Elle contient deux sortes de tables :

- **Référence** : `zones`, `prenoms`, `graphies`, `naissances`, `habitants`, `usages`, `attributs`, `notes`, `liens`. Copie des CSV de `donnees/`, à ne jamais modifier à la main.
- **Parties** : `parties` (une ligne par partie, détail en JSON) et `appris` (ce que le jeu en déduit). Elles n'existent que dans D1 et l'import n'y touche pas.

## Mettre à jour

À chaque changement de `donnees/` ou de l'import sur `main`, GitHub contrôle les données. D1 est mis à jour la nuit suivante, peu après minuit UTC, ou tout de suite en lançant l'action « Base de données » à la main. Les tables et le service sont publiés par l'action « Service ». Il faut un secret dans le dépôt : `CLOUDFLARE_API_TOKEN` ou `TOKENNAMEFINDER` (droits Compte > D1 > Modifier et Workers Scripts > Modifier). `CLOUDFLARE_ACCOUNT_ID` est facultatif : sans lui, le compte est retrouvé à partir de la clé.

À la main, après `npm ci` :

    npm run base:local      # base d'essai sur l'ordinateur
    npm run base:enligne    # vraie base
    npm test

L'import n'écrit que les différences. L'offre gratuite permet 100 000 lignes écrites par jour. Un nouveau prénom en demande environ 36, dont 30 notes : jusqu'à 2 500 nouveaux prénoms par jour, modifications comprises. Les naissances annuelles sont regroupées en une ligne par graphie et par sexe (colonne JSON `annees`).

La table `usages` résume les 17 autres zones en une ligne par prénom, pour économiser les écritures.

La colonne `pays` renvoie à la table `zones` : France, Suisse, Suisse romande, Canada, Québec. `naissances` contient des naissances (FR, CA, CA-QC), `habitants` des personnes vivantes par année de naissance (CH, CH-romande) : ne pas les additionner. CA contient déjà CA-QC, et CH contient déjà CH-romande. Une année absente est inconnue, pas nulle ; `"<5"` veut dire de 1 à 4 naissances.

Si la limite est atteinte, D1 annule tout l'import et garde son contenu précédent, mais les parties du reste de la journée ne sont pas enregistrées non plus : importer de gros ajouts juste après minuit UTC. Relancer l'action « Base de données » après minuit UTC. Le jeu n'attend pas D1 : il lit `donnees/base.json`.

Pour changer une table, ajouter un fichier numéroté dans `migrations/`, sans modifier les anciens.

## Vie privée

Une partie enregistre les réponses, les prénoms montrés et les réactions, avec le jour. Jamais le nom de famille, les prénoms déjà en tête, de la fratrie ou à éviter, l'adresse IP, l'appareil ni l'heure. L'identifiant est tiré au hasard à chaque partie.

La couche « appris » (ce que le moteur déduit des parties) aura ses tables avec le moteur. Elle doit rester recalculable à partir des parties.
