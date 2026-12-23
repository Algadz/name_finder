// Mode à deux : un salon par couple, désigné par un code tiré au hasard et supprimé au bout de 30 jours.
// Chaque parent n'écrit que sa moitié, avec sa clé, et ne lit celle de l'autre que lorsque les deux ont fini.
//
//   code, cle  tirés au hasard par le jeu. Le code est dans le lien d'invitation, la clé ne quitte pas le téléphone.
//   place      'a' = a créé le salon, 'b' = invité
//   envoi      numéro de l'envoi, absent pour une simple lecture. Un ancien envoi ne remplace pas un plus récent.
//   contenu    { gouts, plafond, rare, langues, aimes, presque, non, vetos, finale }, null tant que le parent joue encore
//
// Le nom de famille, la fratrie et les prénoms à éviter restent dans le lien : ils ne passent jamais par ici.
import { exiger, texte, nom, rang, liste } from './formes.js';

export const JOURS = 30;
const CODE = /^[A-Za-z0-9_-]{16}$/, CLE = /^[A-Za-z0-9_-]{22}$/, CRITERE = /^[A-Za-z]{1,8}$/, LANGUE = /^[a-z]{2}$/;
const VETOS = 3;

const nombre = v => { exiger(Number.isFinite(v) && Math.abs(v) <= 100); return v; };

function lireContenu(c) {
  exiger(c && typeof c === 'object' && c.gouts && typeof c.gouts === 'object');
  const gouts = Object.entries(c.gouts), f = c.finale;
  exiger(gouts.length <= 60);
  return {
    gouts: Object.fromEntries(gouts.map(([k, v]) => [texte(k, CRITERE), nombre(v)])),
    plafond: c.plafond === null ? null : rang(c.plafond, 1e6),
    rare: c.rare === true,
    langues: liste(c.langues, 5, l => texte(l, LANGUE)),
    aimes: liste(c.aimes, 2000, nom), presque: liste(c.presque, 4000, nom), non: liste(c.non, 4000, nom),
    vetos: liste(c.vetos, VETOS, nom),
    // Duels à deux : numéro de la manche, prénoms en jeu, classement de ce parent (vide tant qu'il joue), et combien il en garde.
    finale: f === null ? null : { n: rang(f.n, 1000), enJeu: liste(f.enJeu, 2000, nom), ordre: liste(f.ordre, 2000, nom), gardes: rang(f.gardes, 5) },
  };
}

/** Relit une demande, ou lève TypeError. */
export function lireDuo(p) {
  exiger(p && typeof p === 'object' && ['a', 'b'].includes(p.place));
  const contenu = p.contenu == null ? null : lireContenu(p.contenu);
  return {
    code: texte(p.code, CODE), cle: texte(p.cle, CLE), place: p.place, creer: p.creer === true && p.place === 'a',
    envoi: p.envoi === undefined ? null : rang(p.envoi, 1e6), contenu,
  };
}

const VALIDE = `jour >= date('now', '-${JOURS} days')`;

/** Écrit la moitié du demandeur, puis rend [code HTTP, { autre: 'absent' | 'joue' | 'pret', contenu }]. */
export async function duo(db, { code, cle, place, creer, envoi, contenu }) {
  const json = contenu && JSON.stringify(contenu);
  if (creer) await db.prepare('INSERT INTO duos (code, cle_a) VALUES (?, ?) ON CONFLICT (code) DO NOTHING').bind(code, cle).run();
  if (envoi !== null) {
    // L'invité qui n'a pas encore fini peut changer de téléphone ou de navigateur : le dernier arrivé prend la place.
    // Une fois les goûts envoyés, la place est à lui, et on ne revient plus à « joue encore ».
    const [ouverte, garder] = place === 'a' ? ['cle_a = ?2', '1'] : ['cle_a <> ?2 AND (cle_b IS NULL OR cle_b = ?2 OR contenu_b IS NULL)', 'cle_b = ?2'];
    await db.prepare(`UPDATE duos SET cle_${place} = ?2, envoi_${place} = ?3, contenu_${place} = coalesce(?4, contenu_${place})
      WHERE code = ?1 AND ${VALIDE} AND ${ouverte} AND (NOT coalesce(${garder}, 0) OR ?3 > envoi_${place})`).bind(code, cle, envoi, json).run();
  }
  const s = await db.prepare(`SELECT * FROM duos WHERE code = ?1 AND ${VALIDE}`).bind(code).first();
  if (!s) return [404];
  if (s[`cle_${place}`] !== cle) return [409];
  const l = place === 'a' ? 'b' : 'a', pret = s[`contenu_${l}`] !== null;
  const autre = pret ? 'pret' : s[`cle_${l}`] === null ? 'absent' : 'joue';
  return [200, { autre, contenu: pret && s[`contenu_${place}`] !== null ? JSON.parse(s[`contenu_${l}`]) : null }];
}

export const nettoyer = db => db.prepare(`DELETE FROM duos WHERE NOT (${VALIDE})`).bind().run();
