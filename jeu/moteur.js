// Moteur du jeu : estime les goûts du joueur à partir de ses réponses, puis classe les prénoms.
// Aucun accès à la page ici, pour pouvoir le tester avec Node. Les textes sont dans langues/, un fichier par langue.
import francais from './langues/fr.js';

// À augmenter quand une même réponse ne produit plus les mêmes effets : enregistré avec chaque partie.
export const MOTEUR = 1;
// Ressemblance entre deux prénoms, de 0 à 1 : un quart des paires sont au-dessus de PROCHE, la moitié en dessous de LOIN.
const PROCHE = .5, LOIN = .42;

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
// Naissances par an à partir desquelles un prénom est peu courant, courant, puis très courant. Mêmes seuils que NIVEAUX dans donnees/scripts/langues.py.
const NIVEAUX = [TRES_RARE, 300, 1500];
// Première liste : quatre prénoms proches des réponses et quatre contrastes, chacun dans le style le moins présent.
// Beaucoup de parents découvrent leur goût en réagissant. Avec huit contrastes, les parents simulés aiment nettement moins de prénoms.
const STYLES = [
  { cla: 1, F: .3 }, { lon: -1, mod: .7 }, { ret: 1, des: -.5 }, { F: -1, cla: -.2 },
  { chi: 1, lon: .6 }, { dec: 1, mix: .4, esp: .5 }, { rom: 1, boh: .8 }, { dou: -1, voy: -.7 },
];
const POIDS_STYLE = .8;
const normer = v => { const n = Math.hypot(...v); return v.map(a => a / n); };
// Miroir : ce que les coups de cœur ont en commun et que le joueur n'avait pas dit. Seulement des traits de style :
// ni origine ni religion (sujets délicats), ni fréquence, ni ce qui n'est connu que pour la France.
const TRAITS = ['lon', 'dou', 'ret', 'cla', 'mod', 'boh', 'chi', 'dec', 'rom', 'nat', 'ant', 'esp', 'mix'];
const MIROIR = { reactions: 15, favoris: 5, part: .6, surTous: .3, surRefuses: .2, dementi: .25 };
// Questions posées à chaque « Affiner avec d'autres questions ».
const LOT_QUESTIONS = 4;
// Étape finale : duels entre coups de cœur, jusqu'à en garder FINALISTES au plus.
const FINALE_MIN = 6, FINALE_CONSEIL = 10, FINALE_RAPPEL = 5, FINALISTES = 5;

// Questions par thème. Dans un thème, elles mesurent la même chose avec d'autres mots : une partie n'en pose qu'une,
// et la partie suivante en choisit une autre.
// [code, réponses [effets, règle], bruit]. Les textes de chaque langue suivent le même ordre de réponses.
// Règles : 'plafond' = les prénoms les plus donnés reculent ; 'rare' = les prénoms très rares reculent moins.
// Les questions indirectes (vacances, 8 ans, musique...) sont un pari sur les goûts : elles comptent moins.
export const THEMES = {
  rarete: [
    ['classe', [[{ fre: -.3 }, 'plafond'], [{ fre: 0 }], [{ fre: .8 }]]],
    ['square', [[{ fre: -.3 }, 'plafond'], [{ fre: 0 }], [{ fre: .8 }]]],
    ['bol', [[{ fre: -.3 }, 'plafond'], [{ fre: 0 }], [{ fre: .8 }]]],
    ['neveu', [[{ fre: -.3 }, 'plafond'], [{ fre: 0 }], [{ fre: .8 }]]],
  ],
  autrefois: [
    ['aieul', [[{ ret: 1 }], [{ ret: 0 }], [{ ret: -1 }]]],
    ['album', [[{ ret: 1 }], [{ ret: 0 }], [{ ret: -1 }]]],
    ['carte', [[{ ret: 1 }], [{ ret: 0 }], [{ ret: -1 }]]],
    ['brode', [[{ ret: 1 }], [{ ret: 0 }], [{ ret: -1 }]]],
  ],
  image: [
    ['compliment', [[{ chi: 1 }], [{ fre: -.5 }, 'rare'], [{ esp: .8, dou: .4 }], [{ cla: 1 }]]],
    ['fairepart', [[{ chi: 1 }], [{ fre: -.5 }, 'rare'], [{ esp: .8, dou: .4 }], [{ cla: 1 }]]],
    ['mot', [[{ chi: 1 }], [{ fre: -.5 }, 'rare'], [{ esp: .8, dou: .4 }], [{ cla: 1 }]]],
    ['rentree', [[{ chi: 1 }], [{ fre: -.5 }, 'rare'], [{ esp: .8, dou: .4 }], [{ cla: 1 }]]],
  ],
  airs: [
    ['ori', [[{ F: 1 }], [{ A: 1 }], [{ N: 1 }], [{ M: 1 }], [{ C: 1 }], [{ S: 1 }], [{ R: 1 }], [{ H: 1 }], [Object.fromEntries(ORIGINES.map(o => [o, 0]))]]],
    ['voyage', [[{ F: 1 }], [{ A: 1 }], [{ N: 1 }], [{ M: 1 }], [{ C: 1 }], [{ S: 1 }], [{ R: 1 }], [{ H: 1 }], [Object.fromEntries(ORIGINES.map(o => [o, 0]))]]],
  ],
  enfant: [
    ['huit', [[{ dec: .9, esp: .5 }], [{ rom: .8, chi: .5 }], [{ dec: 0, rom: 0 }]], INDIRECT],
    ['gouter', [[{ dec: .9, esp: .5 }], [{ rom: .9 }], [{ chi: .8, cla: .4 }]], INDIRECT],
    ['costume', [[{ esp: .9, dec: .5 }], [{ rom: .8, chi: .5 }], [{ dec: .9 }]], INDIRECT],
    ['bulletin', [[{ esp: .9, dec: .4 }], [{ rom: .8, boh: .5 }], [{ cla: .8, chi: .4 }]], INDIRECT],
  ],
  ambiance: [
    ['vac', [[{ boh: 1, dec: .5 }], [{ cla: .8, chi: .4 }], [{ mod: .9 }]], INDIRECT],
    ['maison', [[{ boh: 1 }], [{ chi: .8, cla: .5 }], [{ mod: .9 }]], INDIRECT],
    ['musique', [[{ boh: 1, dec: .4 }], [{ cla: .8, chi: .5 }], [{ mod: .9 }]], INDIRECT],
    ['samedi', [[{ boh: .9, ret: .3 }], [{ chi: .9 }], [{ dec: .8, mod: .5 }]], INDIRECT],
  ],
  temps: [
    ['temps', [[{ cla: .8 }], [{ mod: .9 }], [{ cla: 0, mod: 0 }]]],
    ['photo', [[{ cla: .8 }], [{ mod: .9 }], [{ cla: 0, mod: 0 }]]],
    ['vetement', [[{ cla: .8, chi: .4 }], [{ mod: .9 }], [{ boh: .8 }]], INDIRECT],
  ],
  avis: [
    ['famille', [[{ cla: -.7 }], [{ cla: .7 }], [{}]]],
    ['voisin', [[{ cla: -.7 }], [{ cla: .7 }], [{}]]],
    ['cv', [[{ cla: .7 }], [{ cla: -.7 }], [{}]]],
  ],
  mode: [
    ['mode', [[{ hau: .9 }], [{ hau: 0 }], [{ hau: -.7, fre: -.4 }]]],
    ['palmares', [[{ hau: .9 }], [{ hau: 0 }], [{ hau: -.7, fre: -.4 }]]],
    ['serie', [[{ hau: .9 }], [{ hau: 0 }], [{ hau: -.7, fre: -.4 }]]],
  ],
  generation: [
    ['ecole', [[{ mar: 1 }], [{ mar: 0 }], [{ mar: -1 }]]],
    ['tube', [[{ mar: 1 }], [{ mar: 0 }], [{ mar: -1 }]]],
    ['collegues', [[{ mar: 1 }], [{ mar: 0 }], [{ mar: -1 }]]],
  ],
  ecriture: [
    ['epeler', [[{ epe: 1 }], [{ epe: 0 }], [{ epe: -.7 }]]],
    ['gobelet', [[{ epe: 1 }], [{ epe: 0 }], [{ epe: -.7 }]]],
    ['trema', [[{ epe: 1 }], [{ epe: 0 }], [{ epe: -.7 }]]],
  ],
  roman: [
    ['roman', [[{ rom: 1 }], [{ rom: 0 }], [{ rom: -1 }]]],
    ['heros', [[{ rom: 1 }], [{ rom: 0 }], [{ rom: -1 }]]],
    ['cape', [[{ rom: 1 }], [{ rom: 0 }], [{ rom: -1 }]]],
  ],
  nature: [
    ['nature', [[{ nat: 1 }], [{ nat: 0 }], [{ nat: -.8 }]]],
    ['balade', [[{ nat: 1 }], [{ nat: 0 }], [{ nat: -.8 }]]],
    ['fenetre', [[{ nat: 1 }], [{ nat: 0 }], [{ nat: -.8 }]]],
  ],
  antique: [
    ['mytho', [[{ ant: 1 }], [{ ant: 0 }], [{ ant: -.8 }]]],
    ['statue', [[{ ant: 1 }], [{ ant: 0 }], [{ ant: -.8 }]]],
    ['toge', [[{ ant: 1 }], [{ ant: 0 }], [{ ant: -.8 }]]],
  ],
  religion: [
    ['rel', [[{ rel: 1 }], [{ rel: 0 }], [{ rel: -1 }]]],
    ['textes', [[{ rel: 1 }], [{ rel: 0 }], [{ rel: -1 }]]],
  ],
  mixte: [
    ['mix', [[{ mix: 1 }], [{ mix: 0 }], [{ mix: -1 }]]],
    ['liste', [[{ mix: 1 }], [{ mix: 0 }], [{ mix: -1 }]]],
  ],
  son: [
    ['son', [[{ dou: 1 }], [{ dou: -1 }], [{ dou: 0 }]]],
    ['instrument', [[{ dou: 1 }], [{ dou: -1 }], [{ dou: 0 }]], INDIRECT],
    ['berceuse', [[{ dou: 1 }], [{ dou: -1 }], [{ dou: 0 }]]],
  ],
  finale: [
    ['fin', [[{ voy: .9 }], [{ voy: -.9 }], [{ voy: 0 }]]],
    ['echo', [[{ voy: .9 }], [{ voy: -.9 }], [{ voy: 0 }]]],
  ],
  longueur: [
    ['parc', [[{ lon: -1 }], [{ lon: 0 }], [{ lon: 1 }]]],
    ['gateau', [[{ lon: -1 }], [{ lon: 0 }], [{ lon: 1 }]]],
    ['diminutif', [[{ lon: 1 }], [{ lon: 0 }], [{ lon: -1 }]]],
  ],
};
export const QUESTIONS = Object.values(THEMES).flat();
const themeDe = Object.fromEntries(Object.entries(THEMES).flatMap(([t, l]) => l.map(q => [q[0], t])));
const THEMES_TIRES = Object.keys(THEMES).filter(t => !SEQUENCE.includes(t));
/** Les questions d'origine acceptent plusieurs réponses. */
export const plusieursReponses = code => themeDe[code] === 'airs';
const parCode = Object.fromEntries(QUESTIONS.map(q => [q[0], q]));

/** Remplace « {Alma|Hugo} » selon le genre cherché. */
export const adapter = (t, genre, ou = 'ou') => t.replace(/\{(.+?)\|(.+?)\}/g, (_, f, m) => (genre === 'f' ? f : genre === 'm' ? m : `${f} ${ou} ${m}`));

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

export const simplifier = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const produit = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const moins = (a, b) => a.map((q, i) => q - b[i]);

/**
 * base : contenu de donnees/base.json ; liens : paires de prénoms parents [[a, b], ...] ; textes : un fichier de langues/.
 * appris : ce que les parties des autres joueurs ont enseigné (voir apprentissage.js). Vide, il ne change rien.
 */
export function creerMoteur(base, liens = [], textes = francais, appris = {}) {
  const mots = textes.journal;
  const K = base.attributs, D = K.length;
  const rang = Object.fromEntries(K.map((k, i) => [k, i]));
  const seul = k => K.map(q => (q === k ? 1 : 0));
  const fois = (P, x) => P.map(ligne => produit(ligne, x));

  // Notes centrées et réduites ; les origines pèsent un peu moins.
  // Les prénoms masqués dans cette langue (cache) restent connus du moteur, sans être proposés : dans un jeu à deux,
  // l'autre parent peut en avoir aimé un dans sa langue.
  const montres = base.prenoms.filter(p => !p.cache), n = montres.length;
  const moy = K.map((_, j) => montres.reduce((s, p) => s + p.v[j], 0) / n);
  const ecart = K.map((_, j) => Math.sqrt(montres.reduce((s, p) => s + (p.v[j] - moy[j]) ** 2, 0) / n) || 1);
  // Un critère dont toutes les notes sont égales n'est pas connu pour cette langue : on ne pose pas les questions qui le mesurent.
  const connu = k => montres.some(p => p.v[rang[k]] !== montres[0].v[rang[k]]);
  const themesTires = THEMES_TIRES.filter(t => connu(Object.keys(THEMES[t][0][1][0][0])[0]));
  const prenoms = base.prenoms.map(p => ({
    ...p,
    nom: p.nom ?? p.n, // orthographe de la langue du joueur, pour l'affichage seulement
    cles: [p.n, ...p.graphies, ...(p.nom ? [p.nom] : [])].map(simplifier),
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
  const naissances = (p, genre) => (p.naissances ?? p.moyenne_2023_2025 ?? 0) * part(p, genre);
  /** Fréquence dans le pays de référence de la langue : 0 rare, 1 peu courant, 2 courant, 3 très courant. */
  const niveau = i => NIVEAUX.filter(q => naissances(prenoms[i], 'a') >= q).length;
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
  const nuances = i => ['son', 'sty', 'fre', 'lon', 'epe', 'con'].map(r => [r, r === 'lon' ? textes.nuances.lon[long(i) ? 1 : 0] : textes.nuances[r]]);

  const trouver = nom => prenoms.findIndex(p => p.cles.includes(simplifier(nom)));

  function nouvellePartie({ genre = 'a', anglais = false, allemand = false, famille = '', enTete = '', fratrie = '', eviter = '', langue = 'fr', recents = {} } = {}) {
    const lire = liste => [...new Set(liste.split(/[,;\n]+| (?:et|and|y|und|e) /i).filter(t => t.trim())
      .flatMap(t => prenoms.flatMap((p, i) => (p.cles.includes(simplifier(t)) ? [i] : []))))];
    const connus = lire(enTete), freres = lire(fratrie);
    const s = {
      o: { langue, genre, anglais, allemand, famille, fratrie, eviter, enTete, connus, exclus: [...connus, ...freres, ...lire(eviter)] },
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
    return !p.cache && part(p, o.genre) >= PART_MIN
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
      const criteres = [...new Set(THEMES[theme].flatMap(q => q[1]).flatMap(a => Object.keys(a[0])))];
      return criteres.reduce((g, k) => g + gain(seul(k), PRECIS), 0) / criteres.length;
    };
    // Tirage du thème parmi les 8 plus utiles : d'une partie à l'autre, les thèmes changent aussi.
    // Un thème ne revient, avec une autre question, que lorsque tous les autres ont été abordés.
    const situation = () => {
      const deja = theme => s.posees.filter(k => themeDe[k] === theme).length;
      const ouverts = themesTires.filter(theme => deja(theme) < THEMES[theme].length), min = Math.min(...ouverts.map(deja));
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
      const [, choix, bruit = PRECIS] = parCode[q.k], rangs = [i].flat(), pris = rangs.map(z => choix[z]);
      for (const [effets] of pris) for (const k in effets) juger(s, seul(k), effets[k] * .36, effets[k] ? bruit : Math.max(bruit, .02));
      if (pris[0][1] === 'rare') s.rare = true;
      if (pris[0][1] === 'plafond') plafonner(s, PLAFOND_CLASSE);
      // Les airs non choisis reculent un peu : répondre « Français » écarte aussi les prénoms venus d'ailleurs.
      if (plusieursReponses(q.k) && Object.keys(pris[0][0]).length === 1) {
        const voulues = pris.map(a => Object.keys(a[0])[0]);
        for (const k of ORIGINES) if (!voulues.includes(k)) juger(s, seul(k), -.1, INDIRECT);
      }
      tracer(s, 'reponses', ['S', q.k, [i].flat()]);
      s.posees.push(q.k);
      const [titre, reponses] = textes.questions[q.k];
      s.journal.push(`${titre} → ${rangs.map(z => adapter(reponses[z], s.o.genre, mots.ou)).join(', ')}`);
    } else if (q.t === 'D') {
      const A = prenoms[q.a], B = prenoms[q.b];
      if (i < 2) observer(s, moins(A.x, B.x), i ? -1 : 1, .5);
      else for (const p of [A, B]) observer(s, p.x, ...(i === 2 ? [.8, .6] : REACTION.n));
      tracer(s, 'reponses', ['D', A.n, B.n, i]);
      s.vus.push(q.a, q.b);
      if (i === 3) s.refuses.push(q.a, q.b);
      s.journal.push(`${A.nom} ${mots.ou} ${B.nom} → ${[A.nom, B.nom, mots.lesDeux, mots.aucun][i]}`);
    } else if (q.t === 'T') {
      const noms = q.l.map(z => prenoms[z].n);
      if (i < 3) for (const z of q.l) { if (z !== q.l[i]) observer(s, moins(prenoms[q.l[i]].x, prenoms[z].x), 1, .8); }
      else for (const z of q.l) observer(s, prenoms[z].x, ...REACTION.n);
      tracer(s, 'reponses', ['T', ...noms, i]);
      s.vus.push(...q.l);
      if (i === 3) s.refuses.push(...q.l);
      const montres = q.l.map(z => prenoms[z].nom);
      s.journal.push(`${montres.join(', ')} → ${montres[i] ?? mots.aucun}`);
    } else if (q.t === 'R') {
      s.vus.push(q.a);
      if (i === 1) { s.question = { t: 'P', a: q.a }; return; } // même étape : on demande ce qui coince
      observer(s, prenoms[q.a].x, ...REACTION[i ? 'n' : 'o']);
      tracer(s, 'reponses', ['R', prenoms[q.a].n, i ? 'n' : 'o']);
      if (i) s.refuses.push(q.a);
      else reagir(s, q.a, 'o'); // déjà aimé : coup de cœur, inutile de le remontrer
      s.journal.push(`${prenoms[q.a].nom} → ${i ? mots.non : mots.oui}`);
    } else {
      const r = nuances(q.a)[i]?.[0] ?? 'p';
      nuancer(s, q.a, r);
      s.refuses.push(q.a);
      tracer(s, 'reponses', ['R', prenoms[q.a].n, r]);
      s.reactions[q.a] = r;
      s.journal.push(`${prenoms[q.a].nom} → ${textes.reactions[r]}`);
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
    if (!s.montres.length) {
      while (sortie.length < 4 && extraire(aMontrer(s), (u, pres) => u - .35 * pres));
      const styles = STYLES.map(style => normer(K.map(k => style[k] ?? 0)));
      const dejaLa = v => Math.max(...sortie.map(i => produit(prenoms[i].x, v)));
      while (sortie.length < 8 && styles.length) {
        const v = styles.sort((x, y) => dejaLa(x) - dejaLa(y)).shift(); // le style le moins présent jusqu'ici
        extraire(aMontrer(s).map(([i, u]) => [i, u + POIDS_STYLE * produit(prenoms[i].x, v)]), (u, pres) => u - .6 * pres);
      }
      // En alternance : un prénom proche des réponses, un contraste.
      return [0, 4, 1, 5, 2, 6, 3, 7].filter(z => z < sortie.length).map(z => ({ i: sortie[z], surprise: false }));
    }
    while (sortie.length < 6 && extraire(r, (u, pres) => u - .35 * pres));
    const base = sortie.length, reste = r.slice(0, Math.max(6, Math.ceil(r.length * .1)));
    extraire(reste, (u, pres) => .25 * u - pres);
    extraire(aMontrer({ ...s, w: (s.sansQuestions ?? s).w }), (u, pres) => u - .35 * pres);
    return sortie.map((i, z) => ({ i, surprise: z >= base }));
  }

  /**
   * Ce que le moteur a en tête avant de montrer le prénom i : { pistes, lien }.
   * pistes : les mieux placés du moment parmi ceux qui ne sont pas encore sortis, réactions en cours comprises.
   * lien : [pourquoi lui, prénom de référence], d'après la dernière réaction puis les coups de cœur.
   */
  function reflexion(s, i, dernier) {
    const t = structuredClone(s), ecartes = [i, ...s.montres, ...s.favoris, ...s.liste.map(a => a.i)];
    tenirCompte(t);
    const pistes = classement(t).map(a => a[0]).filter(j => !ecartes.includes(j) && !parents(i, j)).slice(0, 12);
    const n = s.liste.findIndex(a => a.i === i), r = s.reactions[dernier];
    const modele = [...s.favoris].sort((a, b) => proximite(b, i) - proximite(a, i))[0];
    const lien = s.liste[n]?.surprise ? ['surprise']
      : !s.montres.length && n % 2 ? ['contraste']
        : n === 0 ? ['tri']
          : r === 'n' && proximite(dernier, i) < LOIN ? ['moins', dernier]
            : r && !['o', 'n'].includes(r) && proximite(dernier, i) > PROCHE ? ['presque', dernier]
              : modele !== undefined && proximite(modele, i) > PROCHE ? ['aime', modele] : ['compare'];
    return { pistes, lien };
  }

  function raisons(s, i) {
    const p = prenoms[i];
    return K.map((k, j) => ({ k, poids: s.w[j] * p.x[j], haut: p.x[j] > 0 ? 1 : 0, force: Math.abs(p.x[j]), note: p.v[j] }))
      .filter(a => a.poids > .02 && a.force > .35 && textes.mots[a.k][a.haut] && (a.haut ? a.note >= 6 : a.note <= 4))
      .sort((a, b) => b.poids - a.poids).slice(0, 3).map(a => textes.mots[a.k][a.haut]);
  }

  function reagir(s, i, r) {
    s.reactions[i] = r;
    s.favoris = s.favoris.filter(q => q !== i);
    if (r === 'o') s.favoris.push(i);
  }

  /** Nombre de questions de goût pas encore posées. */
  const questionsRestantes = s => themesTires.flatMap(t => THEMES[t]).filter(q => !s.posees.includes(q[0])).length;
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

  /**
   * Le miroir, une fois par partie : { aime, dit, noms }, ou null s'il n'y a rien de net à montrer.
   * aime : traits [code, 0 ou 1] fréquents parmi les coups de cœur, bien plus que dans la base et que parmi les refus.
   * dit : traits demandés dans les questions, mais rares parmi les coups de cœur. noms : les coups de cœur en exemple.
   */
  function miroir(s) {
    const juges = Object.keys(s.reactions).map(Number), oui = s.favoris.filter(i => s.reactions[i] === 'o');
    if (s.miroir || juges.length < MIROIR.reactions || oui.length < MIROIR.favoris) return null;
    const refuses = juges.filter(i => !oui.includes(i)), tous = possibles(s), demande = {};
    for (const [t, k, rangs] of s.trace?.reponses ?? []) {
      if (t === 'S') for (const z of rangs) for (const [a, e] of Object.entries(parCode[k]?.[1][z][0] ?? {})) demande[a] = (demande[a] ?? 0) + e;
    }
    const a = (i, k, haut) => (haut ? prenoms[i].v[rang[k]] >= 6 : prenoms[i].v[rang[k]] <= 3);
    const part = (l, k, haut) => (l.length ? l.filter(i => a(i, k, haut)).length / l.length : 0);
    const traits = TRAITS.flatMap(k => [1, 0].map(haut => ({ k, haut }))).filter(({ k, haut }) => textes.mots[k][haut])
      .map(({ k, haut }) => ({ k, haut, oui: part(oui, k, haut), tous: part(tous, k, haut), non: part(refuses, k, haut), demande: (demande[k] ?? 0) * (haut ? 1 : -1) }));
    const aime = traits.filter(t => t.oui >= MIROIR.part && t.oui - t.tous >= MIROIR.surTous && t.oui - t.non >= MIROIR.surRefuses && t.demande < .5)
      .sort((x, y) => (y.oui - y.tous) - (x.oui - x.tous)).slice(0, 2);
    if (!aime.length) return null;
    const dit = traits.filter(t => t.demande >= .5 && t.oui <= MIROIR.dementi).slice(0, 2), code = t => [t.k, t.haut];
    return { aime: aime.map(code), dit: dit.map(code), noms: oui.filter(i => a(i, aime[0].k, aime[0].haut)) };
  }
  /** explorer : on penche vers ce que le joueur aime, et ce qu'il avait dit sans l'aimer ne compte plus. Sinon, rien ne change. */
  function repondreMiroir(s, explorer) {
    const { aime, dit } = miroir(s), mot = ([k, haut]) => textes.mots[k][haut];
    if (explorer) {
      for (const [k] of dit) juger(s, seul(k), 0, PRECIS);
      for (const [k, haut] of aime) juger(s, seul(k), haut ? .36 : -.36, PRECIS);
    }
    s.miroir = { aime, dit, explorer };
    s.journal.push(`${textes.miroir.titre} (${aime.map(mot).join(', ')}) → ${explorer ? mots.oui : mots.non}`);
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

  return { reflexion, miroir, repondreMiroir, questionsRestantes, avancementQuestions, demanderQuestions, finalePossible, finaleConseillee, reporterFinale, demarrerFinale, duelFinale, choisirFinale, avancementFinale, finalistes, prenoms, nouvellePartie, trouver, possibles, classement, prochaineQuestion, repondre, composerListe, raisons, reagir, affiner, tenirCompte, noter, rangs, parents, nuances, niveau };
}
