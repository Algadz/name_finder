// Lit les parties dans D1, recalcule ce que le jeu en apprend, et l'écrit dans D1. Lancé chaque heure par GitHub.
// Le journal de GitHub est public : n'y écrire que des totaux, jamais une partie.
import { readFileSync } from 'node:fs';
import { creerMoteur } from '../jeu/moteur.js';
import { adapterBase, fichierLangue } from '../jeu/base-langue.js';
import { apprendre } from '../jeu/apprentissage.js';

const { CLOUDFLARE_API_TOKEN: cle, CLOUDFLARE_ACCOUNT_ID: compte } = process.env;
const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
// Commentaires de wrangler.jsonc ignorés : seul l'identifiant de la base nous intéresse.
const [, idBase] = lire('wrangler.jsonc').match(/"database_id": "([^"]+)"/);
const PAGE = 200;

async function sql(requete, params = []) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${compte}/d1/database/${idBase}/query`, {
    method: 'POST', headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ sql: requete, params }),
  });
  const j = await r.json();
  if (!j.success) throw new Error(`D1 : ${JSON.stringify(j.errors)}`);
  return j.result[0].results;
}

// Change quand le calcul, la base de prénoms ou les parties changent.
const VERSION = 2;
const baseFr = JSON.parse(lire('donnees/base.json'));
const liens = lire('donnees/notes/liens.csv').trim().split('\n').slice(1).map(l => l.split(',', 2));
const faites = new Map((await sql('SELECT langue, signature FROM appris')).map(l => [l.langue, l.signature]));

for (const { langue, n, envois } of await sql('SELECT langue, count(*) AS n, sum(envoi) AS envois FROM parties GROUP BY langue')) {
  const signature = [VERSION, baseFr.version, n, envois].join('/');
  if (faites.get(langue) === signature) { console.log(`${langue} : rien de nouveau (${n} parties)`); continue; }
  const parties = [];
  for (let id = ''; ;) {
    const page = await sql(`SELECT id, genre, contenu FROM parties WHERE langue = ? AND id > ? ORDER BY id LIMIT ${PAGE}`, [langue, id]);
    parties.push(...page.map(p => ({ genre: p.genre, contenu: JSON.parse(p.contenu) })));
    if (page.length < PAGE) break;
    id = page.at(-1).id;
  }
  const complements = fichierLangue(langue);
  const base = adapterBase(baseFr, complements && JSON.parse(lire(complements)));
  const appris = apprendre(base, liens, parties);
  creerMoteur(base, liens, undefined, appris); // doit se charger, sinon on garde la version précédente
  await sql(`INSERT INTO appris (langue, parties, signature, contenu) VALUES (?, ?, ?, ?)
    ON CONFLICT (langue) DO UPDATE SET parties = excluded.parties, signature = excluded.signature, contenu = excluded.contenu`,
  [langue, appris.parties, signature, JSON.stringify(appris)]);
  const utiles = u => parties.filter(p => p.contenu.utile === u).length;
  console.log(`${langue} : prénom trouvé ? oui ${utiles('oui')}, peut-être ${utiles('peutEtre')}, non ${utiles('non')}`);
  const taille = o => Object.keys(o).length;
  console.log(`${langue} : ${n} parties, ${appris.parties} utilisables ; ${taille(appris.attraits)} attraits, ${taille(appris.styles)} prénoms aux styles corrigés, ${taille(appris.aussi)} prénoms avec des voisins`);
}
