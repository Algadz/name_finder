// Textes de l'interface, réunis ici pour la traduction. Ceux de l'accueil sont dans index.html,
// ceux des questions et des explications dans moteur.js.
const pl = (n, mot, pluriel = `${mot}s`) => `${n.toLocaleString('fr-FR')} ${n > 1 ? pluriel : mot}`;

export const T = {
  commencer: 'Commencer',
  chargementImpossible: 'Chargement impossible',
  enCours: n => (n ? `Vous avez ${pl(n, 'coup')} de cœur. Une nouvelle partie les effacerait.` : 'Une nouvelle partie effacerait celle-ci.'),

  // Questions
  duel: 'Plutôt lequel ?', trio: 'Et parmi ces trois ?', reaction: 'Et celui-ci ?', coince: 'Qu’est-ce qui coince ?',
  lesDeux: 'Les deux', aucunDeux: 'Aucun des deux', aucunTrois: 'Aucun des trois',
  oui: 'J’aime', presque: 'Presque', non: 'Non', jeNeSaisPas: 'Je ne sais pas',
  plusieurs: 'Plusieurs réponses possibles.', valider: 'Valider',
  enJeu: n => `Vos réponses changent l’ordre des ${pl(n, 'prénom')}, sans en écarter aucun.`,
  auDepart: n => `${pl(n, 'prénom')} au départ`,
  plusDeQuestions: 'Affiner avec d’autres questions',
  avanceQuestions: (n, total) => `Question ${n} sur ${total}`,

  // Prénoms
  avanceListe: (n, total) => `Prénom ${n} sur ${total} avant le prochain ajustement`,
  surprise: 'La surprise',
  decale: 'Un pas de côté par rapport à vos réponses',
  parAn: n => (n ? `${pl(n, 'naissance')} par an en France` : 'Presque jamais donné en France aujourd’hui'),
  ailleurs: lieu => `plus donné ${lieu}`,
  graphies: l => `s’écrit aussi ${l.join(', ')}`,
  ajuste: 'La suite tient compte de vos réactions.',
  premiers: 'Voici vos premiers prénoms.',
  toutVu: 'Vous avez tout vu', toutVuTexte: 'Tous les prénoms correspondant à vos critères ont été montrés.',
  voirFavoris: 'Voir mes coups de cœur',

  // Étape finale
  conseil: (n, panne) => (panne ? 'Les derniers prénoms ne vous ont pas plu. On départage vos coups de cœur ?' : `Déjà ${pl(n, 'coup')} de cœur. On les départage ?`),
  conseilTexte: 'Quelques duels, et il en reste cinq au plus. Les autres restent dans votre liste.',
  departager: 'Départager mes coups de cœur', continuer: 'Continuer à chercher', garderDeux: 'Garder les deux',
  finale: 'Lequel gardez-vous ?',
  avanceFinale: (n, total) => `Duel ${n} sur ${total} environ`,
  finalistes: 'Vos finalistes', autres: 'Autres coups de cœur', refaire: 'Refaire les duels',

  // Carnet
  carnet: 'Mes coups de cœur',
  carnetBouton: n => pl(n, 'coup de cœur', 'coups de cœur'),
  vide: 'Les prénoms que vous aimez viendront se ranger ici.',
  presqueTitre: 'Presque', presqueTexte: 'Touchez un prénom pour le repêcher.',
  retirer: 'Retirer', remettre: 'Ajouter à mes coups de cœur',
  fermer: 'Fermer',
  envoyer: 'Envoyer la liste', envoi: noms => `Nos prénoms préférés : ${noms.join(', ')}`,
  listeCopiee: 'Liste copiée.',
  bilan: 'Copier mon bilan', bilanCopie: 'Bilan copié, sans votre nom de famille.',
};
