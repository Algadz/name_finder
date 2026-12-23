import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMoteur, SEQUENCE } from '../moteur.js';
import { creerDuo, nouveauDuo, lienInvitation, lireInvitation, VETOS } from '../duo.js';
import { emballer, deballer } from '../sauvegarde.js';
import { lireDuo } from '../../service/duo.js';
import fr from '../langues/fr.js';
import en from '../langues/en.js';

const base = JSON.parse(readFileSync(new URL('../../donnees/base.json', import.meta.url), 'utf8'));
const copie = x => JSON.parse(JSON.stringify(x));
const graine = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const m = creerMoteur(base), d = creerDuo(m, base.attributs, fr.mots);
// Le second téléphone est en anglais.
const m2 = creerMoteur(base, [], en), d2 = creerDuo(m2, base.attributs, en.mots);
// Passe par le service, pour vérifier que le format est bien celui qu'il attend.
const envoyer = contenu => copie(lireDuo({ code: 'c'.repeat(16), cle: 'a'.repeat(22), place: 'a', contenu: copie(contenu) }).contenu);

/** Une partie dont les goûts sont donnés : { critère: goût }. */
function partie(moteur, gouts, n, aimes = []) {
  const s = moteur.nouvellePartie({ genre: 'f' }), h = graine(n);
  while (s.qn < SEQUENCE.length) { s.question = moteur.prochaineQuestion(s, h); moteur.repondre(s, 1); }
  s.w = base.attributs.map(k => gouts[k] ?? 0);
  s.liste = moteur.composerListe(s);
  s.duo = nouveauDuo();
  for (const nom of aimes) moteur.reagir(s, moteur.rangs.get(nom), 'o');
  return s;
}
const noms = l => l.map(i => m.prenoms[i].n);
const COMMUNS = ['Alma', 'Romy', 'Louise', 'Alice', 'Emma', 'Rose', 'Jeanne', 'Anna'];

test('accords, coups de cœur à regarder et vétos', () => {
  const a = partie(m, {}, 1, ['Alma', 'Romy', 'Louise']), b = partie(m2, {}, 2, ['Romy', 'Louise', 'Zoé', 'Jade']);
  m.reagir(a, m.rangs.get('Zoé'), 'n');
  let c = envoyer(d2.partager(b));
  assert.deepEqual(noms(d.accords(a, c)), ['Romy', 'Louise']);
  assert.deepEqual(noms(d.sesAutres(a, c)), ['Zoé']);
  assert.ok(noms(d.aRegarder(a, c)).includes('Jade') && !noms(d.aRegarder(a, c)).includes('Zoé'));
  d2.basculerVeto(b, m2.rangs.get('Romy'));
  c = envoyer(d2.partager(b));
  assert.deepEqual(noms(d.accords(a, c)), ['Louise']);
  for (const n of COMMUNS) d2.basculerVeto(b, m2.rangs.get(n));
  assert.equal(b.duo.vetos.length, VETOS);
});

test('les prénoms pour deux sont inédits et plaisent aux deux goûts', () => {
  const a = partie(m, { ret: .6, dou: .3 }, 3, ['Alma']), b = partie(m, { ret: .4, lon: -.6 }, 4, ['Eve']);
  b.duo.vetos = ['Rose'];
  const c = envoyer(d.partager(b)), l = d.pourDeux(a, c, 10), juges = new Set([...a.favoris, ...a.refuses, ...b.favoris, ...b.refuses, m.rangs.get('Rose')]);
  assert.equal(l.length, 10);
  assert.ok(!l.some(i => juges.has(i)));
  const moyenne = k => l.reduce((t, i) => t + m.prenoms[i].x[base.attributs.indexOf(k)], 0) / l.length;
  assert.ok(moyenne('ret') > .7 && moyenne('lon') < -.4, `${moyenne('ret')} ${moyenne('lon')}`);
  assert.deepEqual(d.pourDeux(b, envoyer(d.partager(a)), 10).sort(), l.sort()); // même réponse sur les deux téléphones
});

test('un avis donné à deux fait avancer les goûts, une seule fois', () => {
  const a = partie(m, {}, 5), avant = copie(a.w), i = m.rangs.get('Joséphine'), { liste } = a;
  d.reagir(a, i, 'o');
  assert.ok(a.favoris.includes(i) && a.liste === liste);
  assert.notDeepEqual(a.w, avant);
  const w = copie(a.w);
  d.reagir(a, liste[0].i, 'n'); // encore dans la liste du jeu en solo, qui en tiendra compte
  assert.deepEqual(a.w, w);
});

test('l’analyse dit où les goûts se rejoignent et s’écartent, sans opposer origines ni religion', () => {
  const a = partie(m, { ret: .8, lon: .6, rel: .8, R: .8 }, 6), b = partie(m, { ret: .7, lon: -.6, rel: -.8, R: -.8 }, 7);
  const r = d.analyser(a, envoyer(d.partager(b)));
  assert.deepEqual(r.accords, [fr.mots.ret[1]]);
  assert.deepEqual(r.ecarts, [[fr.mots.lon[1], fr.mots.lon[0]]]);
});

test('finale : chacun ses duels, on garde ce que les deux ont choisi', () => {
  const a = partie(m, {}, 8, COMMUNS), b = partie(m2, {}, 9, COMMUNS);
  let ca = envoyer(d.partager(a)), cb = envoyer(d2.partager(b));
  assert.ok(d.demarrerFinale(a, cb));
  while (d.duel(a)) d.choisir(a, d.duel(a)[0] < d.duel(a)[1] ? 0 : 1);
  assert.equal(d.resultat(a, cb), null);
  ca = envoyer(d.partager(a));
  assert.ok(d2.mancheEnAttente(b, ca));
  d2.demarrerFinale(b, ca);
  assert.deepEqual([b.duo.finale.n, b.duo.finale.enJeu], [1, a.duo.finale.enJeu]);
  while (d2.duel(b)) d2.choisir(b, d2.duel(b)[0] < d2.duel(b)[1] ? 1 : 0);
  cb = envoyer(d2.partager(b));
  const r = d.resultat(a, cb), r2 = d2.resultat(b, envoyer(d.partager(a)));
  assert.deepEqual(r, r2);
  assert.ok(r.deux.length + r.proches.length >= 3 && r.deux.length <= 5);
  for (const n of noms(r.deux)) for (const f of [a, b]) assert.ok(f.duo.finale.ordre.indexOf(n) < f.duo.finale.gardes);
  // Un véto posé après coup retire le prénom.
  d.basculerVeto(a, [...r.deux, ...r.proches][0]);
  assert.ok(![...d.resultat(a, cb).deux, ...d.resultat(a, cb).proches].includes([...r.deux, ...r.proches][0]));
  // Une nouvelle manche attend l'autre.
  d.demarrerFinale(a, cb);
  assert.equal(a.duo.finale.n, 2);
  assert.equal(d.resultat(a, cb), null);
});

test('les duels à deux survivent à un changement de la base', () => {
  const a = partie(m, {}, 10, COMMUNS), c = envoyer(d.partager(partie(m, {}, 11, COMMUNS)));
  d.demarrerFinale(a, c);
  d.choisir(a, 0);
  const autre = creerMoteur({ ...base, prenoms: [{ ...base.prenoms[0], n: 'Aaaa', graphies: [] }, ...base.prenoms] });
  const t = deballer(copie(emballer(a, m.prenoms, base.attributs)), autre.prenoms, base.attributs), d3 = creerDuo(autre, base.attributs, fr.mots);
  assert.deepEqual(d3.duel(t).map(i => autre.prenoms[i].n), noms(d.duel(a)));
});

test('le lien garde les réglages communs après le #, hors de portée du serveur', () => {
  const reglages = { genre: 'm', famille: 'Le Goff & fils', fratrie: 'Zoé, Émile', eviter: 'Léo', anglais: true, allemand: false };
  const code = 'aB3_-'.repeat(3) + 'z', u = new URL(lienInvitation('https://algadz.github.io/name_finder/?lang=en#x', code, reglages));
  assert.equal(u.origin + u.pathname + u.search, 'https://algadz.github.io/name_finder/');
  assert.deepEqual(lireInvitation(u.hash), { code, reglages });
  for (const mauvais of ['', '#duo=x', '#langue=fr']) assert.equal(lireInvitation(mauvais), null);
});

test('un prénom écrit autrement dans l’autre langue garde la même identité', () => {
  const autre = creerMoteur({ ...base, prenoms: base.prenoms.map(p => (p.n === 'Louise' ? { ...p, nom: 'Luisa', cache: true } : p)) }), d3 = creerDuo(autre, base.attributs, fr.mots);
  const a = partie(autre, {}, 12, ['Alma']), c = envoyer(d.partager(partie(m, {}, 13, ['Louise'])));
  const i = d3.aRegarder(a, c).find(z => autre.prenoms[z].nom === 'Luisa');
  assert.equal(d3.identite(i), 'Louise');
  assert.deepEqual(d3.rangs([d3.identite(i)]), [i]);
  d3.reagir(a, i, 'o');
  assert.deepEqual(d3.accords(a, c), [i]);
});
