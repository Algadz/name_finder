# Base en ligne (Cloudflare D1)

Base `name-finder`. Elle contient deux sortes de tables :

- **Référence** : `prenoms`, `graphies`, `statistiques`, `attributs`, `notes`, `liens`. Copie des CSV de `donnees/`, à ne jamais modifier à la main.
- **Parties** : `parties`, `reponses`, `affichages`. Elles n'existent que dans D1 et l'import n'y touche pas.

## Mettre à jour

À chaque changement sur `main`, GitHub contrôle les données, puis met D1 à jour. Il faut un secret dans le dépôt : `CLOUDFLARE_API_TOKEN` ou `TOKENNAMEFINDER` (droit Compte > D1 > Modifier). `CLOUDFLARE_ACCOUNT_ID` est facultatif : sans lui, le compte est retrouvé à partir de la clé.

À la main, après `npm ci` :

    npm run base:local      # base d'essai sur l'ordinateur
    npm run base:enligne    # vraie base
    npm test

L'import n'écrit que les différences. L'offre gratuite permet 100 000 lignes écrites par jour. Les 369 premiers prénoms en demandent environ 63 000, soit 170 par prénom, presque tout en statistiques annuelles : ne pas ajouter plus de 500 prénoms par jour, ou alléger les statistiques avant.

Pour changer une table, ajouter un fichier numéroté dans `migrations/`, sans modifier les anciens.

## Vie privée

Une partie enregistre les réponses, les prénoms montrés et les réactions. Jamais le nom de famille, les prénoms déjà en tête, l'adresse IP, l'appareil ni l'heure. L'identifiant est tiré au hasard à chaque partie.

La couche « appris » (ce que le moteur déduit des parties) aura ses tables avec le moteur. Elle doit rester recalculable à partir des parties.
