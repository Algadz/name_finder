# Sources

- `insee_prenoms-2025-nat_csv.zip` : INSEE, Fichier des prénoms, édition 2025 (naissances 1900-2025), paru le 16/07/2026, fichier national. https://www.insee.fr/fr/statistiques/8595130. Licence Ouverte 2.0 (réutilisation commerciale permise, avec mention de la source). Fichier d'origine, non modifié. Effectifs arrondis au multiple de 5.
- `prototype_171.txt` : notes du prototype jouable. Chiffres : dou voy epe ang all, ret mar hau fre, cla mod boh chi dec rom, nat ant rel esp, puis origines ressenties. `mar`, `hau` et `fre` n'y sont plus utilisés : ils sont recalculés depuis l'INSEE. Corrections par rapport au prototype : finale sonore d'Ewen, Rayan, Ethan, Soren, Eden, Nolwenn, Maïwenn et Rozenn ; Maxime, Robin et Morgan passent de mixte à garçon.
- `nouveaux_prenoms.txt` : notes des prénoms ajoutés (format en première ligne).
- `elargissement.txt` : même format, 1 420 prénoms ajoutés le 22/12/2026. Toutes les notes sont estimées par IA, sans relecture humaine.
- `graphies_meme_son.txt` : orthographes qui se prononcent pareil en français.
- `liens.csv` : liens entre prénoms différents. Rédigés de mémoire, à vérifier. `apparente` = même famille, nature du lien non précisée.
- `suisse_canada.txt` : même format, 305 prénoms donnés en Suisse ou au Canada, ajoutés le 22/12/2026. Notes estimées par IA, sans relecture humaine.
- `pays_ch_ca.zip` : extrait des cinq fichiers ci-dessous, réduit par `scripts/extraire_pays.py` (une ligne par zone, sexe et prénom). Chiffres non modifiés. Téléchargés le 22/12/2026.
  - Suisse : Office fédéral de la statistique (OFS), STATPOP, prénoms de la population selon l'année de naissance, 2025, feuilles « Suisse » et « Région linguistique française ». [Garçons](https://dam-api.bfs.admin.ch/hub/api/dam/assets/36752505/master), [filles](https://dam-api.bfs.admin.ch/hub/api/dam/assets/36752511/master). Utilisation libre, source à citer.
  - Canada : adapté de Statistique Canada, [tableau 17-10-0147-01](https://www150.statcan.gc.ca/t1/tbl1/fr/tv.action?pid=1710014701), Prénoms à la naissance selon le sexe à la naissance, 1991-2025, consulté le 22/12/2026. Cela ne constitue pas une approbation de ce produit par Statistique Canada. Licence ouverte de Statistique Canada.
  - Québec : Retraite Québec, Banque de prénoms, 1980-2025, [garçons](https://www.donneesquebec.ca/recherche/dataset/banque-de-prenoms-garcons) et [filles](https://www.donneesquebec.ca/recherche/dataset/banque-de-prenoms-filles), Données Québec, licence CC BY 4.0. Données regroupées par orthographe.
