import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { retenir } from '../sauvegarde.js';
import { creerMoteur, adapter, plusieursReponses, SEQUENCE, QUESTIONS, THEMES } from '../moteur.js';

const lire = f => readFileSync(new URL(`../../donnees/${f}`, import.meta.url), 'utf8');
const base = JSON.parse(lire('base.json'));
const liens = lire('notes/liens.csv').trim().split('\n').slice(1).map(l => l.split(',', 2));
const m = creerMoteur(base, liens);

// Hasard reproductible.
const graine = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

function jouer(options, n, choisir = (q, h) => Math.floor(h() * (q.t === 'S' ? QUESTIONS.find(z => z[0] === q.k)[1].length : q.t === 'P' ? 7 : q.t === 'R' ? 3 : 4))) {
  const h = graine(n), s = m.nouvellePartie(options);
  while (s.qn < SEQUENCE.length) {
    s.question = m.prochaineQuestion(s, h);
    m.repondre(s, choisir(s.question, h));
  }
  s.liste = m.composerListe(s);
  return s;
}

test('une partie donne 8 prénoms distincts, conformes et sans parents entre eux', () => {
  for (const genre of ['f', 'm', 'a']) for (const allemand of [false, true]) for (let n = 1; n <= 10; n++) {
    const l = jouer({ genre, allemand, anglais: allemand }, n).liste.map(a => a.i);
    assert.equal(new Set(l).size, 8);
    for (const i of l) {
      const p = m.prenoms[i];
      if (genre !== 'a') assert.ok([genre, 'x'].includes(p.g), p.n);
      if (allemand) assert.ok(p.v[base.attributs.indexOf('all')] >= 7, p.n);
      for (const j of l) assert.ok(i === j || !m.parents(i, j));
    }
  }
});

test('un prénom déjà en tête est reconnu par ses autres graphies et pas reproposé', () => {
  const s = m.nouvellePartie({ enTete: 'margot et JULES' });
  assert.deepEqual(s.o.connus.map(i => m.prenoms[i].n).sort(), ['Jules', 'Margaux']);
  assert.ok(!m.possibles(s).some(i => s.o.connus.includes(i)));
});

test('aimer le rétro fait monter les prénoms rétro', () => {
  const ret = base.attributs.indexOf('ret');
  const note = i => {
    const s = m.nouvellePartie();
    s.question = { t: 'S', k: 'aieul' };
    m.repondre(s, i);
    return m.classement(s).slice(0, 20).reduce((t, [p]) => t + m.prenoms[p].v[ret], 0) / 20;
  };
  assert.ok(note(0) > 7 && note(2) < 2);
});

test('affiner ne remontre aucun prénom, jusqu’à épuisement', () => {
  const s = jouer({ genre: 'f', allemand: true, anglais: true }, 3), vus = new Set();
  while (s.liste.length) {
    for (const { i } of s.liste) { assert.ok(!vus.has(i)); vus.add(i); m.reagir(s, i, ['o', 'n', 'son', 'sty', 'fre', 'lon', 'epe', 'con', 'p'][vus.size % 9]); }
    m.affiner(s);
    assert.ok(s.w.every(Number.isFinite));
  }
  assert.ok(vus.size > 20);
});

test('chaque partie pose les 4 questions fixes, un trio et 15 étapes', () => {
  for (const genre of ['f', 'm', 'a']) for (let n = 1; n <= 10; n++) {
    const types = [], h = graine(n), s = m.nouvellePartie({ genre });
    while (s.qn < SEQUENCE.length) {
      s.question = m.prochaineQuestion(s, h);
      types.push(s.question.t);
      m.repondre(s, 0);
    }
    assert.equal(types.length, 15);
    assert.equal(types.filter(t => t === 'T').length, 1);
    for (const k of ['rarete', 'autrefois', 'image', 'airs']) assert.ok(THEMES[k].some(q => s.posees.includes(q[0])));
    assert.equal(new Set(s.posees).size, s.posees.length);
    assert.equal(new Set(s.vus).size, s.vus.length);
  }
});

test('un presque demande ce qui coince, sans avancer d’étape', () => {
  const s = m.nouvellePartie(), i = m.trouver('Joséphine'), lon = base.attributs.indexOf('lon');
  s.question = { t: 'R', a: i };
  m.repondre(s, 1);
  assert.deepEqual([s.question, s.qn], [{ t: 'P', a: i }, 0]);
  const choix = m.nuances(i).findIndex(a => a[1] === 'Trop long');
  m.repondre(s, choix);
  assert.equal(s.qn, 1);
  assert.ok(s.w[lon] < 0);
});

test('« on connaît quelqu’un » écarte le prénom, mais en retient le style', () => {
  const s = m.nouvellePartie(), i = m.trouver('Jules');
  s.question = { t: 'P', a: i };
  m.repondre(s, m.nuances(i).findIndex(a => a[0] === 'con'));
  assert.ok(m.classement(s).every(a => a[0] !== i) && s.w[base.attributs.indexOf('ret')] * m.prenoms[i].x[base.attributs.indexOf('ret')] > 0);
});

test('plusieurs airs peuvent être choisis ensemble', () => {
  const s = m.nouvellePartie();
  s.question = { t: 'S', k: 'ori' };
  m.repondre(s, [0, 4]);
  assert.ok(s.w[base.attributs.indexOf('F')] > 0 && s.w[base.attributs.indexOf('C')] > 0);
});

test('la fratrie oriente, les prénoms à éviter non, et aucun n’est proposé', () => {
  const s = m.nouvellePartie({ fratrie: 'Louise' }), e = m.nouvellePartie({ eviter: 'Hugo' });
  assert.ok(s.w.some(q => q !== 0) && !m.possibles(s).includes(m.trouver('Louise')));
  assert.ok(e.w.every(q => q === 0) && !m.possibles(e).includes(m.trouver('Hugo')));
});

test('les prénoms cités en exemple suivent le genre cherché', () => {
  assert.deepEqual(['f', 'm', 'a'].map(g => adapter('comme {Alma|Hugo}', g)), ['comme Alma', 'comme Hugo', 'comme Alma ou Hugo']);
});

const reaction = (nom, i, options = { genre: 'f' }) => {
  const s = m.nouvellePartie(options);
  s.question = { t: 'R', a: m.trouver(nom) };
  m.repondre(s, i);
  return s;
};
const rang = (s, nom) => m.classement(s).findIndex(a => m.prenoms[a[0]].n === nom);
const note = (nom, k) => m.prenoms[m.trouver(nom)].v[base.attributs.indexOf(k)];

test('un non apprend nettement moins qu’un oui', () => {
  const force = s => Math.hypot(...s.w);
  assert.ok(force(reaction('Euphrasie', 2)) < .4 * force(reaction('Euphrasie', 0)));
});

test('« trop donné » garde le style et ne vise que les prénoms aussi donnés', () => {
  const s = reaction('Louise', 1), avant = rang(s, 'Augustine');
  m.repondre(s, m.nuances(m.trouver('Louise')).findIndex(a => a[0] === 'fre'));
  assert.ok(rang(s, 'Augustine') < avant && s.w[base.attributs.indexOf('ret')] > 0);
  assert.equal(s.w[base.attributs.indexOf('fre')], 0);
  assert.ok(s.plafond > 0 && JSON.parse(JSON.stringify(s)).plafond === s.plafond);
});

test('un prénom mixte jamais donné à une fille n’est pas proposé pour une fille', () => {
  const noms = genre => m.possibles(m.nouvellePartie({ genre })).map(i => m.prenoms[i].n);
  assert.ok(!noms('f').includes('Gontran') && noms('m').includes('Gontran'));
  assert.ok(noms('f').includes('Charlie') && noms('m').includes('Charlie'));
});

test('un prénom aimé pendant les questions devient coup de cœur et n’est pas remontré', () => {
  const s = reaction('Zélie', 0), i = m.trouver('Zélie');
  assert.ok(s.favoris.includes(i) && !m.composerListe(s).some(a => a.i === i));
});

test('désuet distingue les prénoms oubliés de ceux qui sont revenus', () => {
  for (const n of ['Euphrasie', 'Yvonne', 'Odile']) assert.ok(note(n, 'des') >= 7, n);
  for (const n of ['Victoire', 'Louise', 'Suzanne', 'Arlo']) assert.ok(note(n, 'des') <= 2, n);
});

test('« Français » fait reculer les airs non choisis', () => {
  const s = m.nouvellePartie();
  s.question = { t: 'S', k: 'ori' };
  m.repondre(s, [0]);
  assert.ok(s.w[base.attributs.indexOf('F')] > 0 && ['A', 'N', 'S', 'R'].every(k => s.w[base.attributs.indexOf(k)] < 0));
});

test('un prénom très rare recule, sauf si le joueur aime la rareté', () => {
  const s = m.nouvellePartie({ genre: 'f' }), avant = rang(s, 'Gersende');
  s.question = { t: 'S', k: 'compliment' };
  m.repondre(s, 1);
  assert.ok(s.rare && rang(s, 'Gersende') < avant);
});

const NOMS = 'Pia Victoria Élisabeth Roxane Juliette Gina Maxine Alice Adèle Albane Rose Valentine Olympe Victoire Ninon Clémence Charlotte Faustine Joy Grace Charlie Valentina Billie Lison Zoé Angèle Romy Nina Flora Louise Suzanne'.split(' ');
const avecFavoris = n => {
  const s = m.nouvellePartie({ genre: 'f' });
  for (const x of NOMS.slice(0, n)) m.reagir(s, m.trouver(x), 'o');
  return s;
};

test('la finale garde de 3 à 5 prénoms, et l’état survit à une sauvegarde', () => {
  for (let n = 6; n <= 31; n++) {
    let s = avecFavoris(n), k = 0;
    const h = graine(n);
    assert.ok(m.demarrerFinale(s));
    const prevu = m.avancementFinale(s).total;
    while (m.duelFinale(s)) {
      s = JSON.parse(JSON.stringify(s));
      m.choisirFinale(s, h() < .5 ? 0 : 1);
      k++;
    }
    assert.equal(k, prevu);
    assert.ok(k < n);
    const l = m.finalistes(s);
    assert.ok(l.length >= 3 && l.length <= 5, `${n} : ${l.length}`);
    assert.ok(l.every(i => s.favoris.includes(i)));
    assert.equal(s.favoris.length, n);
  }
});

test('garder toujours les deux finit quand même, sans rejouer un duel', () => {
  const s = avecFavoris(8), vus = new Set();
  m.demarrerFinale(s);
  while (m.duelFinale(s)) {
    const c = [...m.duelFinale(s)].sort().join();
    assert.ok(!vus.has(c));
    vus.add(c);
    m.choisirFinale(s, 2);
  }
  assert.equal(m.finalistes(s).length, 5);
});

test('la finale est conseillée à 10 coups de cœur ou après deux listes sans', () => {
  assert.equal(m.finaleConseillee(avecFavoris(9)), null);
  const s = avecFavoris(10);
  assert.equal(m.finaleConseillee(s), 'assez');
  m.reporterFinale(s);
  assert.equal(m.finaleConseillee(s), null);
  for (const x of NOMS.slice(10, 15)) m.reagir(s, m.trouver(x), 'o');
  assert.equal(m.finaleConseillee(s), 'assez');
  const p = avecFavoris(6);
  for (let t = 0; t < 2; t++) {
    p.liste = m.composerListe(p);
    for (const { i } of p.liste) m.reagir(p, i, 'n');
    m.affiner(p);
  }
  assert.equal(m.finaleConseillee(p), 'panne');
  assert.equal(m.demarrerFinale(avecFavoris(5)), false);
});

test('une réponse de goût n’élimine aucun prénom, et n’écarte pas tous les prénoms courants', () => {
  for (const genre of ['f', 'm']) for (const [k, choix] of QUESTIONS) choix.forEach((_, z) => {
    const s = m.nouvellePartie({ genre }), n = m.classement(s).length;
    s.question = { t: 'S', k };
    m.repondre(s, plusieursReponses(k) ? [z] : z);
    const r = m.classement(s), courants = r.map((a, q) => [m.prenoms[a[0]], q]).filter(a => a[0].moyenne_2023_2025 >= 300);
    assert.equal(r.length, n);
    assert.ok(courants.filter(a => a[1] > n / 2).length < .25 * courants.length, `${genre} ${k} ${z}`);
  });
});

test('la seconde chance ne dépend pas des réponses aux questions', () => {
  const s = m.nouvellePartie({ genre: 'f' });
  s.question = { t: 'S', k: 'ori' };
  m.repondre(s, [6]);
  assert.ok(s.sansQuestions.w.every(q => q === 0) && s.w.some(q => q !== 0));
  assert.equal(m.composerListe(s).length, 8);
  delete s.sansQuestions; // partie enregistrée avant cette règle
  assert.equal(m.composerListe(s).length, 8);
});

test('« Affiner avec d’autres questions » pose des lots de 4, jamais deux fois la même, puis redonne une liste', () => {
  const s = jouer({ genre: 'f' }, 5), h = graine(9), lots = [];
  const restantes = m.questionsRestantes(s), themes = k => Object.keys(THEMES).find(t => THEMES[t].some(q => q[0] === k));
  assert.equal(new Set(s.posees.map(themes)).size, 7);
  const [vu, ...reste] = s.liste.map(a => a.i);
  m.reagir(s, vu, 'o');
  while (m.demanderQuestions(s)) {
    assert.equal(s.liste, null);
    assert.equal(m.demanderQuestions(s), false);
    let n = 0;
    while (m.avancementQuestions(s)) {
      assert.equal(m.avancementQuestions(s).faits, n);
      s.question = m.prochaineQuestion(s, h);
      assert.equal(s.question.t, 'S');
      m.repondre(s, 0);
      n++;
    }
    lots.push(n);
    s.liste = m.composerListe(s);
    assert.equal(s.liste.length, 8);
    assert.ok(!s.liste.some(a => a.i === vu));
  }
  assert.equal(lots.reduce((a, b) => a + b), restantes);
  assert.ok(lots.slice(0, -1).every(n => n === 4));
  assert.equal(new Set(s.posees).size, s.posees.length);
  // Les 12 thèmes pas encore abordés passent avant qu'un thème revienne.
  assert.equal(new Set(s.posees.slice(0, 19).map(themes)).size, 19);
  assert.ok(s.favoris.includes(vu) && reste.every(i => !s.montres.includes(i) && !s.refuses.includes(i)));
});

test('une nouvelle partie change de questions, de trio et de prénoms', () => {
  for (const genre of ['f', 'm']) {
    const h = graine(21);
    let recents = {}, avant = null;
    for (let partie = 0; partie < 6; partie++) {
      const s = m.nouvellePartie({ genre, recents }), noms = [];
      while (s.qn < SEQUENCE.length) {
        const q = s.question = m.prochaineQuestion(s, h), l = [q.a, q.b, ...(q.l ?? [])].filter(i => i !== undefined).map(i => m.prenoms[i].n);
        noms.push(...l);
        recents = retenir(recents, { code: q.k, noms: l });
        m.repondre(s, plusieursReponses(q.k) ? [0] : 0);
      }
      if (avant) {
        assert.ok(!s.posees.some(k => avant.posees.includes(k)), `questions de la partie ${partie}`);
        assert.ok(!noms.some(n => avant.noms.includes(n)), `prénoms de la partie ${partie}`);
      }
      avant = { posees: s.posees, noms };
    }
  }
});

test('chaque question a un code unique et des effets connus', () => {
  assert.equal(new Set(QUESTIONS.map(q => q[0])).size, QUESTIONS.length);
  for (const [k, choix] of QUESTIONS) for (const [effets] of choix) assert.ok(Object.keys(effets).every(e => base.attributs.includes(e)), k);
});

test('une partie enregistrée avant la réserve de questions continue', () => {
  const s = m.nouvellePartie({ genre: 'f' });
  delete s.recents;
  s.qn = 7;
  s.posees = ['classe', 'aieul', 'compliment', 'ori'];
  assert.equal(m.prochaineQuestion(s, graine(3)).t, 'S');
});

test('la première liste mêle les réponses et des contrastes, les suivantes non', () => {
  const x = i => m.prenoms[i].x, ecart = l => l.reduce((t, i) => t + l.reduce((u, j) => u + Math.hypot(...x(i).map((a, z) => a - x(j)[z])), 0), 0);
  let premiere = 0, suivante = 0;
  for (let n = 1; n <= 20; n++) {
    const s = jouer({ genre: n % 2 ? 'f' : 'm' }, n);
    premiere += ecart(s.liste.map(a => a.i));
    const t = { ...s, montres: [m.classement(s).at(-1)[0]] }; // comme si une liste était déjà passée
    suivante += ecart(m.composerListe(t).map(a => a.i));
  }
  assert.ok(premiere > suivante * 1.1, `${premiere} / ${suivante}`);
});

// Une partie où le joueur se dit classique, puis n'aime que des prénoms courts et mixtes.
function partieContredite() {
  const s = m.nouvellePartie({ genre: 'f' }), v = (i, k) => m.prenoms[i].v[base.attributs.indexOf(k)];
  const tous = m.possibles(s), oui = tous.filter(i => v(i, 'mix') >= 7 && v(i, 'lon') <= 3 && v(i, 'cla') <= 5).slice(0, 7);
  const non = tous.filter(i => v(i, 'mix') <= 2 && v(i, 'lon') >= 5).slice(0, 9);
  const code = QUESTIONS.find(q => q[1].some(c => c[0].cla >= .5)), z = code[1].findIndex(c => c[0].cla >= .5);
  s.trace.reponses.push(['S', code[0], [z]]);
  for (const i of oui) m.reagir(s, i, 'o');
  return { s, oui, non };
}

test('le miroir attend assez de réactions, puis montre ce que les coups de cœur ont en commun', () => {
  const { s, oui, non } = partieContredite();
  assert.equal(m.miroir(s), null);
  for (const i of non) m.reagir(s, i, 'n');
  const vu = m.miroir(s);
  assert.ok(vu.aime.some(([k, haut]) => k === 'mix' && haut === 1), JSON.stringify(vu));
  assert.deepEqual(vu.dit, [['cla', 1]]);
  assert.ok(vu.noms.length && vu.noms.every(i => oui.includes(i)));
});

test('le miroir ne sort qu’une fois, et « continuer comme avant » ne change pas les goûts', () => {
  for (const explorer of [true, false]) {
    const { s, non } = partieContredite();
    for (const i of non) m.reagir(s, i, 'n');
    const avant = [...s.w], j = base.attributs.indexOf('mix');
    m.repondreMiroir(s, explorer);
    assert.equal(m.miroir(s), null);
    if (explorer) assert.ok(s.w[j] > avant[j]);
    else assert.deepEqual([...s.w], avant);
    JSON.parse(JSON.stringify(s.miroir));
  }
});

test('le miroir se tait quand les coups de cœur n’ont rien en commun', () => {
  let sortis = 0;
  for (let n = 1; n <= 30; n++) {
    const h = graine(n * 31), s = m.nouvellePartie({ genre: 'f' }), tous = m.possibles(s);
    for (let k = 0; k < 24; k++) m.reagir(s, tous[Math.floor(h() * tous.length)], h() < .4 ? 'o' : 'n');
    if (m.miroir(s)) sortis++;
  }
  assert.ok(sortis <= 6, `${sortis} sur 30`);
});
