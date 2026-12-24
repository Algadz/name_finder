import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMoteur, QUESTIONS } from '../moteur.js';
import { adapterBase, fichierLangue } from '../base-langue.js';
import { LANGUES, choisirLangue } from '../langues/commun.js';

const lire = f => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const base = JSON.parse(lire('donnees/base.json')), html = lire('index.html');
const textes = Object.fromEntries(await Promise.all(Object.keys(LANGUES).map(async l => [l, (await import(`../langues/${l}.js`)).default])));
const { fr, ...autres } = textes;
const complements = Object.fromEntries(Object.keys(LANGUES).map(l => [l, fichierLangue(l) && JSON.parse(lire(fichierLangue(l)))]));
const bases = Object.fromEntries(Object.keys(LANGUES).map(l => [l, adapterBase(base, complements[l])]));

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

test('la cigogne ne s’excuse jamais et ne dit pas s’être trompée', () => {
  const excuse = /pardon|désolé|excus|oups|tromp|erreur|sorry|oops|mistake|wrong|perd[oó]n|lo siento|error|equivoc|tut mir leid|entschuldig|fehler|geirrt|desculp|engan|\berr[oe]|scus|sbagli|spiac/i;
  const repliques = v => (typeof v === 'function' ? [v('Alma')] : typeof v === 'string' ? [v] : Object.values(v).flatMap(repliques));
  for (const [l, { cigogne: { pense: { tri, ...pense }, ...reste } }] of Object.entries(textes)) {
    for (const r of [tri(1789), ...repliques(pense), ...repliques(reste)]) assert.doesNotMatch(r, excuse, l);
  }
});

test('chaque question a un texte par réponse', () => {
  for (const [l, t] of Object.entries(textes)) {
    assert.equal(Object.keys(t.questions).length, QUESTIONS.length, l);
    for (const [k, choix] of QUESTIONS) assert.equal(t.questions[k][1].length, choix.length, `${l} ${k}`);
  }
});

test('chaque pays cité dans la base est traduit', () => {
  for (const [l, t] of Object.entries(autres)) {
    const lieux = new Set(bases[l].prenoms.map(p => p.ailleurs).filter(Boolean));
    assert.ok(lieux.has('en France') && lieux.size > 5);
    for (const x of lieux) assert.ok(t.lieux[x], `${l} : ${x}`);
  }
});

test('les prénoms cités en exemple existent et illustrent bien la réponse', () => {
  for (const [l, t] of Object.entries(textes)) { const m = creerMoteur(bases[l]); for (const [k, choix] of QUESTIONS) t.questions[k][1].forEach((texte, z) => {
    for (const [, ...noms] of texte.matchAll(/\{(.+?)\|(.+?)\}/g)) noms.forEach((n, g) => {
      const p = m.prenoms[m.trouver(n)];
      assert.ok(p && ['fm'[g], 'x'].includes(p.g), `${l} ${k} : ${n}`);
      assert.equal(p.nom, n, `${l} ${k} : orthographe affichée`);
      assert.ok(!p.cache, `${l} ${k} : ${n} est masqué`);
      const [a, sens] = Object.entries(choix[z][0])[0], j = base.attributs.indexOf(a);
      if (l !== 'fr' && ['hau', 'mar'].includes(a)) return; // questions posées en français seulement
      assert.ok((p.x[j] - (a === 'voy' ? -.1 : 0)) * sens > 0, `${l} ${k} : ${n}, ${a} = ${p.v[j]}`);
    });
  }); }
});

test('le moteur parle la langue demandée', () => {
  for (const [l, t] of Object.entries(textes)) {
    const m = creerMoteur(bases[l], [], t), s = m.nouvellePartie({ genre: 'f', langue: l });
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

test('chaque langue a ses prénoms, ses niveaux de fréquence et son orthographe', () => {
  const m = Object.fromEntries(Object.entries(bases).map(([l, b]) => [l, creerMoteur(b)]));
  const fiche = (l, n) => m[l].prenoms[m[l].rangs.get(n)], niveau = (l, n) => m[l].niveau(m[l].rangs.get(n));
  const propose = (l, n) => m[l].possibles(m[l].nouvellePartie({ langue: l })).includes(m[l].rangs.get(n));
  assert.ok(propose('en', 'Saoirse') && !propose('fr', 'Saoirse') && !propose('it', 'Saoirse'));
  assert.ok(Object.keys(bases).every(l => !propose(l, 'Przemysław')));
  assert.deepEqual([niveau('fr', 'Oliver'), niveau('en', 'Oliver'), niveau('pt', 'Heitor')], [1, 3, 3]);
  assert.deepEqual([fiche('es', 'Lucia').nom, fiche('pt', 'Léonore').nom, fiche('fr', 'Lucia').nom], ['Lucía', 'Leonor', 'Lucia']);
  assert.equal(m.es.trouver('Lucía'), m.es.rangs.get('Lucia'));
  assert.deepEqual([fiche('it', 'Andréa').g, fiche('de', 'Andréa').nom], ['m', 'Andrea']);
  assert.ok(new Set(Object.values(m).map(x => x.prenoms.map(p => p.n).join())).size === 1, 'mêmes prénoms dans le même ordre : le jeu à deux en dépend');
});

test('hors du français, ni questions ni raisons sur la mode ou les années 80', () => {
  const partie = l => {
    const m = creerMoteur(bases[l], [], textes[l]), s = m.nouvellePartie({ genre: 'f', langue: l });
    for (let n = 0; n < 100 && m.questionsRestantes(s); n++) { const q = m.prochaineQuestion({ ...s, qn: 99 }); if (q.t !== 'S') break; s.posees.push(q.k); }
    return s.posees;
  };
  assert.ok(partie('fr').includes('mode') && partie('fr').includes('ecole'));
  for (const l of Object.keys(autres)) assert.ok(!['mode', 'palmares', 'serie', 'ecole', 'tube', 'collegues'].some(k => partie(l).includes(k)), l);
});

test('chaque origine a sa langue traduite, un prénom connu et une source', () => {
  const noms = new Set(base.prenoms.map(p => p.n)), lus = Object.keys(LANGUES).map(l => [l, JSON.parse(lire(`donnees/origines/${l}.json`)).prenoms]);
  const [, premier] = lus[0];
  assert.ok(Object.keys(premier).length >= 480);
  for (const [l, prenoms] of lus) {
    assert.deepEqual(Object.keys(prenoms), Object.keys(premier), l);
    for (const [n, [langue, sens, source, probable]] of Object.entries(prenoms)) {
      assert.ok(noms.has(n) && textes[l].origines[langue], `${l} : ${n}, ${langue}`);
      assert.match(source, /^https:\/\/(en|fr)\.wiktionary\.org\/wiki\/./);
      assert.equal(!!sens, !!premier[n][1], `${l} : ${n}`);
      assert.ok(!/undefined|~|\|/.test(textes[l].origine(textes[l].origines[langue], sens, !!probable)), `${l} : ${n}`);
    }
  }
});
