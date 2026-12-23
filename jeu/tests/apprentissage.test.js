import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMoteur } from '../moteur.js';
import { apprendre } from '../apprentissage.js';

const base = JSON.parse(readFileSync(new URL('../../donnees/base.json', import.meta.url), 'utf8'));
const m = creerMoteur(base);
const FILLES = m.possibles(m.nouvellePartie({ genre: 'f' })).filter(i => m.prenoms[i].moyenne_2023_2025 > 300).map(i => m.prenoms[i].n);

/** n parties où chaque joueur voit 12 prénoms, dont ceux de « avis », et aime un prénom sur quatre parmi les autres. */
const parties = (n, avis) => Array.from({ length: n }, (_, z) => {
  const autres = Array.from({ length: 12 }, (_, y) => FILLES[(z * 31 + y * 17) % FILLES.length]).filter(p => !(p in avis(z)));
  const reactions = { ...Object.fromEntries(autres.map((p, y) => [p, y % 4 ? 'n' : 'o'])), ...avis(z) };
  return { genre: 'f', contenu: { langues: [], reponses: [], listes: [Object.keys(reactions).map(p => [p, 0])], reactions, finale: [], finalistes: [] } };
});

test('sans partie, rien ne change', () => {
  const a = apprendre(base, [], []);
  assert.deepEqual(a, { parties: 0, attraits: {}, styles: {}, aussi: {} });
  const s = m.nouvellePartie({ genre: 'f' });
  assert.deepEqual(creerMoteur(base, [], undefined, a).classement(s), m.classement(s));
});

test('la correction d’un prénom grandit avec le nombre de joueurs, sans dépasser le plafond', () => {
  const [un, dix, mille] = [1, 10, 300].map(n => apprendre(base, [], parties(n, () => ({ Romy: 'o' }))).attraits.Romy ?? 0);
  assert.ok(un >= 0 && un < .12, `un joueur : ${un}`);
  assert.ok(dix > un && mille > dix && mille <= .4, `${un} ${dix} ${mille}`);
  assert.ok((apprendre(base, [], parties(100, () => ({ Romy: 'n' }))).attraits.Romy ?? 0) < 0);
});

test('deux prénoms aimés par les mêmes joueurs se rapprochent', () => {
  const a = apprendre(base, [], parties(80, z => (z % 2 ? { Romy: 'o', Agathe: 'o' } : { Romy: 'n', Agathe: 'n' })));
  assert.equal(a.aussi.Romy[0][0], 'Agathe');
  const rang = moteur => { const s = moteur.nouvellePartie({ genre: 'f' }); moteur.reagir(s, moteur.trouver('Romy'), 'o'); return moteur.classement(s).findIndex(l => l[0] === moteur.trouver('Agathe')); };
  assert.ok(rang(creerMoteur(base, [], undefined, { aussi: a.aussi })) < rang(m));
});

test('une partie bizarre ou trop courte n’apprend rien et ne casse rien', () => {
  const vide = { langues: [], reponses: [], listes: [], reactions: {}, finale: [], finalistes: [] };
  const tout = Object.fromEntries(FILLES.slice(0, 30).map(p => [p, 'o']));
  const l = [vide, { ...vide, reponses: [['S', 'disparue', [0]], ['S', 'aieul', [19]], ['S', 'aieul', []], ['D', 'Inconnu', 'Romy', 0]] },
    { ...vide, reactions: tout, listes: [Object.keys(tout).map(p => [p, 0])] }];
  assert.equal(apprendre(base, [], l.map(contenu => ({ genre: 'f', contenu }))).parties, 0);
});
