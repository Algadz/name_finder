// Français : langue de référence. Les autres fichiers de ce dossier ont les mêmes clés, dans le même ordre.
// Les textes français de l'accueil sont dans index.html.
import { compteur } from './commun.js';
const pl = compteur('fr-FR');

export default {
  commencer: 'Commencer',
  chargementImpossible: 'Chargement impossible',
  enCours: n => (n ? `Vous avez ${pl(n, 'coup de cœur', 'coups de cœur')}. Une nouvelle partie les effacerait.` : 'Une nouvelle partie effacerait celle-ci.'),

  // Questions
  duel: 'Plutôt lequel ?', trio: 'Et parmi ces trois ?', reaction: 'Et celui-ci ?', coince: 'Qu’est-ce qui coince ?',
  lesDeux: 'Les deux', aucunDeux: 'Aucun des deux', aucunTrois: 'Aucun des trois',
  oui: 'J’aime', presque: 'Presque', non: 'Non', jeNeSaisPas: 'Je ne sais pas',
  plusieurs: 'Plusieurs réponses possibles.', valider: 'Valider',
  enJeu: n => `Vos réponses changent l’ordre des ${pl(n, 'prénom', 'prénoms')}, sans en écarter aucun.`,
  auDepart: n => `${pl(n, 'prénom', 'prénoms')} au départ`,
  plusDeQuestions: 'Affiner avec d’autres questions',
  avanceQuestions: (n, total) => `Question ${n} sur ${total}`,

  // Prénoms
  avanceListe: (n, total) => `Prénom ${n} sur ${total} avant le prochain ajustement`,
  decale: 'Un pas de côté par rapport à vos réponses',
  // Fréquence dans le pays de référence de la langue, de rare à très courant.
  niveaux: ['Rare en France', 'Peu courant en France', 'Courant en France', 'Très courant en France'],
  ailleurs: lieu => `plus donné ${lieu}`,
  graphies: l => `s’écrit aussi ${l.join(', ')}`,
  origine: (langue, sens, probable) => `${probable ? 'Origine probable : ' : 'Origine : '}${langue}${sens && `, ${sens}`}`,
  source: 'Wiktionary',
  origines: {
    he: 'hébreu', arc: 'araméen', akk: 'akkadien', ar: 'arabe', fa: 'persan', tr: 'turc', grc: 'grec',
    la: 'latin', gem: 'germanique', ang: 'vieil anglais', non: 'vieux norrois', en: 'anglais', fr: 'français', es: 'espagnol',
    it: 'italien', oc: 'occitan', nl: 'néerlandais', sv: 'suédois', sla: 'slave', sq: 'albanais', cel: 'celtique',
    ga: 'irlandais', gd: 'gaélique écossais', br: 'breton', cy: 'gallois', kw: 'cornique', eu: 'basque', tpn: 'tupi',
  },
  ajuste: 'La suite tient compte de vos réactions.',
  premiers: 'On cherche d’abord votre style : des prénoms proches de vos réponses, d’autres très différents.',
  toutVu: 'Vous avez tout vu', toutVuTexte: 'Tous les prénoms correspondant à vos critères ont été montrés.',
  voirFavoris: 'Voir mes coups de cœur',

  // La cigogne parle à la première personne. Douce et sûre d'elle : une réponse lui apprend quelque chose, elle ne s'excuse jamais.
  cigogne: {
    titre: 'Une cigogne blanche en papier découpé', bonjour: 'Bonjour ! On cherche ensemble ?', reflechit: 'Je réfléchis…',
    oui: ['Oh, il est joli.', 'Je le garde au chaud.', 'Celui-là, on le serre fort.', 'Quelle belle trouvaille !', 'Il vous va bien.', 'J’en étais presque sûre.'],
    non: ['Bien noté.', 'Ça m’aide à viser plus juste.', 'Je vois mieux ce que vous cherchez.', 'Ce style recule un peu.', 'Vos goûts se précisent.', 'J’ai une autre piste.'],
    presque: ['On s’approche.', 'Je garde l’idée, je change le détail.', 'Je sais quoi ajuster.'],
    serieOui: 'Trois de suite ! On se comprend bien.', serieNon: 'Très clair. Je change de direction.',
    propose: ['Et celui-ci ?', 'Regardez ce que j’ai trouvé.', 'Dites-le à voix haute.', 'Celui-ci mérite un regard.'],
    aime: nom => `Vous avez aimé ${nom}. Et celui-ci ?`,
    surprise: 'Une surprise, pour voir plus loin.', contraste: 'Différent, exprès : il m’aide à cerner votre style.',
    touche: ['Hihi, ça chatouille !', 'Vous avez les mains douces.', 'Moi aussi, je vous aime bien.'],
    attente: ['Prenez votre temps.', 'Essayez-le avec votre nom de famille.', 'Imaginez-le dans dix ans.'],
    pense: {
      tri: n => `Je trie ${pl(n, 'prénom', 'prénoms')} selon vos réponses…`, contraste: 'Je teste un autre style…', surprise: 'Et si on sortait des sentiers battus…',
      moins: nom => `Loin de ${nom}, cette fois…`, presque: nom => `Comme ${nom}, avec un détail en moins…`, aime: nom => `Dans le même esprit que ${nom}…`, compare: 'Je compare avec vos goûts…',
    },
  },

  // Miroir : suivi d'adjectifs de « mots »
  miroir: {
    titre: 'Vos coups de cœur en disent long', dit: 'Vous aviez dit :', mais: 'Mais les prénoms que vous aimez ont surtout ce style :',
    aime: 'Vous ne l’aviez pas dit, mais les prénoms que vous aimez ont surtout ce style :',
    explorer: 'Explorer ce style', garder: 'Continuer comme avant',
  },

  // Étape finale
  conseil: (n, panne) => (panne ? 'Les derniers prénoms ne vous ont pas plu. On départage vos coups de cœur ?' : `Déjà ${pl(n, 'coup de cœur', 'coups de cœur')}. On les départage ?`),
  conseilTexte: 'Quelques duels, et il en reste cinq au plus. Les autres restent dans votre liste.',
  departager: 'Départager mes coups de cœur', continuer: 'Continuer à chercher', garderDeux: 'Garder les deux',
  finale: 'Lequel gardez-vous ?',
  avanceFinale: (n, total) => `Duel ${n} sur ${total} environ`,
  finalistes: 'Vos finalistes', autres: 'Autres coups de cœur', refaire: 'Refaire les duels',
  utile: { question: 'Avez-vous trouvé un prénom que vous pourriez vraiment choisir ?', oui: 'Oui', peutEtre: 'Peut-être', non: 'Non', merci: 'Merci, c’est noté.' },

  // Carnet
  carnet: 'Mes coups de cœur',
  carnetBouton: n => pl(n, 'coup de cœur', 'coups de cœur'),
  vide: 'Les prénoms que vous aimez viendront se ranger ici.',
  presqueTitre: 'Presque', presqueTexte: 'Touchez un prénom pour le repêcher.',
  retirer: 'Retirer', remettre: 'Ajouter à mes coups de cœur',
  fermer: 'Fermer',
  envoyer: 'Envoyer la liste', envoi: noms => `Nos prénoms préférés : ${noms.join(', ')}`,
  listeCopiee: 'Liste copiée.',
  // Image des prénoms retenus. fichier : nom du fichier enregistré.
  image: { partager: 'Partager en image', titre: 'Nos prénoms préférés', envoyer: 'Envoyer l’image', enregistrer: 'Enregistrer l’image', fichier: 'nos-prenoms-preferes', echec: 'L’image n’a pas pu être créée. Vous pouvez envoyer la liste.' },
  bilan: 'Copier mon bilan', bilanCopie: 'Bilan copié, sans votre nom de famille.',

  // Mode à deux
  duo: {
    jouer: 'Jouer à deux', titre: 'Notre jeu à deux', quitte: 'Vous quitteriez aussi le jeu à deux.',
    etapes: ['Envoyez le lien à votre partenaire, qui joue de son côté, sur son téléphone et dans sa langue.', 'Les réponses de chacun restent cachées jusqu’à ce que vous ayez fini tous les deux.', 'Découvrez vos prénoms communs, et d’autres choisis pour vous deux.'],
    vie: 'Le lien contient vos réglages, nom de famille compris : ne l’envoyez qu’à votre partenaire. Vos goûts sont gardés 30 jours sous un code au hasard, sans votre nom.',
    inviter: 'Envoyer l’invitation', renvoyer: 'Renvoyer le lien', lien: 'Lien d’invitation', lienCopie: 'Lien copié. Collez-le dans un message.',
    message: 'On cherche un prénom à deux ? Joue de ton côté, on compare après :',
    etats: { absent: 'Votre partenaire n’a pas encore commencé.', joue: 'Votre partenaire a commencé à jouer.', pret: 'Votre partenaire a fini et vous attend.' },
    encore: n => `Trouvez encore ${pl(n, 'coup de cœur', 'coups de cœur')} pour pouvoir comparer.`,
    finiTexte: 'Prêt à comparer ? Votre partenaire verra vos coups de cœur quand vous aurez fini tous les deux. Vous pourrez toujours en ajouter.',
    fini: 'J’ai fini, on compare', attente: 'C’est envoyé. Le résultat s’affichera ici dès que votre partenaire aura fini.',
    reessayer: 'Réessayer',
    problemes: { reseau: 'Pas de connexion avec le jeu à deux pour le moment.', perdu: 'Ce jeu à deux n’existe plus. Il est effacé 30 jours après l’invitation.', plein: 'Deux personnes jouent déjà avec ce lien.' },
    invite: 'On vous invite à choisir un prénom à deux', inviteTexte: 'Jouez de votre côté. Vos réponses restent cachées jusqu’à ce que vous ayez fini tous les deux, puis vous comparez.',
    famille: 'Nom de famille', fratrie: 'Frères et sœurs', eviter: 'À éviter',
    garderPartie: n => `Utiliser ma partie en cours (${pl(n, 'coup de cœur', 'coups de cœur')})`, remplace: 'Une nouvelle partie remplacera celle en cours sur cet appareil.',
    vieInvite: 'Vos goûts sont gardés 30 jours sous un code au hasard, sans votre nom.',
    pretAnnonce: 'Votre partenaire a fini : touchez « À deux ».',
    accords: n => (n ? `Vous aimez tous les deux (${n})` : 'Vous aimez tous les deux'),
    aucunAccord: 'Pas encore de prénom en commun, et c’est normal. Commencez par ses coups de cœur.',
    siens: n => `Voir ses coups de cœur (${n})`, deux: 'Des prénoms pour nous deux',
    gardes: 'Gardés par vous deux', proches: 'Juste derrière',
    duels: 'Départager à deux', reprendreDuels: 'Reprendre les duels', aVous: 'Votre partenaire a commencé à départager vos prénoms communs. À vous !',
    duelsFaits: 'Vos duels sont faits. Le résultat s’affichera quand votre partenaire aura fini les siens.',
    dejaCourt: 'Cinq prénoms ou moins : c’est déjà votre liste finale, sauf si vous en cherchez d’autres.', plusTard: 'Plus tard',
    analyse: 'Vos goûts comparés', ensemble: 'Vous aimez tous les deux un prénom :', ecarts: 'Là où vous différez :', vous: 'Vous', autre: 'Votre partenaire',
    moins: mot => `pas forcément ${mot}`,
    sesAutres: 'Ses autres coups de cœur', sesAutresTexte: 'Vous ne les avez pas retenus. Touchez un prénom pour changer d’avis.',
    veto: n => `Poser un véto (reste ${n})`, mesVetos: (n, max) => `Mes vétos (${n} sur ${max})`, leverVeto: 'Retirer mon véto', sesVetos: 'Vétos de votre partenaire',
    avancePaquet: (n, total) => `Prénom ${n} sur ${total}`, aimeParAutre: 'Son coup de cœur', pourVousDeux: 'Pour vous deux',
  },

  // Bilan à copier
  resume: {
    titre: 'Le jeu des prénoms, bilan', recherche: 'Recherche', f: 'fille', m: 'garçon', a: 'peu importe', anglais: 'anglais', allemand: 'allemand',
    enTete: 'Déjà en tête', favoris: 'Coups de cœur', listes: 'Listes vues', finalistes: 'Finalistes', reactions: 'Réactions', reponses: 'Réponses',
    aucun: 'aucun', separateur: ' : ',
  },
  reactions: { o: 'aimé', p: 'presque', n: 'non', son: 'presque (le son)', sty: 'presque (le style)', fre: 'presque (trop donné)', lon: 'presque (la longueur)', epe: 'presque (l’orthographe)', con: 'presque (quelqu’un de connu)' },
  journal: { ou: 'ou', lesDeux: 'les deux', aucun: 'aucun', oui: 'oui', non: 'non' },

  // Ce qui coince après un « presque ». Longueur : [prénom court, prénom long].
  nuances: { son: 'Le son', sty: 'Le style', fre: 'Trop donné', lon: ['Trop court', 'Trop long'], epe: 'L’orthographe', con: 'On connaît quelqu’un' },

  // Pays où un prénom rare en France est plus donné : valeurs du champ « ailleurs » de base.json.
  lieux: {},

  // Mots d'explication : [note basse, note haute]. null = rien à dire.
  mots: {
    lon: ['court', 'ample'], dou: ['net à l’oreille', 'doux à l’oreille'], voy: ['terminé par une consonne', 'terminé par une voyelle'],
    epe: ['peu évident à écrire', 'facile à écrire'], ang: [null, 'à l’aise en anglais'], all: [null, 'à l’aise en allemand'],
    ret: ['sans air d’autrefois', 'au charme d’autrefois'], mar: ['pas marqué années 80-90', 'familier des années 80-90'],
    hau: ['hors des modes', 'dans l’air du temps'], fre: ['peu donné aujourd’hui', 'très donné aujourd’hui'],
    cla: ['hors des classiques', 'classique'], mod: [null, 'moderne'], boh: ['sage', 'un brin bohème'], chi: ['sans chichi', 'chic'],
    dec: ['élégant', 'décontracté'], rom: [null, 'romanesque'], nat: [null, 'inspiré de la nature'], ant: [null, 'venu de l’Antiquité'],
    rel: ['sans lien religieux marqué', 'lié à une tradition religieuse'], esp: ['posé', 'malicieux'], mix: [null, 'mixte'],
    des: [null, 'à redécouvrir'],
    F: [null, 'très français'], A: [null, 'à l’air anglo-saxon'], N: [null, 'à l’air nordique'], M: [null, 'à l’air du Sud'],
    C: [null, 'à l’air breton ou celtique'], S: [null, 'à l’air slave'], R: [null, 'à l’air arabe'], H: [null, 'à l’air hébraïque'],
  },

  // Questions : code, titre, réponses dans le même ordre que dans moteur.js. « {Alma|Hugo} » : exemple pour une fille, pour un garçon.
  questions: {
    // rarete
    classe: ['Trois enfants portent le même prénom dans sa classe.', ['Ça me gênerait', 'Peu importe', 'Plutôt rassurant']],
    square: ['Au square, vous criez son prénom : trois enfants se retournent.', ['Aïe', 'Ça nous ferait rire', 'C’est qu’il plaît']],
    bol: ['Dans une boutique, un rayon de bols à prénoms. Le sien…', ['N’y est pas, et tant mieux', 'Peu importe', 'Y est, et c’est chouette']],
    neveu: ['« Comme mon neveu ! », vous répond-on quand vous dites son prénom.', ['Dommage', 'Et alors ?', 'Bon signe']],
    // autrefois
    aieul: ['Un prénom d’arrière-grand-parent, c’est…', ['Charmant', 'Ça dépend', 'Vieillot']],
    album: ['Dans un vieil album de famille, un prénom oublié.', ['On le reprend !', 'À voir', 'Il est très bien où il est']],
    carte: ['Un prénom signé au dos d’une carte postale de 1910.', ['Quel charme', 'Pourquoi pas', 'Trop daté']],
    brode: ['Un prénom brodé sur un mouchoir ancien.', ['Ravissant', 'Ça dépend du prénom', 'Un peu poussiéreux']],
    // image
    compliment: ['Vous annoncez le prénom. Quelle réaction vous ferait le plus plaisir ?', ['« Que c’est élégant »', '« Jamais entendu, j’adore »', '« Trop mignon »', '« Une valeur sûre »']],
    fairepart: ['En ouvrant le faire-part, vos amis doivent se dire…', ['« Quelle allure »', '« Quelle trouvaille »', '« Trop chou »', '« Un beau classique »']],
    mot: ['Un seul mot pour décrire son prénom ?', ['Raffiné', 'Inattendu', 'Espiègle', 'Intemporel']],
    rentree: ['Jour de rentrée, on lit son prénom à voix haute. La classe pense…', ['« Ça en jette »', '« Tiens, c’est la première fois »', '« On va bien rigoler »', '« Facile à retenir »']],
    // airs
    ori: ['Quels airs aimeriez-vous lui donner ?', ['Français', 'Anglo-saxon', 'Nordique', 'Du Sud', 'Celtique', 'Slave', 'Arabe', 'Hébraïque', 'Peu importe']],
    voyage: ['Son prénom vous fait voyager. Vers où ?', ['Paris, Lyon', 'Londres, New York', 'Oslo, Berlin', 'Rome, Séville', 'Bretagne, Irlande', 'Prague, Varsovie', 'Tunis, Beyrouth', 'Jérusalem', 'Peu importe']],
    // enfant
    huit: ['À 8 ans, vous imaginez votre enfant plutôt…', ['Genoux écorchés, baskets', 'Un livre à la main', 'Impossible à dire']],
    gouter: ['Son goûter d’anniversaire ?', ['Cabane et course en sac', 'Costumes et chasse au trésor', 'Belle nappe et grand gâteau']],
    costume: ['Dans la malle à déguisements, il lui faut…', ['Le chapeau de pirate', 'La cape et la couronne', 'Un drap de fantôme, vite fait']],
    bulletin: ['Le mot de l’école que vous liriez en souriant ?', ['« Bavarde et rit beaucoup »', '« Souvent dans la lune »', '« Travail très soigné »']],
    // ambiance
    vac: ['Vos vacances idéales ?', ['Van et feu de camp', 'Toujours la même maison, en famille', 'Une grande ville']],
    maison: ['Chez vous, ou dans vos rêves, plutôt…', ['Plantes et meubles chinés', 'Parquet, moulures et livres', 'Lignes claires, grande baie vitrée']],
    musique: ['La musique du dimanche matin ?', ['Une guitare folk', 'Un piano classique', 'La pop du moment']],
    samedi: ['Un samedi parfait ?', ['Brocante et pique-nique', 'Musée et salon de thé', 'Concert et burger']],
    // temps
    temps: ['Dans cinquante ans, son prénom…', ['N’aura pas pris une ride', 'Racontera son époque', 'On verra bien']],
    photo: ['Dans trente ans, sous sa photo de classe, son prénom…', ['Sera toujours actuel', 'Datera la photo, et alors ?', 'On n’y pense pas']],
    vetement: ['Si son prénom était un vêtement ?', ['Un manteau bien coupé', 'Des baskets toutes neuves', 'Un pull chiné']],
    // avis
    famille: ['La famille grimace en entendant le prénom.', ['On tient bon', 'Ça nous ferait hésiter', 'On ne le dira qu’à la naissance']],
    voisin: ['« Ah… c’est original », dit un voisin.', ['Merci !', 'Aïe, on hésite', 'Son avis compte peu']],
    cv: ['Un jour, son prénom sera en haut d’un CV.', ['Il doit passer partout', 'Il peut surprendre', 'On n’y pense pas']],
    // mode
    mode: ['Un prénom qu’on entend de plus en plus…', ['Bon signe', 'Peu importe', 'On passe']],
    palmares: ['Le prénom que vous aimiez entre au palmarès de l’année.', ['On avait du flair', 'Peu importe', 'On en cherche un autre']],
    serie: ['Une série à succès lance la mode d’un prénom.', ['Il a tout pour plaire', 'Peu importe', 'Surtout pas celui-là']],
    // generation
    ecole: ['Un prénom que portaient vos camarades de classe ?', ['J’aime bien', 'Pourquoi pas', 'Surtout pas']],
    tube: ['Un prénom qui rappelle les tubes des années 80 et 90 ?', ['On monte le son', 'Pourquoi pas', 'On change de disque']],
    collegues: ['Un prénom que portent déjà plusieurs de vos collègues ?', ['Ça ne me dérange pas du tout', 'À voir', 'Non, une autre génération']],
    // ecriture
    epeler: ['Devoir épeler son prénom toute sa vie…', ['À éviter', 'Tant pis', 'C’est une signature']],
    gobelet: ['Au café, son prénom est écorché sur le gobelet.', ['On préfère éviter ça', 'Ça arrive', 'Ça fait une histoire à raconter']],
    trema: ['Un tréma, un y, une lettre muette…', ['Le plus simple possible', 'Peu importe', 'J’aime ces détails']],
    // roman
    roman: ['Un prénom de personnage de roman ?', ['J’adore', 'Pourquoi pas', 'Trop']],
    heros: ['Lui donner le prénom d’un personnage que vous avez aimé ?', ['Quelle bonne idée', 'Pourquoi pas', 'À chacun son histoire']],
    cape: ['Un prénom de cape et d’épée ?', ['Avec panache', 'Pourquoi pas', 'Un peu théâtral']],
    // nature
    nature: ['Une fleur, une pierre, une étoile dans son prénom ?', ['Oui, joli', 'Pourquoi pas', 'Pas pour nous']],
    balade: ['Une balade en forêt vous souffle une idée de prénom.', ['On la note', 'On en reparle', 'On la laisse aux arbres']],
    fenetre: ['Un prénom qui sent le jardin ou la mer ?', ['On respire', 'Pourquoi pas', 'Très peu pour nous']],
    // antique
    mytho: ['Ulysse, Achille, Daphné : la mythologie…', ['Ça me parle', 'Sans avis', 'Trop chargé']],
    statue: ['Au musée, une statue antique porte un joli nom.', ['On le garde en tête', 'Sans avis', 'Il est bien sur son socle']],
    toge: ['Un prénom venu de Rome ou de la Grèce antique ?', ['Avec plaisir', 'Sans avis', 'Trop solennel']],
    // religion
    rel: ['Un prénom au lien religieux perceptible ?', ['C’est un plus', 'Neutre', 'À éviter']],
    textes: ['Un prénom venu de la Bible ou du Coran ?', ['Ça compte pour nous', 'Neutre', 'Plutôt pas']],
    // mixte
    mix: ['Un prénom porté par les filles comme par les garçons ?', ['Ça me plaît', 'Pourquoi pas', 'Non']],
    liste: ['Sur une liste, on ne devine pas si c’est une fille ou un garçon.', ['J’aime l’idée', 'Pas grave', 'Je préfère que ce soit clair']],
    // son
    son: ['À l’oreille, vous préférez…', ['Doux et rond, comme {Adèle|Jules}', 'Net et percutant, comme {Astrid|Victor}', 'Peu importe']],
    instrument: ['Si son prénom était un instrument ?', ['Une flûte, tout en douceur', 'Un tambour, bien marqué', 'Toute la fanfare']],
    berceuse: ['Dit tout bas, le soir, son prénom…', ['Doit fondre, comme {Louna|Achille}', 'Peut claquer, comme {Roxane|Hector}', 'Peu importe']],
    // finale
    fin: ['À voix haute, il se termine plutôt…', ['Sur une voyelle, comme {Alma|Hugo}', 'Sur une consonne, comme {Louise|Arthur}', 'Peu importe']],
    echo: ['Vous criez son prénom en montagne. L’écho…', ['Fait traîner la voyelle, comme {Emma|Roméo}', 'S’arrête net, comme {Alice|César}', 'Peu importe']],
    // longueur
    parc: ['Au parc, vous l’appelez de loin.', ['Un prénom bref, comme {Eve|Théo}', 'Peu importe', 'Un prénom ample, comme {Joséphine|Théodore}']],
    gateau: ['Il faut écrire son prénom sur le gâteau.', ['Quatre lettres, vite fait', 'Peu importe', 'On prendra un grand gâteau']],
    diminutif: ['Un prénom long, et un diminutif pour tous les jours ?', ['L’idée me plaît', 'Peu importe', 'Autant le choisir court']],
  },
};
