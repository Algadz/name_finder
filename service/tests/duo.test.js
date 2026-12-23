import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import service from '../index.js';

const ORIGINE = 'https://algadz.github.io', code = 'c'.repeat(16), [A, B, C] = ['a', 'b', 'c'].map(x => x.repeat(22));
const contenu = (plus = {}) => ({ gouts: { ret: .4, F: -.2 }, plafond: null, rare: false, langues: ['en'], aimes: ['Alma'], presque: [], non: ['Emma'], vetos: [], finale: null, ...plus });

function salon() {
  const db = new DatabaseSync(':memory:'), dossier = new URL('../../base/migrations/', import.meta.url);
  for (const f of readdirSync(dossier).sort()) db.exec(readFileSync(new URL(f, dossier), 'utf8'));
  const prepare = sql => ({ bind: (...v) => ({ run: async () => db.prepare(sql).run(...v), first: async () => db.prepare(sql).get(...v) ?? null }) });
  const env = { ORIGINE, DB: { prepare }, LIMITE_DUO: { limit: async () => ({ success: true }) } };
  const demander = async (cle, place, plus = {}) => {
    const r = await service.fetch(new Request('https://x/duo', { method: 'POST', headers: { Origin: ORIGINE }, body: JSON.stringify({ code, cle, place, ...plus }) }), env);
    return [r.status, r.status === 200 ? await r.json() : null];
  };
  return { db, env, demander };
}

test('chacun ne voit les goûts de l’autre que lorsque les deux ont fini', async () => {
  const { demander } = salon();
  assert.deepEqual(await demander(A, 'a', { creer: true, envoi: 1 }), [200, { autre: 'absent', contenu: null }]);
  assert.deepEqual(await demander(B, 'b', { envoi: 1 }), [200, { autre: 'joue', contenu: null }]);
  assert.deepEqual(await demander(A, 'a', { envoi: 2, contenu: contenu() }), [200, { autre: 'joue', contenu: null }]);
  assert.deepEqual(await demander(B, 'b'), [200, { autre: 'pret', contenu: null }]);
  assert.deepEqual(await demander(B, 'b', { envoi: 2, contenu: contenu({ aimes: ['Romy'] }) }), [200, { autre: 'pret', contenu: contenu() }]);
  assert.deepEqual((await demander(A, 'a'))[1].contenu.aimes, ['Romy']);
});

test('sans la bonne clé, on ne lit ni n’écrit rien', async () => {
  const { db, demander } = salon();
  await demander(A, 'a', { creer: true, envoi: 1, contenu: contenu() });
  await demander(B, 'b', { envoi: 1, contenu: contenu() });
  const avant = db.prepare('SELECT * FROM duos').get();
  for (const place of ['a', 'b']) assert.equal((await demander(C, place, { envoi: 9, creer: true, contenu: contenu({ aimes: ['Zoé'] }) }))[0], 409);
  assert.equal((await demander(A, 'b', { envoi: 9 }))[0], 409);
  assert.deepEqual(db.prepare('SELECT * FROM duos').get(), avant);
});

test('l’invité peut changer de téléphone tant qu’il n’a pas fini', async () => {
  const { demander } = salon();
  await demander(A, 'a', { creer: true, envoi: 1 });
  await demander(B, 'b', { envoi: 5 });
  assert.equal((await demander(C, 'b', { envoi: 1 }))[0], 200);
  assert.equal((await demander(B, 'b'))[0], 409);
  assert.equal((await demander(C, 'b', { envoi: 2, contenu: contenu() }))[0], 200);
  assert.equal((await demander(B, 'b', { envoi: 6 }))[0], 409);
});

test('un ancien envoi ne remplace pas un plus récent, et on ne revient pas à « joue encore »', async () => {
  const { demander } = salon();
  await demander(A, 'a', { creer: true, envoi: 1 });
  await demander(B, 'b', { envoi: 1, contenu: contenu() });
  await demander(A, 'a', { envoi: 3, contenu: contenu({ aimes: ['Romy'] }) });
  await demander(A, 'a', { envoi: 2, contenu: contenu({ aimes: ['Alma'] }) });
  await demander(A, 'a', { envoi: 4 });
  assert.deepEqual((await demander(B, 'b'))[1].contenu.aimes, ['Romy']);
});

test('un salon inconnu ou de plus de 30 jours n’existe pas, et la nuit l’efface', async () => {
  const { db, env, demander } = salon();
  assert.equal((await demander(B, 'b', { envoi: 1 }))[0], 404);
  assert.equal((await demander(A, 'a', { envoi: 1 }))[0], 404);
  await demander(A, 'a', { creer: true, envoi: 1 });
  db.exec("UPDATE duos SET jour = date('now', '-30 days')");
  await service.scheduled({}, env);
  assert.equal((await demander(B, 'b', { envoi: 1 }))[0], 200);
  db.exec("UPDATE duos SET jour = date('now', '-31 days')");
  assert.equal((await demander(B, 'b', { envoi: 2 }))[0], 404);
  await service.scheduled({}, env);
  assert.equal(db.prepare('SELECT count(*) n FROM duos').get().n, 0);
});

test('un champ inconnu n’est jamais gardé, une demande invalide est refusée', async () => {
  const { db, demander } = salon();
  await demander(A, 'a', { creer: true, envoi: 1, famille: 'Secretnom', contenu: contenu({ famille: 'Secretnom' }) });
  assert.ok(!JSON.stringify(db.prepare('SELECT * FROM duos').get()).includes('Secretnom'));
  for (const plus of [{ place: 'c' }, { code: 'x' }, { cle: '' }, { envoi: -1 }, { contenu: {} }, { contenu: contenu({ vetos: ['Alma', 'Romy', 'Emma', 'Zoé'] }) }, { contenu: contenu({ aimes: ['<b>'] }) }, { contenu: contenu({ gouts: { ret: 'x' } }) }])
    assert.equal((await demander(A, 'a', plus))[0], 400, JSON.stringify(plus));
});
