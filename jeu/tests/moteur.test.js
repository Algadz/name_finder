import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMoteur, SEQUENCE, QUESTIONS } from '../moteur.js';

const lire = f => readFileSync(new URL(`../../donnees/${f}`, import.meta.url), 'utf8');
const base = JSON.parse(lire('base.json'));
const liens = lire('notes/liens.csv').trim().split('\n').slice(1).map(l => l.split(',', 2));
const m = creerMoteur(base, liens);

// Hasard reproductible.
const graine = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

function jouer(options, n, choisir = (q, h) => Math.floor(h() * (q.t === 'S' ? QUESTIONS.find(z => z[0] === q.k)[2].length : q.t === 'D' ? 4 : 3))) {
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
    for (const { i } of s.liste) { assert.ok(!vus.has(i)); vus.add(i); m.reagir(s, i, ['o', 'n', 'son', 'sty', 'fre', 'con', 'p'][vus.size % 7]); }
    m.affiner(s);
    assert.ok(s.w.every(Number.isFinite));
  }
  assert.ok(vus.size > 20);
});
