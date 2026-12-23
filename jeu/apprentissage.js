// Apprend des parties enregistrées. Trois choses, par ordre de vitesse :
//   attraits  un prénom plaît plus, ou moins, que ses notes ne le laissent prévoir ;
//   aussi     deux prénoms sont souvent aimés par les mêmes joueurs, au-delà de leur style ;
//   styles    une note de style est à corriger : le prénom plaît à ceux qui aiment un style qu'on ne lui prêtait pas.
//
// Pas de seuil : chaque correction part de zéro et grandit avec le nombre de réactions qui vont dans le même sens
// (moyenne a posteriori d'un modèle gaussien). Un joueur seul ne la déplace presque pas.
import { creerMoteur, REACTION, QUESTIONS } from './moteur.js';

// Notes qu'on peut corriger : les impressions. Pas les faits (longueur, fréquence...), ni la facilité à l'étranger, qui filtre.
export const STYLES = ['dou', 'ret', 'cla', 'mod', 'boh', 'chi', 'dec', 'rom', 'nat', 'ant', 'rel', 'esp', 'F', 'A', 'N', 'M', 'C', 'S', 'R', 'H'];

const BRUIT = .5;          // variance d'une réaction, une fois les goûts du joueur connus
const DOUTE_ATTRAIT = .06; // variance attendue des attraits
const DOUTE_STYLE = .15;   // variance attendue des erreurs de note, en écarts types
const DOUTE_JOUEUR = .1;   // variance attendue entre joueurs plus ou moins généreux
const PRUDENCE_AUSSI = 12; // réactions communes fictives, sans lien, ajoutées à chaque paire
const ATTRAIT_MAX = .4, STYLE_MAX = 1, VOISINS = 8, AUSSI_MIN = .02;
const REACTIONS_MIN = 5;

const borner = (x, max) => Math.max(-max, Math.min(max, x));
const arrondir = x => Math.round(x * 100) / 100;
const produit = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

/** Rejoue une partie : rend les goûts appris et l'écart entre chaque réaction et ce que les autres réactions laissaient prévoir. */
export function rejouer(m, partie) {
  const s = m.nouvellePartie({ genre: partie.genre }), c = partie.contenu, reactions = new Map();
  const rang = n => m.rangs.get(n);
  for (const [type, ...r] of c.reponses) {
    const noms = r.slice(0, -1).map(rang);
    if (type === 'S') {
      const q = QUESTIONS.find(z => z[0] === r[0]);
      if (!q || !r[1].length || r[1].some(i => i >= q[2].length)) continue;
      s.question = { t: 'S', k: r[0] };
      m.repondre(s, r[1]);
    } else if (noms.includes(undefined)) continue; // prénom retiré de la base
    else if (type === 'R') {
      reactions.set(noms[0], r[1]);
      if (r[1] === 'o' || r[1] === 'n') { s.question = { t: 'R', a: noms[0] }; m.repondre(s, r[1] === 'o' ? 0 : 2); }
      else { s.question = { t: 'P', a: noms[0] }; const l = m.nuances(noms[0]); const z = l.findIndex(a => a[0] === r[1]); m.repondre(s, z < 0 ? l.length : z); }
    } else {
      s.question = type === 'D' ? { t: 'D', a: noms[0], b: noms[1] } : { t: 'T', l: noms };
      m.repondre(s, r.at(-1));
    }
  }
  for (const [n] of c.listes.flat()) {
    const i = rang(n), r = c.reactions[n];
    if (i === undefined || !r || reactions.has(i)) continue;
    reactions.set(i, r);
    m.reagir(s, i, r);
    s.liste = [{ i }];
    m.tenirCompte(s);
  }
  // Une partie trop courte, ou où tout reçoit la même réponse, n'apprend rien.
  const avis = [...reactions].filter(([, r]) => r !== 'con'); // « on connaît quelqu'un » ne dit rien du prénom
  if (avis.length < REACTIONS_MIN || new Set(avis.map(a => a[1])).size < 2) return null;

  const note = m.noter(s);
  const ecarts = avis.map(([i, r]) => {
    const x = m.prenoms[i].x, [y, bruit] = REACTION[r] ?? REACTION.p;
    // Goûts sans cette réaction : sinon le joueur semble toujours avoir été bien prévu.
    const h = Math.min(.9, x.reduce((t, a, j) => t + a * produit(s.P[j], x), 0) / bruit), su = produit(x, s.w);
    const sans = (su - h * y) / (1 - h);
    return { i, aime: r === 'o', e: y - (note(i) - su + sans), v: BRUIT + h * bruit / (1 - h) };
  });
  // Joueur généreux ou difficile : son écart moyen ne doit rien aux prénoms.
  return { w: s.w, ecarts, precision: ecarts.reduce((t, a) => t + 1 / a.v, 0), somme: ecarts.reduce((t, a) => t + a.e / a.v, 0) };
}

/** Résout A x = b, A symétrique définie positive. */
function resoudre(A, b) {
  const n = b.length, M = A.map((l, i) => [...l, b[i]]);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const f = M[j][i] / M[i][i];
    if (f) for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k];
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { x[i] = M[i][n]; for (let j = i + 1; j < n; j++) x[i] -= M[i][j] * x[j]; x[i] /= M[i][i]; }
  return x;
}

/** parties : [{ genre, contenu }]. Rend { parties, attraits, styles, aussi }, à donner à creerMoteur. */
export function apprendre(base, liens, parties) {
  const m = creerMoteur(base, liens), rangs = STYLES.map(k => base.attributs.indexOf(k));
  const jeux = parties.map(p => rejouer(m, p)).filter(Boolean);
  // Écart moyen général, puis écart propre à chaque joueur.
  const general = jeux.reduce((t, j) => t + j.somme, 0) / (jeux.reduce((t, j) => t + j.precision, 0) || 1);
  const avis = new Map();
  for (const j of jeux) {
    const propre = (j.somme - general * j.precision) / (j.precision + 1 / DOUTE_JOUEUR), f = [1, ...rangs.map(k => j.w[k])];
    for (const a of j.ecarts) {
      a.e -= general + propre;
      if (!avis.has(a.i)) avis.set(a.i, []);
      avis.get(a.i).push({ a, f });
    }
  }
  const attraits = {}, styles = {}, doutes = [DOUTE_ATTRAIT, ...STYLES.map(() => DOUTE_STYLE)];
  for (const [i, l] of avis) {
    const A = doutes.map((d, z) => doutes.map((_, y) => (z === y ? 1 / d : 0))), b = doutes.map(() => 0);
    for (const { a, f } of l) for (let z = 0; z < f.length; z++) {
      b[z] += f[z] * a.e / a.v;
      for (let y = 0; y < f.length; y++) A[z][y] += f[z] * f[y] / a.v;
    }
    const x = resoudre(A, b);
    for (const { a, f } of l) a.e -= produit(f, x); // ce qui reste sert à « aussi »
    const n = m.prenoms[i].n, attrait = arrondir(borner(x[0], ATTRAIT_MAX));
    if (attrait) attraits[n] = attrait;
    const corrections = STYLES.map((k, z) => [k, arrondir(borner(x[z + 1], STYLE_MAX))]).filter(c => Math.abs(c[1]) >= .03);
    if (corrections.length) styles[n] = Object.fromEntries(corrections);
  }
  // Deux prénoms aimés ensemble plus souvent que prévu. Au moins un des deux est aimé : « ni l'un ni l'autre » apprend peu.
  const paires = new Map(), N = m.prenoms.length;
  for (const { ecarts } of jeux) for (let x = 0; x < ecarts.length; x++) for (let y = 0; y < x; y++) {
    const [p, q] = ecarts[x].i < ecarts[y].i ? [ecarts[x], ecarts[y]] : [ecarts[y], ecarts[x]];
    if (!p.aime && !q.aime) continue;
    const c = p.i * N + q.i, t = paires.get(c) ?? [0, 0];
    t[0] += p.e * q.e;
    t[1]++;
    paires.set(c, t);
  }
  const voisins = new Map();
  for (const [c, [somme, n]] of paires) {
    const force = arrondir(somme / (BRUIT * (n + PRUDENCE_AUSSI)));
    if (force < AUSSI_MIN) continue;
    const p = Math.floor(c / N), q = c % N;
    for (const [de, vers] of [[p, q], [q, p]]) { if (!voisins.has(de)) voisins.set(de, []); voisins.get(de).push([m.prenoms[vers].n, force]); }
  }
  const aussi = Object.fromEntries([...voisins].map(([i, l]) => [m.prenoms[i].n, l.sort((a, b) => b[1] - a[1]).slice(0, VOISINS)]));
  return { parties: jeux.length, attraits, styles, aussi };
}
