import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMoteur, adapter, SEQUENCE, QUESTIONS } from '../moteur.js';

const lire = f => readFileSync(new URL(`../../donnees/${f}`, import.meta.url), 'utf8');
const base = JSON.parse(lire('base.json'));
const liens = lire('notes/liens.csv').trim().split('\n').slice(1).map(l => l.split(',', 2));
const m = creerMoteur(base, liens);

// Hasard reproductible.
const graine = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

function jouer(options, n, choisir = (q, h) => Math.floor(h() * (q.t === 'S' ? QUESTIONS.find(z => z[0] === q.k)[2].length : q.t === 'P' ? 7 : q.t === 'R' ? 3 : 4))) {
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
    for (const k of ['classe', 'aieul', 'compliment', 'ori']) assert.ok(s.posees.includes(k));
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

test('« on connaît quelqu’un » écarte le prénom sans toucher aux goûts', () => {
  const s = m.nouvellePartie(), i = m.trouver('Jules');
  s.question = { t: 'P', a: i };
  m.repondre(s, m.nuances(i).findIndex(a => a[0] === 'con'));
  assert.ok(s.w.every(q => q === 0) && s.refuses.includes(i));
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
