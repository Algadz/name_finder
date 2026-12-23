// Moteur du jeu : estime les goûts du joueur à partir de ses réponses, puis classe les prénoms.
// Aucun accès à la page ici, pour pouvoir le tester avec Node.

// À augmenter quand une même réponse ne produit plus les mêmes effets : enregistré avec chaque partie.
export const MOTEUR = 1;

const ORIGINES = ['F', 'A', 'N', 'M', 'C', 'S', 'R', 'H'];
const SON = ['lon', 'dou', 'voy'];
const STYLE = ['ret', 'mar', 'cla', 'mod', 'boh', 'chi', 'dec', 'rom'];

// Étapes d'une partie : nom d'un thème toujours posé, S = question tirée, D = duel, T = trio, R = réaction à un prénom.
export const SEQUENCE = ['rarete', 'autrefois', 'D', 'image', 'airs', 'R', 'D', 'S', 'D', 'S', 'R', 'T', 'S', 'D', 'R'];

// Bruit d'une réponse aux questions. Assez large pour que les réactions aux prénoms l'emportent ensuite.
const PRECIS = .05, INDIRECT = .1;

// Poids d'une réaction : [note, bruit]. Un « non » est la réponse la plus courante, même pour un prénom du bon style :
// il compte donc nettement moins qu'un « oui ». Un « presque » dit que la direction est bonne.
export const REACTION = { o: [1.3, .4], p: [.5, .8], n: [-.4, 1.5] };
// Ce que les autres joueurs ont aimé : plafond de l'avantage donné aux prénoms aimés avec les coups de cœur du joueur.
const AUSSI_MAX = .3;
// Part minimale de filles (ou de garçons) pour proposer un prénom mixte.
const PART_MIN = .075;
// « Trop donné » : naissances par an à partir desquelles un prénom est pénalisé, si trois dans la classe gênent.
const PLAFOND_CLASSE = 2500;
// En dessous de ce nombre de naissances par an, un prénom recule, sauf si le joueur montre qu'il aime la rareté.
const TRES_RARE = 50, MALUS_RARE = .25;
// Questions posées à chaque « Affiner avec d'autres questions ».
const LOT_QUESTIONS = 4;
// Étape finale : duels entre coups de cœur, jusqu'à en garder FINALISTES au plus.
const FINALE_MIN = 6, FINALE_CONSEIL = 10, FINALE_RAPPEL = 5, FINALISTES = 5;

// Questions par thème. Dans un thème, elles mesurent la même chose avec d'autres mots : une partie n'en pose qu'une,
// et la partie suivante en choisit une autre.
// [code, titre, réponses [texte, effets, règle], bruit]. « {Alma|Hugo} » : exemple pour une fille, pour un garçon.
// Règles : 'plafond' = les prénoms les plus donnés reculent ; 'rare' = les prénoms très rares reculent moins.
// Les questions indirectes (vacances, 8 ans, musique...) sont un pari sur les goûts : elles comptent moins.
export const THEMES = {
  rarete: [
    ['classe', 'Trois enfants portent le même prénom dans sa classe.', [['Ça me gênerait', { fre: -.3 }, 'plafond'], ['Peu importe', { fre: 0 }], ['Plutôt rassurant', { fre: .8 }]]],
    ['square', 'Au square, vous criez son prénom : trois enfants se retournent.', [['Aïe', { fre: -.3 }, 'plafond'], ['Ça nous ferait rire', { fre: 0 }], ['C’est qu’il plaît', { fre: .8 }]]],
    ['bol', 'Dans une boutique, un rayon de bols à prénoms. Le sien…', [['N’y est pas, et tant mieux', { fre: -.3 }, 'plafond'], ['Peu importe', { fre: 0 }], ['Y est, et c’est chouette', { fre: .8 }]]],
    ['neveu', '« Comme mon neveu ! », vous répond-on quand vous dites son prénom.', [['Dommage', { fre: -.3 }, 'plafond'], ['Et alors ?', { fre: 0 }], ['Bon signe', { fre: .8 }]]],
  ],
  autrefois: [
    ['aieul', 'Un prénom d’arrière-grand-parent, c’est…', [['Charmant', { ret: 1 }], ['Ça dépend', { ret: 0 }], ['Vieillot', { ret: -1 }]]],
    ['album', 'Dans un vieil album de famille, un prénom oublié.', [['On le reprend !', { ret: 1 }], ['À voir', { ret: 0 }], ['Il est très bien où il est', { ret: -1 }]]],
    ['carte', 'Un prénom signé au dos d’une carte postale de 1910.', [['Quel charme', { ret: 1 }], ['Pourquoi pas', { ret: 0 }], ['Trop daté', { ret: -1 }]]],
    ['brode', 'Un prénom brodé sur un mouchoir ancien.', [['Ravissant', { ret: 1 }], ['Ça dépend du prénom', { ret: 0 }], ['Un peu poussiéreux', { ret: -1 }]]],
  ],
  image: [
    ['compliment', 'Vous annoncez le prénom. Quelle réaction vous ferait le plus plaisir ?', [['« Que c’est élégant »', { chi: 1 }], ['« Jamais entendu, j’adore »', { fre: -.5 }, 'rare'], ['« Trop mignon »', { esp: .8, dou: .4 }], ['« Une valeur sûre »', { cla: 1 }]]],
    ['fairepart', 'En ouvrant le faire-part, vos amis doivent se dire…', [['« Quelle allure »', { chi: 1 }], ['« Quelle trouvaille »', { fre: -.5 }, 'rare'], ['« Trop chou »', { esp: .8, dou: .4 }], ['« Un beau classique »', { cla: 1 }]]],
    ['mot', 'Un seul mot pour décrire son prénom ?', [['Raffiné', { chi: 1 }], ['Inattendu', { fre: -.5 }, 'rare'], ['Espiègle', { esp: .8, dou: .4 }], ['Intemporel', { cla: 1 }]]],
    ['rentree', 'Jour de rentrée, on lit son prénom à voix haute. La classe pense…', [['« Ça en jette »', { chi: 1 }], ['« Tiens, c’est la première fois »', { fre: -.5 }, 'rare'], ['« On va bien rigoler »', { esp: .8, dou: .4 }], ['« Facile à retenir »', { cla: 1 }]]],
  ],
  airs: [
    ['ori', 'Quels airs aimeriez-vous lui donner ?', [['Français', { F: 1 }], ['Anglo-saxon', { A: 1 }], ['Nordique', { N: 1 }], ['Du Sud', { M: 1 }], ['Celtique', { C: 1 }], ['Slave', { S: 1 }], ['Arabe', { R: 1 }], ['Hébraïque', { H: 1 }], ['Peu importe', Object.fromEntries(ORIGINES.map(o => [o, 0]))]]],
    ['voyage', 'Son prénom vous fait voyager. Vers où ?', [['Paris, Lyon', { F: 1 }], ['Londres, New York', { A: 1 }], ['Oslo, Berlin', { N: 1 }], ['Rome, Séville', { M: 1 }], ['Bretagne, Irlande', { C: 1 }], ['Prague, Varsovie', { S: 1 }], ['Tunis, Beyrouth', { R: 1 }], ['Jérusalem', { H: 1 }], ['Peu importe', Object.fromEntries(ORIGINES.map(o => [o, 0]))]]],
  ],
  enfant: [
    ['huit', 'À 8 ans, vous imaginez votre enfant plutôt…', [['Genoux écorchés, baskets', { dec: .9, esp: .5 }], ['Un livre à la main', { rom: .8, chi: .5 }], ['Impossible à dire', { dec: 0, rom: 0 }]], INDIRECT],
    ['gouter', 'Son goûter d’anniversaire ?', [['Cabane et course en sac', { dec: .9, esp: .5 }], ['Costumes et chasse au trésor', { rom: .9 }], ['Belle nappe et grand gâteau', { chi: .8, cla: .4 }]], INDIRECT],
    ['costume', 'Dans la malle à déguisements, il lui faut…', [['Le chapeau de pirate', { esp: .9, dec: .5 }], ['La cape et la couronne', { rom: .8, chi: .5 }], ['Un drap de fantôme, vite fait', { dec: .9 }]], INDIRECT],
    ['bulletin', 'Le mot de l’école que vous liriez en souriant ?', [['« Bavarde et rit beaucoup »', { esp: .9, dec: .4 }], ['« Souvent dans la lune »', { rom: .8, boh: .5 }], ['« Travail très soigné »', { cla: .8, chi: .4 }]], INDIRECT],
  ],
  ambiance: [
    ['vac', 'Vos vacances idéales ?', [['Van et feu de camp', { boh: 1, dec: .5 }], ['Toujours la même maison, en famille', { cla: .8, chi: .4 }], ['Une grande ville', { mod: .9 }]], INDIRECT],
    ['maison', 'Chez vous, ou dans vos rêves, plutôt…', [['Plantes et meubles chinés', { boh: 1 }], ['Parquet, moulures et livres', { chi: .8, cla: .5 }], ['Lignes claires, grande baie vitrée', { mod: .9 }]], INDIRECT],
    ['musique', 'La musique du dimanche matin ?', [['Une guitare folk', { boh: 1, dec: .4 }], ['Un piano classique', { cla: .8, chi: .5 }], ['La pop du moment', { mod: .9 }]], INDIRECT],
    ['samedi', 'Un samedi parfait ?', [['Brocante et pique-nique', { boh: .9, ret: .3 }], ['Musée et salon de thé', { chi: .9 }], ['Concert et burger', { dec: .8, mod: .5 }]], INDIRECT],
  ],
  temps: [
    ['temps', 'Dans cinquante ans, son prénom…', [['N’aura pas pris une ride', { cla: .8 }], ['Racontera son époque', { mod: .9 }], ['On verra bien', { cla: 0, mod: 0 }]]],
    ['photo', 'Dans trente ans, sous sa photo de classe, son prénom…', [['Sera toujours actuel', { cla: .8 }], ['Datera la photo, et alors ?', { mod: .9 }], ['On n’y pense pas', { cla: 0, mod: 0 }]]],
    ['vetement', 'Si son prénom était un vêtement ?', [['Un manteau bien coupé', { cla: .8, chi: .4 }], ['Des baskets toutes neuves', { mod: .9 }], ['Un pull chiné', { boh: .8 }]], INDIRECT],
  ],
  avis: [
    ['famille', 'La famille grimace en entendant le prénom.', [['On tient bon', { cla: -.7 }], ['Ça nous ferait hésiter', { cla: .7 }], ['On ne le dira qu’à la naissance', {}]]],
    ['voisin', '« Ah… c’est original », dit un voisin.', [['Merci !', { cla: -.7 }], ['Aïe, on hésite', { cla: .7 }], ['Son avis compte peu', {}]]],
    ['cv', 'Un jour, son prénom sera en haut d’un CV.', [['Il doit passer partout', { cla: .7 }], ['Il peut surprendre', { cla: -.7 }], ['On n’y pense pas', {}]]],
  ],
  mode: [
    ['mode', 'Un prénom qu’on entend de plus en plus…', [['Bon signe', { hau: .9 }], ['Peu importe', { hau: 0 }], ['On passe', { hau: -.7, fre: -.4 }]]],
    ['palmares', 'Le prénom que vous aimiez entre au palmarès de l’année.', [['On avait du flair', { hau: .9 }], ['Peu importe', { hau: 0 }], ['On en cherche un autre', { hau: -.7, fre: -.4 }]]],
    ['serie', 'Une série à succès lance la mode d’un prénom.', [['Il a tout pour plaire', { hau: .9 }], ['Peu importe', { hau: 0 }], ['Surtout pas celui-là', { hau: -.7, fre: -.4 }]]],
  ],
  generation: [
    ['ecole', 'Un prénom que portaient vos camarades de classe ?', [['J’aime bien', { mar: 1 }], ['Pourquoi pas', { mar: 0 }], ['Surtout pas', { mar: -1 }]]],
    ['tube', 'Un prénom qui rappelle les tubes des années 80 et 90 ?', [['On monte le son', { mar: 1 }], ['Pourquoi pas', { mar: 0 }], ['On change de disque', { mar: -1 }]]],
    ['collegues', 'Un prénom que portent déjà plusieurs de vos collègues ?', [['Ça ne me dérange pas du tout', { mar: 1 }], ['À voir', { mar: 0 }], ['Non, une autre génération', { mar: -1 }]]],
  ],
  ecriture: [
    ['epeler', 'Devoir épeler son prénom toute sa vie…', [['À éviter', { epe: 1 }], ['Tant pis', { epe: 0 }], ['C’est une signature', { epe: -.7 }]]],
    ['gobelet', 'Au café, son prénom est écorché sur le gobelet.', [['On préfère éviter ça', { epe: 1 }], ['Ça arrive', { epe: 0 }], ['Ça fait une histoire à raconter', { epe: -.7 }]]],
    ['trema', 'Un tréma, un y, une lettre muette…', [['Le plus simple possible', { epe: 1 }], ['Peu importe', { epe: 0 }], ['J’aime ces détails', { epe: -.7 }]]],
  ],
  roman: [
    ['roman', 'Un prénom de personnage de roman ?', [['J’adore', { rom: 1 }], ['Pourquoi pas', { rom: 0 }], ['Trop', { rom: -1 }]]],
    ['heros', 'Lui donner le prénom d’un personnage que vous avez aimé ?', [['Quelle bonne idée', { rom: 1 }], ['Pourquoi pas', { rom: 0 }], ['À chacun son histoire', { rom: -1 }]]],
    ['cape', 'Un prénom de cape et d’épée ?', [['Avec panache', { rom: 1 }], ['Pourquoi pas', { rom: 0 }], ['Un peu théâtral', { rom: -1 }]]],
  ],
  nature: [
    ['nature', 'Une fleur, une pierre, une étoile dans son prénom ?', [['Oui, joli', { nat: 1 }], ['Pourquoi pas', { nat: 0 }], ['Pas pour nous', { nat: -.8 }]]],
    ['balade', 'Une balade en forêt vous souffle une idée de prénom.', [['On la note', { nat: 1 }], ['On en reparle', { nat: 0 }], ['On la laisse aux arbres', { nat: -.8 }]]],
    ['fenetre', 'Un prénom qui sent le jardin ou la mer ?', [['On respire', { nat: 1 }], ['Pourquoi pas', { nat: 0 }], ['Très peu pour nous', { nat: -.8 }]]],
  ],
  antique: [
    ['mytho', 'Ulysse, Achille, Daphné : la mythologie…', [['Ça me parle', { ant: 1 }], ['Sans avis', { ant: 0 }], ['Trop chargé', { ant: -.8 }]]],
    ['statue', 'Au musée, une statue antique porte un joli nom.', [['On le garde en tête', { ant: 1 }], ['Sans avis', { ant: 0 }], ['Il est bien sur son socle', { ant: -.8 }]]],
    ['toge', 'Un prénom venu de Rome ou de la Grèce antique ?', [['Avec plaisir', { ant: 1 }], ['Sans avis', { ant: 0 }], ['Trop solennel', { ant: -.8 }]]],
  ],
  religion: [
    ['rel', 'Un prénom au lien religieux perceptible ?', [['C’est un plus', { rel: 1 }], ['Neutre', { rel: 0 }], ['À éviter', { rel: -1 }]]],
    ['textes', 'Un prénom venu de la Bible ou du Coran ?', [['Ça compte pour nous', { rel: 1 }], ['Neutre', { rel: 0 }], ['Plutôt pas', { rel: -1 }]]],
  ],
  mixte: [
    ['mix', 'Un prénom porté par les filles comme par les garçons ?', [['Ça me plaît', { mix: 1 }], ['Pourquoi pas', { mix: 0 }], ['Non', { mix: -1 }]]],
    ['liste', 'Sur une liste, on ne devine pas si c’est une fille ou un garçon.', [['J’aime l’idée', { mix: 1 }], ['Pas grave', { mix: 0 }], ['Je préfère que ce soit clair', { mix: -1 }]]],
  ],
  son: [
    ['son', 'À l’oreille, vous préférez…', [['Doux et rond, comme {Adèle|Jules}', { dou: 1 }], ['Net et percutant, comme {Astrid|Victor}', { dou: -1 }], ['Peu importe', { dou: 0 }]]],
    ['instrument', 'Si son prénom était un instrument ?', [['Une flûte, tout en douceur', { dou: 1 }], ['Un tambour, bien marqué', { dou: -1 }], ['Toute la fanfare', { dou: 0 }]], INDIRECT],
    ['berceuse', 'Dit tout bas, le soir, son prénom…', [['Doit fondre, comme {Louna|Achille}', { dou: 1 }], ['Peut claquer, comme {Roxane|Hector}', { dou: -1 }], ['Peu importe', { dou: 0 }]]],
  ],
  finale: [
    ['fin', 'À voix haute, il se termine plutôt…', [['Sur une voyelle, comme {Alma|Hugo}', { voy: .9 }], ['Sur une consonne, comme {Louise|Arthur}', { voy: -.9 }], ['Peu importe', { voy: 0 }]]],
    ['echo', 'Vous criez son prénom en montagne. L’écho…', [['Fait traîner la voyelle, comme {Emma|Roméo}', { voy: .9 }], ['S’arrête net, comme {Alice|César}', { voy: -.9 }], ['Peu importe', { voy: 0 }]]],
  ],
  longueur: [
    ['parc', 'Au parc, vous l’appelez de loin.', [['Un prénom bref, comme {Eve|Théo}', { lon: -1 }], ['Peu importe', { lon: 0 }], ['Un prénom ample, comme {Joséphine|Théodore}', { lon: 1 }]]],
    ['gateau', 'Il faut écrire son prénom sur le gâteau.', [['Quatre lettres, vite fait', { lon: -1 }], ['Peu importe', { lon: 0 }], ['On prendra un grand gâteau', { lon: 1 }]]],
    ['diminutif', 'Un prénom long, et un diminutif pour tous les jours ?', [['L’idée me plaît', { lon: 1 }], ['Peu importe', { lon: 0 }], ['Autant le choisir court', { lon: -1 }]]],
  ],
};
export const QUESTIONS = Object.values(THEMES).flat();
const themeDe = Object.fromEntries(Object.entries(THEMES).flatMap(([t, l]) => l.map(q => [q[0], t])));
const THEMES_TIRES = Object.keys(THEMES).filter(t => !SEQUENCE.includes(t));
/** Les questions d'origine acceptent plusieurs réponses. */
export const plusieursReponses = code => themeDe[code] === 'airs';
const parCode = Object.fromEntries(QUESTIONS.map(q => [q[0], q]));

/** Remplace « {Alma|Hugo} » selon le genre cherché. */
export const adapter = (t, genre) => t.replace(/\{(.+?)\|(.+?)\}/g, (_, f, m) => (genre === 'f' ? f : genre === 'm' ? m : `${f} ou ${m}`));

// Duels où un seul critère domine. Le moteur en compose aussi d'autres, au plus près des goûts du joueur.
const DUELS = [
  ['Zélie', 'Anaé'], ['Adèle', 'Astrid'], ['Eve', 'Joséphine'], ['Margaux', 'Manon'], ['Aliénor', 'Albane'], ['Violette', 'Colette'], ['Antoinette', 'Joséphine'],
  ['Suzanne', 'Eliana'], ['Chloé', 'Roxane'], ['Charlotte', 'Élise'], ['Garance', 'Maëlys'], ['Emma', 'Lisa'], ['Rose', 'Louise'], ['Elisa', 'Élise'],
  ['Apolline', 'Éléonore'], ['Romy', 'Alma'], ['Ninon', 'Manon'], ['Paola', 'Alicia'], ['Valentina', 'Livia'], ['Capucine', 'Garance'], ['Olympe', 'Aliénor'],
  ['Lucien', 'Manoé'], ['Ulysse', 'Hector'], ['Théo', 'Théodore'], ['Louis', 'Lucas'], ['Arthur', 'Georges'], ['Marin', 'Émile'], ['Riwan', 'Loan'],
  ['Gabin', 'Timéo'], ['Jules', 'Victor'], ['Hugo', 'Oscar'], ['Théodore', 'Côme'], ['Marceau', 'Émile'], ['Charles', 'Georges'], ['Nino', 'Enzo'],
  ['Lucas', 'Thomas'], ['César', 'Gustave'], ['Arsène', 'Maxence'], ['Raphaël', 'Noam'], ['Malo', 'Liam'], ['Auguste', 'Augustin'], ['Basile', 'Gaspard'],
];

// Même origine : la réponse isole le style et la langue.
const TRIOS = [
  ['Gaspard', 'Jasper', 'Kaspar'], ['Antoine', 'Anton', 'Antonio'], ['Alexandre', 'Alessandro', 'Sacha'],
  ['Jean', 'John', 'Giovanni'], ['Guillaume', 'William', 'Liam'], ['Louis', 'Lewis', 'Luis'], ['Pierre', 'Peter', 'Pedro'],
  ['Étienne', 'Stefan', 'Esteban'], ['Joseph', 'José', 'Youssef'], ['Paul', 'Paolo', 'Pablo'], ['Michel', 'Michael', 'Miguel'], ['Jacques', 'James', 'Jacob'],
  ['Rose', 'Rosa', 'Rosie'], ['Jeanne', 'Jane', 'Giovanna'], ['Marguerite', 'Margaux', 'Greta'],
  ['Marie', 'Mia', 'Maryam'], ['Anne', 'Anna', 'Anouk'], ['Hélène', 'Elena', 'Ellen'], ['Élisabeth', 'Elsa', 'Isabella'],
  ['Claire', 'Clara', 'Chiara'], ['Charlotte', 'Carlotta', 'Charlie'], ['Éléonore', 'Eleanor', 'Eleonora'], ['Julie', 'Juliette', 'Giulia'],
];

// Ce qui coince après un « presque ».
export const LIBELLES = { o: 'aimé', p: 'presque', n: 'non', son: 'presque (le son)', sty: 'presque (le style)', fre: 'presque (trop donné)', lon: 'presque (la longueur)', epe: 'presque (l’orthographe)', con: 'presque (quelqu’un de connu)' };

// Mots d'explication : [note basse, note haute]. null = rien à dire.
const MOTS = {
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
};

export const simplifier = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const produit = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const moins = (a, b) => a.map((q, i) => q - b[i]);

/**
 * base : contenu de donnees/base.json ; liens : paires de prénoms parents [[a, b], ...].
 * appris : ce que les parties des autres joueurs ont enseigné (voir apprentissage.js). Vide, il ne change rien.
 */
export function creerMoteur(base, liens = [], appris = {}) {
  const K = base.attributs, D = K.length;
  const rang = Object.fromEntries(K.map((k, i) => [k, i]));
  const seul = k => K.map(q => (q === k ? 1 : 0));
  const fois = (P, x) => P.map(ligne => produit(ligne, x));

  // Notes centrées et réduites ; les origines pèsent un peu moins.
  const n = base.prenoms.length;
  const moy = K.map((_, j) => base.prenoms.reduce((s, p) => s + p.v[j], 0) / n);
  const ecart = K.map((_, j) => Math.sqrt(base.prenoms.reduce((s, p) => s + (p.v[j] - moy[j]) ** 2, 0) / n) || 1);
  const prenoms = base.prenoms.map(p => ({
    ...p,
    cles: [p.n, ...p.graphies].map(simplifier),
    // Les notes de style sont des estimations : les réactions des joueurs les corrigent un peu.
    x: p.v.map((a, j) => Math.max(-2.2, Math.min(2.2, (a - moy[j]) / ecart[j])) * (ORIGINES.includes(K[j]) ? .7 : 1) + (appris.styles?.[p.n]?.[K[j]] ?? 0)),
    attrait: appris.attraits?.[p.n] ?? 0,
  }));
  const rangs = new Map(prenoms.map((p, i) => [p.n, i]));
  // « Ceux qui ont aimé Romy ont aussi aimé Alma » : rang du premier → [[rang du second, force], ...].
  const aussi = new Map(Object.entries(appris.aussi ?? {}).filter(([a]) => rangs.has(a))
    .map(([a, l]) => [rangs.get(a), l.filter(([b]) => rangs.has(b)).map(([b, f]) => [rangs.get(b), f])]));
  function aimesAvec(s) {
    const t = new Map();
    for (const i of s.favoris) for (const [j, f] of aussi.get(i) ?? []) t.set(j, Math.min(AUSSI_MAX, (t.get(j) ?? 0) + f));
    return t;
  }

  // Naissances par an pour le genre cherché : Max est donné surtout aux garçons, même s'il est mixte.
  const part = (p, genre) => (genre === 'a' ? 1 : p.g === 'x' ? (genre === 'f' ? p.filles ?? .5 : 1 - (p.filles ?? .5)) : p.g === genre ? 1 : 0);
  const naissances = (p, genre) => (p.moyenne_2023_2025 ?? 0) * part(p, genre);
  // Point de départ : un prénom que des parents choisissent aujourd'hui a plus de chances de plaire. Plafonné à 300 par an.
  const depart = (p, genre) => .3 * Math.min(1, Math.log10(1 + naissances(p, genre)) / 2.5);
  // Au-dessus du plafond, le prénom recule ; juste en dessous, un peu ; en dessous de la moitié, pas du tout.
  const tropDonne = (p, s) => (s.plafond ? .4 * Math.max(0, Math.min(1, 1 + Math.log2((naissances(p, s.o.genre) || 1) / s.plafond))) : 0);
  const aimeRare = s => [...s.o.connus, ...s.favoris].filter(i => naissances(prenoms[i], s.o.genre) < TRES_RARE).length >= 2;
  const plafonner = (s, n) => { s.plafond = Math.min(s.plafond ?? Infinity, Math.max(n, 100)); };

  // Deux prénoms parents (Théo et Théodore) ne figurent pas dans la même liste.
  const paires = new Set(liens.flatMap(([a, b]) => [a + '|' + b, b + '|' + a]));
  const parents = (i, j) => {
    const a = prenoms[i], b = prenoms[j];
    return paires.has(a.n + '|' + b.n) || a.cles[0].slice(0, 4) === b.cles[0].slice(0, 4);
  };

  const depart0 = () => ({ w: K.map(() => 0), P: K.map((_, i) => K.map((_, j) => (i === j ? 1 / D : 0))) });

  // Mise à jour bayésienne : le joueur donne la note y à la direction x, avec un bruit R.
  function juger(s, x, y, R) {
    const p = fois(s.P, x), S = produit(x, p) + R, e = (y - produit(x, s.w)) / S;
    s.w = s.w.map((q, i) => q + p[i] * e);
    s.P = s.P.map((ligne, i) => ligne.map((q, j) => q - p[i] * p[j] / S));
  }

  // Un avis sur de vrais prénoms compte aussi dans les goûts appris sans les questions : une réponse maladroite
  // à une question ne peut donc pas faire disparaître un style (voir la seconde chance, dans composerListe).
  function observer(s, x, y, R) {
    juger(s, x, y, R);
    juger(s.sansQuestions ??= depart0(), x, y, R);
  }

  // « Presque » : le prénom va dans le bon sens, sauf sur le critère en cause.
  // « Trop donné » ne vise que les prénoms aussi donnés que celui-ci, pas tous les prénoms connus.
  const EN_CAUSE = { son: SON, sty: STYLE, fre: ['fre'], lon: ['lon'], epe: ['epe'] };
  function nuancer(s, i, r) {
    const x = prenoms[i].x, cause = EN_CAUSE[r] ?? [];
    observer(s, x.map((q, j) => (cause.includes(K[j]) ? 0 : q)), ...REACTION.p);
    if (r === 'son' || r === 'sty') observer(s, x.map((q, j) => (cause.includes(K[j]) ? q : 0)), -.4, .4);
    else if (r === 'fre') plafonner(s, naissances(prenoms[i], s.o.genre));
    else if (r === 'lon') observer(s, seul('lon'), long(i) ? -.3 : .3, INDIRECT);
    else if (r === 'epe') observer(s, seul('epe'), .36, PRECIS);
  }
  const long = i => prenoms[i].x[rang.lon] > 0;
  /** Les raisons proposées après un « presque » : [code, texte]. */
  const nuances = i => [['son', 'Le son'], ['sty', 'Le style'], ['fre', 'Trop donné'], ['lon', long(i) ? 'Trop long' : 'Trop court'], ['epe', 'L’orthographe'], ['con', 'On connaît quelqu’un']];

  const trouver = nom => prenoms.findIndex(p => p.cles.includes(simplifier(nom)));

  function nouvellePartie({ genre = 'a', anglais = false, allemand = false, famille = '', enTete = '', fratrie = '', eviter = '', recents = {} } = {}) {
    const lire = liste => [...new Set(liste.split(/[,;\n]+| et /).filter(t => t.trim())
      .flatMap(t => prenoms.flatMap((p, i) => (p.cles.includes(simplifier(t)) ? [i] : []))))];
    const connus = lire(enTete), freres = lire(fratrie);
    const s = {
      o: { genre, anglais, allemand, famille, enTete, connus, exclus: [...connus, ...freres, ...lire(eviter)] },
      ...depart0(), sansQuestions: depart0(),
      plafond: null, rare: false, sansCoup: 0, finale: null, finaleReportee: 0, vus: [], posees: [], refuses: [], favoris: [], journal: [], qn: 0, question: null,
      liste: null, reactions: {}, montres: [], tour: 1,
      // Pour l'enregistrement : des codes, des rangs de réponse et des noms, jamais de texte affiché ni de rang de prénom.
      trace: { reponses: [], listes: [], finale: [] },
      // Posés dans les parties précédentes, du plus ancien au plus récent : codes de questions et noms de prénoms.
      recents: { questions: recents.questions ?? [], noms: recents.noms ?? [] },
    };
    for (const i of s.o.connus) observer(s, prenoms[i].x, 1, .8);
    for (const i of freres) observer(s, prenoms[i].x, .8, 1.2);
    return s;
  }

  function heurt(p, famille) {
    const a = p.cles[0], b = simplifier(famille || '');
    if (!b) return 0;
    let c = 0;
    if (p.v[rang.voy] > 7 && 'aeiouy'.includes(b[0])) c += .35;
    if (a.slice(-2) === b.slice(-2) || a.slice(-2) === b.slice(0, 2)) c += .35;
    return c;
  }

  const possibles = s => prenoms.map((_, i) => i).filter(i => {
    const p = prenoms[i], o = s.o;
    return part(p, o.genre) >= PART_MIN
      && (!o.anglais || p.v[rang.ang] >= 7) && (!o.allemand || p.v[rang.all] >= 7) && !o.exclus.includes(i);
  });
  const classement = s => {
    const note = noter(s);
    return possibles(s).filter(i => !s.refuses.includes(i)).map(i => [i, note(i)]).sort((a, b) => b[1] - a[1]);
  };
  /** La note d'un prénom pour ce joueur, d'après tout ce qu'on sait. */
  function noter(s) {
    const malus = aimeRare(s) ? 0 : s.rare ? MALUS_RARE / 2 : MALUS_RARE, avec = aimesAvec(s);
    return i => {
      const p = prenoms[i];
      return produit(p.x, s.w) + depart(p, s.o.genre) + p.attrait + (avec.get(i) ?? 0)
        - (naissances(p, s.o.genre) < TRES_RARE ? malus : 0) - tropDonne(p, s) - heurt(p, s.o.famille);
    };
  }

  // Choisit la question qui départage le mieux les prénoms encore bien placés.
  function prochaineQuestion(s, hasard = Math.random) {
    const type = SEQUENCE[s.qn] ?? 'S'; // au-delà des étapes prévues : questions demandées en plus
    const recents = { questions: s.recents?.questions ?? [], noms: new Set((s.recents?.noms ?? []).map(trouver)) };
    // Dans un thème : une question jamais vue, au hasard, sinon celle qu'on n'a pas vue depuis le plus longtemps.
    const variante = theme => {
      const libres = THEMES[theme].filter(q => !s.posees.includes(q[0])).map(q => q[0]);
      const neuves = libres.filter(k => !recents.questions.includes(k));
      return neuves.length ? neuves[Math.floor(hasard() * neuves.length)]
        : libres.sort((a, b) => recents.questions.indexOf(a) - recents.questions.indexOf(b))[0];
    };
    if (THEMES[type]) return { t: 'S', k: variante(type) };
    const r = classement(s);
    const tete = r.slice(0, Math.max(12, Math.min(40, Math.ceil(r.length * .4)))).map(a => prenoms[a[0]].x);
    const m = K.map((_, j) => tete.reduce((q, x) => q + x[j], 0) / (tete.length || 1));
    const ecarts = tete.map(x => moins(x, m));
    const gain = (x, R) => {
      const p = fois(s.P, x), S = produit(x, p) + R;
      let q = 0;
      for (const v of ecarts) q += produit(v, p) ** 2;
      return q / S;
    };
    const tirer = (c, parmi = 3) => c.sort((a, b) => b[1] - a[1])[Math.floor(hasard() * Math.min(parmi, c.length))][0];
    // Moyenne sur les critères touchés, pour ne pas avantager les thèmes qui en touchent plusieurs.
    const interet = theme => {
      const criteres = [...new Set(THEMES[theme].flatMap(q => q[2]).flatMap(a => Object.keys(a[1])))];
      return criteres.reduce((g, k) => g + gain(seul(k), PRECIS), 0) / criteres.length;
    };
    // Tirage du thème parmi les 8 plus utiles : d'une partie à l'autre, les thèmes changent aussi.
    // Un thème ne revient, avec une autre question, que lorsque tous les autres ont été abordés.
    const situation = () => {
      const deja = theme => s.posees.filter(k => themeDe[k] === theme).length;
      const ouverts = THEMES_TIRES.filter(theme => deja(theme) < THEMES[theme].length), min = Math.min(...ouverts.map(deja));
      return { t: 'S', k: variante(tirer(ouverts.filter(theme => deja(theme) === min).map(theme => [theme, interet(theme)]), 8)) };
    };
    if (type === 'S') return situation();

    const libres = noms => {
      const l = noms.map(trouver);
      return l.every(i => r.some(a => a[0] === i) && !s.vus.includes(i)) ? [l] : [];
    };
    // Les prénoms des parties précédentes attendent leur tour, tant qu'il en reste assez d'autres.
    const nouveaux = listes => { const l = listes.filter(z => !z.some(i => recents.noms.has(i))); return l.length ? l : listes; };
    if (type === 'T') {
      const trios = nouveaux(TRIOS.flatMap(libres)).map(l => [l, l.reduce((g, i, z) => g + gain(moins(prenoms[i].x, prenoms[l[(z + 1) % 3]].x), .5), 0)]);
      if (trios.length) return { t: 'T', l: tirer(trios) };
    }

    let c = r.map(a => a[0]).filter(i => !s.vus.includes(i));
    const inedits = c.filter(i => !recents.noms.has(i));
    if (inedits.length >= 40) c = inedits;
    c = c.slice(0, Math.max(10, Math.ceil(c.length * (s.qn < 4 ? 1 : s.qn < 9 ? .6 : .35))));
    if (c.length < 2) return situation();
    if (type === 'R') return { t: 'R', a: tirer(c.slice(0, 15).map(i => [i, gain(prenoms[i].x, .5)])) };

    // Part de l'écart due au critère principal : plus elle est grande, plus on sait pourquoi un prénom l'emporte.
    const nettete = x => Math.max(...x.map(q => q * q)) / (produit(x, x) || 1);
    const duels = nouveaux(DUELS.flatMap(libres));
    for (let z = 0; z < 240; z++) {
      const a = c[Math.floor(hasard() * c.length)], b = c[Math.floor(hasard() * c.length)];
      const ga = prenoms[a].g, gb = prenoms[b].g;
      if (a !== b && (s.o.genre !== 'a' || ga === gb || ga === 'x' || gb === 'x')) duels.push([a, b]);
    }
    const [a, b] = duels.length ? tirer(duels.map(([a, b]) => {
      const x = moins(prenoms[a].x, prenoms[b].x);
      return [[a, b], gain(x, .5) * nettete(x)];
    })) : c;
    return { t: 'D', a, b };
  }

  const tracer = (s, quoi, ligne) => s.trace?.[quoi].push(ligne);

  /** i : rang de la réponse, ou liste de rangs pour les airs, où plusieurs choix sont possibles. */
  function repondre(s, i) {
    const q = s.question;
    if (q.t === 'S') {
      const [, titre, choix, bruit = PRECIS] = parCode[q.k], pris = [i].flat().map(z => choix[z]);
      for (const [, effets] of pris) for (const k in effets) juger(s, seul(k), effets[k] * .36, effets[k] ? bruit : Math.max(bruit, .02));
      if (pris[0][2] === 'rare') s.rare = true;
      if (pris[0][2] === 'plafond') plafonner(s, PLAFOND_CLASSE);
      // Les airs non choisis reculent un peu : répondre « Français » écarte aussi les prénoms venus d'ailleurs.
      if (plusieursReponses(q.k) && Object.keys(pris[0][1]).length === 1) {
        const voulues = pris.map(a => Object.keys(a[1])[0]);
        for (const k of ORIGINES) if (!voulues.includes(k)) juger(s, seul(k), -.1, INDIRECT);
      }
      tracer(s, 'reponses', ['S', q.k, [i].flat()]);
      s.posees.push(q.k);
      s.journal.push(`${titre} → ${pris.map(a => adapter(a[0], s.o.genre)).join(', ')}`);
    } else if (q.t === 'D') {
      const A = prenoms[q.a], B = prenoms[q.b];
      if (i < 2) observer(s, moins(A.x, B.x), i ? -1 : 1, .5);
      else for (const p of [A, B]) observer(s, p.x, ...(i === 2 ? [.8, .6] : REACTION.n));
      tracer(s, 'reponses', ['D', A.n, B.n, i]);
      s.vus.push(q.a, q.b);
      if (i === 3) s.refuses.push(q.a, q.b);
      s.journal.push(`${A.n} ou ${B.n} → ${[A.n, B.n, 'les deux', 'aucun'][i]}`);
    } else if (q.t === 'T') {
      const noms = q.l.map(z => prenoms[z].n);
      if (i < 3) for (const z of q.l) { if (z !== q.l[i]) observer(s, moins(prenoms[q.l[i]].x, prenoms[z].x), 1, .8); }
      else for (const z of q.l) observer(s, prenoms[z].x, ...REACTION.n);
      tracer(s, 'reponses', ['T', ...noms, i]);
      s.vus.push(...q.l);
      if (i === 3) s.refuses.push(...q.l);
      s.journal.push(`${noms.join(', ')} → ${noms[i] ?? 'aucun'}`);
    } else if (q.t === 'R') {
      s.vus.push(q.a);
      if (i === 1) { s.question = { t: 'P', a: q.a }; return; } // même étape : on demande ce qui coince
      observer(s, prenoms[q.a].x, ...REACTION[i ? 'n' : 'o']);
      tracer(s, 'reponses', ['R', prenoms[q.a].n, i ? 'n' : 'o']);
      if (i) s.refuses.push(q.a);
      else reagir(s, q.a, 'o'); // déjà aimé : coup de cœur, inutile de le remontrer
      s.journal.push(`${prenoms[q.a].n} ? → ${i ? 'non' : 'oui'}`);
    } else {
      const r = nuances(q.a)[i]?.[0] ?? 'p';
      nuancer(s, q.a, r);
      s.refuses.push(q.a);
      tracer(s, 'reponses', ['R', prenoms[q.a].n, r]);
      s.reactions[q.a] = r;
      s.journal.push(`${prenoms[q.a].n} ? → ${LIBELLES[r]}`);
    }
    s.qn++;
    s.question = null;
    if (s.plus && ++s.plus.faits >= s.plus.total) s.plus = null;
  }

  function proximite(a, b) {
    const x = prenoms[a].x, y = prenoms[b].x;
    let q = 0;
    for (let i = 0; i < D; i++) q += (x[i] - y[i]) ** 2;
    return 1 - Math.sqrt(q / D) / 2;
  }

  // 6 prénoms bien classés et variés, 1 surprise plus éloignée, puis 1 seconde chance : le mieux placé sans tenir compte des questions.
  function composerListe(s) {
    const aMontrer = t => classement(t).filter(a => !s.montres.includes(a[0]) && !s.favoris.includes(a[0]) && !sortie.includes(a[0]));
    const sortie = [], r = aMontrer(s);
    const extraire = (candidats, score) => {
      let mieux = -1, max = -Infinity;
      candidats.forEach((a, z) => {
        const v = score(a[1], sortie.length ? Math.max(...sortie.map(j => proximite(a[0], j))) : 0);
        if (v > max && !sortie.some(j => parents(a[0], j))) { max = v; mieux = z; }
      });
      if (mieux < 0) return false;
      sortie.push(candidats.splice(mieux, 1)[0][0]);
      return true;
    };
    while (sortie.length < 6 && extraire(r, (u, pres) => u - .35 * pres));
    const base = sortie.length, reste = r.slice(0, Math.max(6, Math.ceil(r.length * .1)));
    extraire(reste, (u, pres) => .25 * u - pres);
    extraire(aMontrer({ ...s, w: (s.sansQuestions ?? s).w }), (u, pres) => u - .35 * pres);
    return sortie.map((i, z) => ({ i, surprise: z >= base }));
  }

  function raisons(s, i) {
    const p = prenoms[i];
    return K.map((k, j) => ({ k, poids: s.w[j] * p.x[j], haut: p.x[j] > 0 ? 1 : 0, force: Math.abs(p.x[j]), note: p.v[j] }))
      .filter(a => a.poids > .02 && a.force > .35 && MOTS[a.k][a.haut] && (a.haut ? a.note >= 6 : a.note <= 4))
      .sort((a, b) => b.poids - a.poids).slice(0, 3).map(a => MOTS[a.k][a.haut]);
  }

  function reagir(s, i, r) {
    s.reactions[i] = r;
    s.favoris = s.favoris.filter(q => q !== i);
    if (r === 'o') s.favoris.push(i);
  }

  /** Nombre de questions de goût pas encore posées. */
  const questionsRestantes = s => THEMES_TIRES.flatMap(t => THEMES[t]).filter(q => !s.posees.includes(q[0])).length;
  /** Avancement des questions en cours { faits, total }, ou null quand c'est au tour des prénoms. */
  const avancementQuestions = s => (s.qn < SEQUENCE.length ? { faits: s.qn, total: SEQUENCE.length } : s.plus ?? null);

  // « Affiner avec d'autres questions » : quelques questions de plus, à tout moment entre deux prénoms.
  // Les réactions déjà données comptent ; les prénoms sans réponse pourront revenir dans la liste suivante.
  function demanderQuestions(s) {
    const total = Math.min(LOT_QUESTIONS, questionsRestantes(s));
    if (!total || avancementQuestions(s)) return false;
    const vus = (s.liste ?? []).filter(a => s.reactions[a.i]), sansCoup = s.sansCoup;
    if (vus.length) {
      s.liste = vus;
      affiner(s);
      if (s.sansCoup) s.sansCoup = sansCoup; // liste interrompue : elle ne compte pas comme une liste sans coup de cœur
    }
    s.liste = null;
    s.plus = { faits: 0, total };
    return true;
  }

  /** Apprend des réactions à la liste en cours. */
  function tenirCompte(s) {
    for (const { i } of s.liste) {
      const r = s.reactions[i], x = prenoms[i].x;
      if (!r) continue;
      if (r === 'o' || r === 'n') observer(s, x, ...REACTION[r]);
      else nuancer(s, i, r);
      if (r !== 'o') s.refuses.push(i);
    }
  }

  // Tient compte des réactions, puis prépare la liste suivante.
  function affiner(s) {
    tenirCompte(s);
    s.sansCoup = s.liste.some(a => s.reactions[a.i] === 'o') ? 0 : s.sansCoup + 1;
    tracer(s, 'listes', s.liste.map(a => [prenoms[a.i].n, a.surprise ? 1 : 0]));
    s.montres.push(...s.liste.map(a => a.i));
    s.tour++;
    s.liste = composerListe(s);
  }

  // Étape finale. Tout l'état est dans s.finale, sérialisable.
  // À chaque tour, chaque prénom joue une fois contre celui qui lui ressemble le plus, et le perdant sort :
  // on tranche d'abord entre quasi-doublons, ce qui garde des styles variés parmi les finalistes.
  const finalePossible = s => s.favoris.length >= FINALE_MIN;
  /** Raison de proposer la finale maintenant : 'assez' (10 coups de cœur), 'panne' (2 listes sans coup de cœur), ou null. */
  function finaleConseillee(s) {
    if (!finalePossible(s) || (s.finaleReportee && s.favoris.length < s.finaleReportee + FINALE_RAPPEL)) return null;
    return s.favoris.length >= FINALE_CONSEIL ? 'assez' : s.sansCoup >= 2 ? 'panne' : null;
  }
  /** « Plus tard » : la proposition revient après 5 coups de cœur de plus. */
  const reporterFinale = s => { s.finaleReportee = s.favoris.length; };

  function preparerTour(f) {
    const paires = [], libres = new Set(f.restants);
    f.restants.flatMap((a, z) => f.restants.slice(z + 1).map(b => [a, b, proximite(a, b)]))
      .filter(([a, b]) => !f.joues.some(([c, d]) => (a === c && b === d) || (a === d && b === c)))
      .sort((p, q) => q[2] - p[2])
      .forEach(([a, b]) => { if (libres.has(a) && libres.has(b)) { libres.delete(a); libres.delete(b); paires.push([a, b]); } });
    f.tour++;
    f.aJouer = f.restants.length > FINALISTES ? paires : [];
  }
  function demarrerFinale(s) {
    if (!finalePossible(s)) return false;
    s.finale = { depart: [...s.favoris], restants: [...s.favoris], aJouer: [], joues: [], victoires: {}, tour: 0 };
    preparerTour(s.finale);
    reporterFinale(s);
    return true;
  }
  /** Le duel en cours [a, b], ou null quand la finale est terminée. */
  const duelFinale = s => s.finale?.aJouer[0] ?? null;
  /** choix : 0 ou 1 pour garder ce prénom, 2 pour garder les deux. */
  function choisirFinale(s, choix) {
    const f = s.finale, duel = f.aJouer.shift();
    f.joues.push(duel);
    tracer(s, 'finale', [...duel.map(i => prenoms[i].n), choix]);
    if (choix < 2) {
      f.victoires[duel[choix]] = (f.victoires[duel[choix]] ?? 0) + 1;
      f.restants = f.restants.filter(i => i !== duel[1 - choix]);
    }
    if (!f.aJouer.length) preparerTour(f);
  }
  /** Avancement : duels joués, et estimation du total. */
  function avancementFinale(s) {
    const f = s.finale;
    let n = f.restants.length - f.aJouer.length, total = f.joues.length + f.aJouer.length;
    while (f.aJouer.length && n > FINALISTES) { total += Math.floor(n / 2); n = Math.ceil(n / 2); }
    return { faits: f.joues.length, total };
  }
  /** Les prénoms retenus, au plus 5, du plus souvent choisi au moins souvent, puis selon les goûts appris. */
  const finalistes = s => [...s.finale.restants]
    .sort((a, b) => (s.finale.victoires[b] ?? 0) - (s.finale.victoires[a] ?? 0) || produit(prenoms[b].x, s.w) - produit(prenoms[a].x, s.w))
    .slice(0, FINALISTES);

  return { questionsRestantes, avancementQuestions, demanderQuestions, finalePossible, finaleConseillee, reporterFinale, demarrerFinale, duelFinale, choisirFinale, avancementFinale, finalistes, prenoms, nouvellePartie, trouver, possibles, classement, prochaineQuestion, repondre, composerListe, raisons, reagir, affiner, tenirCompte, noter, rangs, parents, nuances };
}
