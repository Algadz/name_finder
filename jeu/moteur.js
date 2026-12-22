// Moteur du jeu : estime les goûts du joueur à partir de ses réponses, puis classe les prénoms.
// Aucun accès à la page ici, pour pouvoir le tester avec Node.

const ORIGINES = ['F', 'A', 'N', 'M', 'C', 'S', 'R', 'H'];
const SON = ['lon', 'dou', 'voy'];
const STYLE = ['ret', 'mar', 'cla', 'mod', 'boh', 'chi', 'dec', 'rom'];

// Type de chaque question : S = situation, D = duel, O = origine, R = réaction à un prénom.
export const SEQUENCE = 'SDSDORDSDSRDSDR';

export const QUESTIONS = [
  ['classe', 'Trois enfants portent le même prénom dans sa classe.', [['Ça me gênerait', { fre: -1 }], ['Peu importe', { fre: 0 }], ['Plutôt rassurant', { fre: .8 }]]],
  ['aieul', 'Un prénom d’arrière-grand-parent, c’est…', [['Charmant', { ret: 1 }], ['Ça dépend', { ret: 0 }], ['Vieillot', { ret: -1 }]]],
  ['epeler', 'Devoir épeler son prénom toute sa vie…', [['À éviter', { epe: 1 }], ['Tant pis', { epe: 0 }], ['C’est une signature', { epe: -.7 }]]],
  ['ecole', 'Un prénom typique des années 80 ou 90 ?', [['J’aime bien', { mar: 1 }], ['Pourquoi pas', { mar: 0 }], ['Surtout pas', { mar: -1 }]]],
  ['vac', 'Vos vacances idéales ?', [['Van et feu de camp', { boh: 1, dec: .5 }], ['Maison de famille', { cla: .8, chi: .4 }], ['Grande ville', { mod: .9 }]]],
  ['huit', 'À 8 ans, vous imaginez votre enfant plutôt…', [['Genoux écorchés, baskets', { dec: .9, esp: .5 }], ['Un livre à la main', { rom: .8, chi: .5 }], ['Impossible à dire', { dec: 0, rom: 0 }]]],
  ['plaque', 'Son prénom sur la plaque d’un cabinet, à 50 ans…', [['Il doit inspirer confiance', { cla: 1 }], ['Ça ne compte pas', { cla: 0 }], ['Il doit se remarquer', { cla: -.6, fre: -.6 }]]],
  ['roman', 'Un prénom de personnage de roman ?', [['J’adore', { rom: 1 }], ['Pourquoi pas', { rom: 0 }], ['Trop', { rom: -1 }]]],
  ['nature', 'Une fleur, une pierre, une étoile dans son prénom ?', [['Oui, joli', { nat: 1 }], ['Pourquoi pas', { nat: 0 }], ['Pas pour nous', { nat: -.8 }]]],
  ['mytho', 'Ulysse, Achille, Daphné : la mythologie…', [['Ça me parle', { ant: 1 }], ['Sans avis', { ant: 0 }], ['Trop chargé', { ant: -.8 }]]],
  ['rel', 'Un prénom au lien religieux perceptible ?', [['C’est un plus', { rel: 1 }], ['Neutre', { rel: 0 }], ['À éviter', { rel: -1 }]]],
  ['son', 'À l’oreille, vous préférez…', [['Doux et rond', { dou: 1 }], ['Net et percutant', { dou: -1 }], ['Peu importe', { dou: 0 }]]],
  ['fin', 'À voix haute, il se termine plutôt…', [['Sur une voyelle, comme Alma ou Hugo', { voy: .9 }], ['Sur une consonne, comme Louise ou Victor', { voy: -.9 }], ['Peu importe', { voy: 0 }]]],
  ['long', 'Côté longueur ?', [['Court et vif', { lon: -1 }], ['Peu importe', { lon: 0 }], ['Long et ample', { lon: 1 }]]],
  ['mode', 'Un prénom que tout le monde commence à donner…', [['Bon signe', { hau: .9 }], ['Peu importe', { hau: 0 }], ['On passe', { hau: -.7, fre: -.4 }]]],
  ['chic', 'Un prénom un peu chic ?', [['Volontiers', { chi: 1 }], ['Sans plus', { chi: 0 }], ['Le plus simple possible', { chi: -.9, dec: .4 }]]],
  ['mix', 'Un prénom porté par les filles comme par les garçons ?', [['Ça me plaît', { mix: 1 }], ['Pourquoi pas', { mix: 0 }], ['Non', { mix: -1 }]]],
  ['ori', 'Quel air aimeriez-vous lui donner ?', [['Français', { F: 1 }], ['Anglo-saxon', { A: 1 }], ['Nordique', { N: 1 }], ['Du Sud', { M: 1 }], ['Breton', { C: 1 }], ['Slave', { S: 1 }], ['Arabe', { R: 1 }], ['Hébraïque', { H: 1 }], ['Peu importe', Object.fromEntries(ORIGINES.map(o => [o, 0]))]]],
];

// Mots d'explication : [note basse, note haute]. null = rien à dire.
const MOTS = {
  lon: ['court', 'ample'], dou: ['net à l’oreille', 'doux à l’oreille'], voy: ['terminé par une consonne', 'terminé par une voyelle'],
  epe: ['peu évident à écrire', 'facile à écrire'], ang: [null, 'à l’aise en anglais'], all: [null, 'à l’aise en allemand'],
  ret: ['sans air d’autrefois', 'au charme d’autrefois'], mar: ['pas marqué années 80-90', 'familier des années 80-90'],
  hau: ['hors des modes', 'dans l’air du temps'], fre: ['peu donné aujourd’hui', 'très donné aujourd’hui'],
  cla: ['hors des classiques', 'classique'], mod: [null, 'moderne'], boh: ['sage', 'un brin bohème'], chi: ['sans chichi', 'chic'],
  dec: ['élégant', 'décontracté'], rom: [null, 'romanesque'], nat: [null, 'inspiré de la nature'], ant: [null, 'venu de l’Antiquité'],
  rel: ['sans lien religieux marqué', 'lié à une tradition religieuse'], esp: ['posé', 'malicieux'], mix: [null, 'mixte'],
  F: [null, 'très français'], A: [null, 'à l’air anglo-saxon'], N: [null, 'à l’air nordique'], M: [null, 'à l’air du Sud'],
  C: [null, 'à l’air breton ou celtique'], S: [null, 'à l’air slave'], R: [null, 'à l’air arabe'], H: [null, 'à l’air hébraïque'],
};

export const simplifier = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const produit = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const moins = (a, b) => a.map((q, i) => q - b[i]);

/** base : contenu de donnees/base.json ; liens : paires de prénoms parents [[a, b], ...]. */
export function creerMoteur(base, liens = []) {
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
    x: p.v.map((a, j) => Math.max(-2.2, Math.min(2.2, (a - moy[j]) / ecart[j])) * (ORIGINES.includes(K[j]) ? .7 : 1)),
  }));

  // Deux prénoms parents (Théo et Théodore) ne figurent pas dans la même liste.
  const paires = new Set(liens.flatMap(([a, b]) => [a + '|' + b, b + '|' + a]));
  const parents = (i, j) => {
    const a = prenoms[i], b = prenoms[j];
    return paires.has(a.n + '|' + b.n) || a.cles[0].slice(0, 4) === b.cles[0].slice(0, 4);
  };

  // Mise à jour bayésienne : le joueur donne la note y à la direction x, avec un bruit R.
  function observer(s, x, y, R) {
    const p = fois(s.P, x), S = produit(x, p) + R, e = (y - produit(x, s.w)) / S;
    s.w = s.w.map((q, i) => q + p[i] * e);
    s.P = s.P.map((ligne, i) => ligne.map((q, j) => q - p[i] * p[j] / S));
  }

  const trouver = nom => prenoms.findIndex(p => p.cles.includes(simplifier(nom)));

  function nouvellePartie({ genre = 'a', anglais = false, allemand = false, famille = '', enTete = '' } = {}) {
    const connus = enTete.split(/[,;\n]+| et /).filter(t => t.trim())
      .flatMap(t => prenoms.flatMap((p, i) => (p.cles.includes(simplifier(t)) ? [i] : [])));
    const s = {
      o: { genre, anglais, allemand, famille, enTete, connus: [...new Set(connus)] },
      w: K.map(() => 0), P: K.map((_, i) => K.map((_, j) => (i === j ? 1 / D : 0))),
      vus: [], posees: [], refuses: [], favoris: [], journal: [], qn: 0, question: null,
      liste: null, reactions: {}, montres: [], tour: 1,
    };
    for (const i of s.o.connus) observer(s, prenoms[i].x, 1, .8);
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
    return (o.genre === 'a' || p.g === o.genre || p.g === 'x')
      && (!o.anglais || p.v[rang.ang] >= 7) && (!o.allemand || p.v[rang.all] >= 7) && !o.connus.includes(i);
  });
  const classement = s => possibles(s).filter(i => !s.refuses.includes(i))
    .map(i => [i, produit(prenoms[i].x, s.w) - heurt(prenoms[i], s.o.famille)]).sort((a, b) => b[1] - a[1]);

  // Choisit la question qui départage le mieux les prénoms encore bien placés.
  function prochaineQuestion(s, hasard = Math.random) {
    const type = SEQUENCE[s.qn];
    if (type === 'O') return { t: 'S', k: 'ori' };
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
    const tirer = c => c.sort((a, b) => b[1] - a[1])[Math.floor(hasard() * Math.min(3, c.length))][0];
    const situation = () => ({
      t: 'S',
      k: tirer(QUESTIONS.filter(q => !s.posees.includes(q[0]) && q[0] !== 'ori').map(q => [
        q[0],
        [...new Set(q[2].flatMap(a => Object.keys(a[1])))].reduce((g, k, i) => g + gain(seul(k), .01) / (i ? 2 : 1), 0),
      ])),
    });
    if (type === 'S') return situation();

    let c = r.map(a => a[0]).filter(i => !s.vus.includes(i));
    c = c.slice(0, Math.max(10, Math.ceil(c.length * (s.qn < 4 ? 1 : s.qn < 9 ? .6 : .35))));
    if (c.length < 2) return situation();
    if (type === 'R') return { t: 'R', a: tirer(c.slice(0, 15).map(i => [i, gain(prenoms[i].x, .5)])) };

    const duels = [];
    for (let z = 0; z < 160; z++) {
      const a = c[Math.floor(hasard() * c.length)], b = c[Math.floor(hasard() * c.length)];
      const ga = prenoms[a].g, gb = prenoms[b].g;
      if (a !== b && (s.o.genre !== 'a' || ga === gb || ga === 'x' || gb === 'x')) duels.push([[a, b], gain(moins(prenoms[a].x, prenoms[b].x), .5)]);
    }
    const [a, b] = duels.length ? tirer(duels) : c;
    return { t: 'D', a, b };
  }

  function repondre(s, i) {
    const q = s.question;
    if (q.t === 'S') {
      const [, titre, choix] = QUESTIONS.find(z => z[0] === q.k), [texte, effets] = choix[i];
      for (const k in effets) observer(s, seul(k), effets[k] * .36, effets[k] ? .012 : .02);
      s.posees.push(q.k);
      s.journal.push(`${titre} → ${texte}`);
    } else if (q.t === 'D') {
      const A = prenoms[q.a], B = prenoms[q.b];
      if (i < 2) observer(s, moins(A.x, B.x), i ? -1 : 1, .5);
      else for (const p of [A, B]) observer(s, p.x, i === 2 ? .8 : -.8, .6);
      s.vus.push(q.a, q.b);
      if (i === 3) s.refuses.push(q.a, q.b);
      s.journal.push(`${A.n} ou ${B.n} → ${[A.n, B.n, 'les deux', 'aucun'][i]}`);
    } else {
      observer(s, prenoms[q.a].x, [1.2, .4, -1][i], .5);
      s.vus.push(q.a);
      if (i === 2) s.refuses.push(q.a);
      s.journal.push(`${prenoms[q.a].n} ? → ${['oui', 'presque', 'non'][i]}`);
    }
    s.qn++;
    s.question = null;
  }

  function proximite(a, b) {
    const x = prenoms[a].x, y = prenoms[b].x;
    let q = 0;
    for (let i = 0; i < D; i++) q += (x[i] - y[i]) ** 2;
    return 1 - Math.sqrt(q / D) / 2;
  }

  // 6 prénoms bien classés et variés, puis 2 surprises plus éloignées.
  function composerListe(s) {
    const r = classement(s).filter(a => !s.montres.includes(a[0]) && !s.favoris.includes(a[0])), sortie = [];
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
    const base = sortie.length, reste = r.slice(0, Math.max(6, Math.ceil(r.length * .3)));
    while (sortie.length < base + 2 && extraire(reste, (u, pres) => .25 * u - pres));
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

  // Tient compte des réactions, puis prépare la liste suivante.
  function affiner(s) {
    for (const { i } of s.liste) {
      const r = s.reactions[i], x = prenoms[i].x;
      if (!r) continue;
      const garder = l => x.map((q, j) => (l.includes(K[j]) ? q : 0));
      if (r === 'o') observer(s, x, 1.3, .4);
      else if (r === 'n') observer(s, x, -1, .5);
      else if (r === 'p') observer(s, x, .4, .6);
      else if (r === 'son') observer(s, garder(SON), -.6, .1);
      else if (r === 'sty') observer(s, garder(STYLE), -.6, .1);
      else if (r === 'fre') observer(s, seul('fre'), -.36, .012);
      if (r !== 'o') s.refuses.push(i);
    }
    s.montres.push(...s.liste.map(a => a.i));
    s.tour++;
    s.liste = composerListe(s);
  }

  return { prenoms, nouvellePartie, trouver, possibles, classement, prochaineQuestion, repondre, composerListe, raisons, reagir, affiner, parents };
}
