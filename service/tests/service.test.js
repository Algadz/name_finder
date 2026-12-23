import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import service from '../index.js';
import { lirePartie } from '../partie.js';
import { creerMoteur, SEQUENCE } from '../../jeu/moteur.js';
import { resumer } from '../../jeu/envoi.js';

const lire = f => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const base = JSON.parse(lire('donnees/base.json')), m = creerMoteur(base);
const ORIGINE = 'https://algadz.github.io', ID = '00000000-0000-4000-8000-000000000001';

function partie() {
  const s = m.nouvellePartie({ genre: 'f', anglais: true, famille: 'Secretnom', enTete: 'Alice', fratrie: 'Gaspard', eviter: 'Emma' });
  s.id = ID;
  let n = 0;
  while (s.qn < SEQUENCE.length) { s.question = m.prochaineQuestion(s); m.repondre(s, s.question.t === 'S' ? 0 : n++ % 3); }
  s.liste = m.composerListe(s);
  for (let t = 0; t < 4; t++) {
    s.liste.forEach((a, z) => m.reagir(s, a.i, ['o', 'n', 'son', 'o'][z % 4]));
    if (t < 3) m.affiner(s);
  }
  m.demarrerFinale(s);
  while (m.duelFinale(s)) m.choisirFinale(s, 0);
  s.finalistes = m.finalistes(s);
  return s;
}

function faux() {
  const db = new DatabaseSync(':memory:');
  for (const f of readdirSync(new URL('../../base/migrations/', import.meta.url)).sort()) db.exec(lire(`base/migrations/${f}`));
  const prepare = sql => ({ bind: (...v) => ({ run: async () => db.prepare(sql).run(...v), first: async () => db.prepare(sql).get(...v) ?? null }) });
  return { db, env: { ORIGINE, DB: { prepare }, LIMITE: { limit: async () => ({ success: true }) } } };
}
const poster = (env, corps, origine = ORIGINE) => service.fetch(new Request('https://x/partie', { method: 'POST', headers: { Origin: origine }, body: typeof corps === 'string' ? corps : JSON.stringify(corps) }), env);

test('une vraie partie est enregistrée en entier, sans rien de personnel', async () => {
  const s = partie(), { db, env } = faux();
  assert.equal((await poster(env, { ...resumer(s, m.prenoms, base.version), envoi: 1 })).status, 204);
  const l = db.prepare('SELECT * FROM parties').get(), c = JSON.parse(l.contenu);
  assert.equal(c.reponses.length, SEQUENCE.length);
  assert.equal(c.listes.length, 4);
  assert.ok(c.finale.length && c.finalistes.length);
  assert.deepEqual(Object.values(c.reactions).sort(), Object.values(s.reactions).sort());
  for (const secret of ['Secretnom', 'Alice', 'Gaspard', 'Emma']) assert.ok(!JSON.stringify(l).includes(secret), secret);
});

test('un champ inconnu n’est jamais gardé', () => {
  const p = { ...resumer(partie(), m.prenoms, base.version), envoi: 1, famille: 'Secretnom' };
  assert.ok(!JSON.stringify(lirePartie(p)).includes('Secretnom'));
});

test('l’avis final est gardé, et reste facultatif', () => {
  const s = partie(), avis = plus => JSON.parse(lirePartie({ ...resumer(s, m.prenoms, base.version), envoi: 1, ...plus }).contenu).utile;
  assert.equal(avis(), null);
  s.utile = 'peutEtre';
  assert.equal(avis(), 'peutEtre');
  assert.equal(avis({ utile: undefined }), null); // page ouverte avant cette question
  assert.throws(() => avis({ utile: 'autre' }), TypeError);
});

test('le dernier envoi l’emporte, même si un ancien arrive après', async () => {
  const p = resumer(partie(), m.prenoms, base.version), { db, env } = faux();
  await poster(env, { ...p, finalistes: ['Alma'], envoi: 2 });
  await poster(env, { ...p, finalistes: [], envoi: 1 });
  const l = db.prepare('SELECT envoi, contenu FROM parties').all();
  assert.equal(l.length, 1);
  assert.deepEqual([l[0].envoi, JSON.parse(l[0].contenu).finalistes], [2, ['Alma']]);
});

test('les envois invalides, trop gros ou venus d’ailleurs sont refusés', async () => {
  const p = { ...resumer(partie(), m.prenoms, base.version), envoi: 1 }, { db, env } = faux();
  assert.equal((await poster(env, p, 'https://ailleurs.example')).status, 403);
  assert.equal((await poster(env, 'x'.repeat(70_000))).status, 413);
  for (const mauvais of ['', 'null', '[]', '{}', { ...p, id: '1' }, { ...p, genre: 'z' }, { ...p, reactions: { Alma: 'x' } }, { ...p, reactions: { '<b>': 'o' } }, { ...p, reponses: [['D', 'Alma', 0]] }, { ...p, reponses: [['constructor', 'Alma', 0]] }])
    assert.equal((await poster(env, mauvais)).status, 400, JSON.stringify(mauvais).slice(0, 60));
  env.LIMITE.limit = async () => ({ success: false });
  assert.equal((await poster(env, p)).status, 429);
  assert.equal(db.prepare('SELECT count(*) n FROM parties').get().n, 0);
});

test('tous les prénoms de la base et tous les codes passent', () => {
  const vide = { id: ID, envoi: 1, langue: 'fr', pays: 'FR', genre: 'a', moteur: 1, base: 1, langues: [], reponses: [], listes: [], finale: [], finalistes: [] };
  lirePartie({ ...vide, reactions: Object.fromEntries(m.prenoms.map(p => [p.n, 'o'])) });
});

test('sans rien d’appris, le service rend un objet vide', async () => {
  const r = await service.fetch(new Request('https://x/appris?langue=fr'), faux().env);
  assert.deepEqual([r.status, await r.json()], [200, {}]);
});
