import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMoteur, QUESTIONS } from '../moteur.js';
import { LANGUES, choisirLangue } from '../langues/commun.js';

const lire = f => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const base = JSON.parse(lire('donnees/base.json')), html = lire('index.html');
const textes = Object.fromEntries(await Promise.all(Object.keys(LANGUES).map(async l => [l, (await import(`../langues/${l}.js`)).default])));
const { fr, ...autres } = textes;

/** Forme d'un texte : clés, longueur des listes, nombre de paramètres. */
const forme = v => (typeof v === 'function' ? `f${v.length}` : Array.isArray(v) ? v.map(forme)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, forme(w)])) : 'texte');

test('chaque langue a tous les textes', () => {
  const { lieux, ...attendu } = fr;
  for (const [l, { lieux: _, accueil, ...t }] of Object.entries(autres)) {
    assert.deepEqual(forme(t), forme(attendu), l);
    const cles = [...html.matchAll(/data-t(?:-label)?="(\w+)"/g)].map(a => a[1]);
    assert.deepEqual(Object.keys(accueil).sort(), [...new Set([...cles, 'titrePage', 'description'])].sort(), l);
  }
});

test('chaque question a un texte par réponse', () => {
  for (const [l, t] of Object.entries(textes)) {
    assert.equal(Object.keys(t.questions).length, QUESTIONS.length, l);
    for (const [k, choix] of QUESTIONS) assert.equal(t.questions[k][1].length, choix.length, `${l} ${k}`);
  }
});

test('chaque pays cité dans la base est traduit', () => {
  const lieux = new Set(base.prenoms.map(p => p.ailleurs).filter(Boolean));
  for (const [l, t] of Object.entries(autres)) for (const x of lieux) assert.ok(t.lieux[x], `${l} : ${x}`);
});

test('les prénoms cités en exemple existent et illustrent bien la réponse', () => {
  const m = creerMoteur(base);
  for (const [l, t] of Object.entries(textes)) for (const [k, choix] of QUESTIONS) t.questions[k][1].forEach((texte, z) => {
    for (const [, ...noms] of texte.matchAll(/\{(.+?)\|(.+?)\}/g)) noms.forEach((n, g) => {
      const p = m.prenoms[m.trouver(n)];
      assert.ok(p && ['fm'[g], 'x'].includes(p.g), `${l} ${k} : ${n}`);
      const [a, sens] = Object.entries(choix[z][0])[0], j = base.attributs.indexOf(a);
      assert.ok((p.x[j] - (a === 'voy' ? -.1 : 0)) * sens > 0, `${l} ${k} : ${n}, ${a} = ${p.v[j]}`);
    });
  });
});

test('le moteur parle la langue demandée', () => {
  for (const [l, t] of Object.entries(textes)) {
    const m = creerMoteur(base, [], t), s = m.nouvellePartie({ genre: 'f', langue: l });
    s.question = { t: 'S', k: 'fin' };
    m.repondre(s, 0);
    s.question = { t: 'R', a: m.trouver('Alma') };
    m.repondre(s, 1);
    m.repondre(s, 0);
    assert.equal(s.o.langue, l);
    assert.ok(s.journal[0].startsWith(t.questions.fin[0]) && s.journal[0].endsWith('Alma'));
    assert.equal(s.journal[1], `Alma → ${t.reactions.son}`);
    assert.ok(m.nuances(0).every(a => a[1]));
  }
});

test('la langue vient de l’adresse, du dernier choix, puis du navigateur', () => {
  assert.equal(choisirLangue(['de', 'fr', 'en-US']), 'de');
  assert.equal(choisirLangue([null, null, 'pt-BR', 'en']), 'pt');
  assert.equal(choisirLangue(['xx', null, 'ja', 'it']), 'it');
  assert.equal(choisirLangue([null, null, 'ja']), 'en');
});
