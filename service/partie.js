// Format d'une partie enregistrée. Seuls les champs relus ici sont gardés : un champ ajouté par erreur
// dans le jeu (nom de famille, par exemple) n'arrive jamais dans la base.
//
//   langues    langues exigées : ['en', 'de']
//   reponses   ['S', code, [rangs]] question ; ['D', a, b, rang] duel ; ['T', a, b, c, rang] trio ;
//              ['R', prénom, réaction] réaction à un prénom. Duel : 2 = les deux, 3 = aucun. Trio : 3 = aucun.
//   listes     prénoms montrés, liste par liste : [[prénom, 1 si surprise], ...]
//   reactions  { prénom: réaction } ; o = aimé, n = non, p = presque, ou la raison du presque (son, sty, fre, lon, epe, con)
//   finale     duels entre coups de cœur : [a, b, rang], 2 = garder les deux
//   finalistes prénoms gardés à la fin

const NOM = /^\p{L}[\p{L}\p{M}' ’-]{0,39}$/u, CODE = /^[a-z0-9]{1,20}$/, LANGUE = /^[a-z]{2}$/;
const REACTIONS = ['o', 'n', 'p', 'son', 'sty', 'fre', 'lon', 'epe', 'con'];
const TYPES = { D: 2, T: 3 };

const exiger = ok => { if (!ok) throw new TypeError('partie invalide'); };
const texte = (v, forme) => { exiger(typeof v === 'string' && forme.test(v)); return v; };
const nom = v => texte(v, NOM);
const rang = (v, max) => { exiger(Number.isInteger(v) && v >= 0 && v <= max); return v; };
const parmi = (v, l) => { exiger(l.includes(v)); return v; };
const liste = (v, max, f) => { exiger(Array.isArray(v) && v.length <= max); return v.map(f); };

function reponse(r) {
  exiger(Array.isArray(r));
  const [type, ...reste] = r;
  if (type === 'S') { exiger(reste.length === 2); return [type, texte(reste[0], CODE), liste(reste[1], 20, i => rang(i, 19))]; }
  if (type === 'R') { exiger(reste.length === 2); return [type, nom(reste[0]), parmi(reste[1], REACTIONS)]; }
  exiger(Object.hasOwn(TYPES, type) && reste.length === TYPES[type] + 1);
  return [type, ...reste.slice(0, -1).map(nom), rang(reste.at(-1), 3)];
}

/** Rend les colonnes de la table parties, ou lève TypeError. */
export function lirePartie(p) {
  exiger(p && typeof p === 'object' && !Array.isArray(p));
  exiger(p.reactions && typeof p.reactions === 'object');
  const reactions = Object.entries(p.reactions);
  exiger(reactions.length <= 4000);
  return {
    id: texte(p.id, /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/),
    envoi: rang(p.envoi, 1e6),
    langue: texte(p.langue, LANGUE),
    pays: texte(p.pays, /^[A-Z]{2}$/),
    genre: parmi(p.genre, ['f', 'm', 'a']),
    version_moteur: String(rang(p.moteur, 1e6)),
    version_base: String(rang(p.base, 1e6)),
    contenu: JSON.stringify({
      langues: liste(p.langues, 5, l => texte(l, LANGUE)),
      reponses: liste(p.reponses, 300, reponse),
      listes: liste(p.listes, 600, l => liste(l, 20, a => { exiger(Array.isArray(a) && a.length === 2); return [nom(a[0]), rang(a[1], 1)]; })),
      reactions: Object.fromEntries(reactions.map(([n, r]) => [nom(n), parmi(r, REACTIONS)])),
      finale: liste(p.finale, 1000, d => { exiger(Array.isArray(d) && d.length === 3); return [nom(d[0]), nom(d[1]), rang(d[2], 2)]; }),
      finalistes: liste(p.finalistes, 10, nom),
    }),
  };
}
