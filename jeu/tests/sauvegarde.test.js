import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMoteur, SEQUENCE } from '../moteur.js';
import { emballer, deballer } from '../sauvegarde.js';

const base = JSON.parse(readFileSync(new URL('../../donnees/base.json', import.meta.url), 'utf8'));
const copie = x => JSON.parse(JSON.stringify(x));

function partie(m) {
  const s = m.nouvellePartie({ genre: 'f', enTete: 'Alice', eviter: 'Emma' });
  while (s.qn < SEQUENCE.length) { s.question = m.prochaineQuestion(s); m.repondre(s, 0); }
  s.liste = m.composerListe(s);
  for (const a of s.liste) m.reagir(s, a.i, 'o');
  m.affiner(s);
  m.demarrerFinale(s);
  m.choisirFinale(s, 0);
  s.finalistes = m.finalistes(s);
  return s;
}

test('une partie se retrouve à l’identique avec la même base', () => {
  const m = creerMoteur(base), s = partie(m);
  assert.deepEqual(deballer(copie(emballer(s, m.prenoms, base.attributs)), m.prenoms, base.attributs), copie(s));
});

test('une partie survit à l’ajout et au retrait de prénoms', () => {
  const m = creerMoteur(base), s = partie(m), retire = m.prenoms[s.favoris[1]].n;
  const autre = { ...base, prenoms: [{ ...base.prenoms[0], n: 'Aaaa', graphies: [] }, ...base.prenoms.filter(p => p.n !== retire)] };
  const m2 = creerMoteur(autre), t = deballer(copie(emballer(s, m.prenoms, base.attributs)), m2.prenoms, base.attributs);
  const noms = (moteur, l) => l.map(i => moteur.prenoms[i].n), sans = l => l.filter(n => n !== retire);
  for (const k of ['favoris', 'vus', 'montres', 'refuses', 'finalistes']) assert.deepEqual(noms(m2, t[k]), sans(noms(m, s[k])), k);
  assert.deepEqual(noms(m2, t.liste.map(a => a.i)), sans(noms(m, s.liste.map(a => a.i))));
  assert.deepEqual(noms(m2, t.finale.restants), sans(noms(m, s.finale.restants)));
  assert.deepEqual(noms(m2, Object.keys(t.reactions)).sort(), sans(noms(m, Object.keys(s.reactions))).sort());
  while (m2.duelFinale(t)) m2.choisirFinale(t, 1);
  assert.ok(m2.finalistes(t).length <= 5);
});

test('une partie d’une autre grille d’attributs est oubliée', () => {
  const m = creerMoteur(base), p = copie(emballer(partie(m), m.prenoms, base.attributs));
  assert.equal(deballer(p, m.prenoms, base.attributs.slice(1)), null);
  assert.equal(deballer(null, m.prenoms, base.attributs), null);
});

test('une partie enregistrée avant ce format est reprise si la base est la même', () => {
  const m = creerMoteur(base), s = copie(partie(m)), signature = base.attributs.join() + base.prenoms.map(p => p.n).join();
  assert.deepEqual(deballer({ signature, s }, m.prenoms, base.attributs), s);
  assert.equal(deballer({ signature: signature + 'X', s }, m.prenoms, base.attributs), null);
});
