// Partie enregistrée dans le navigateur. Le moteur désigne les prénoms par leur rang dans la base ;
// on garde aussi leur nom, pour retrouver la partie quand la base s'agrandit.

const LISTES = ['vus', 'refuses', 'favoris', 'montres'];

/** Applique f au rang de chaque prénom de la partie. Un prénom pour lequel f rend -1 est retiré. */
function deplacer(s, f) {
  const t = structuredClone(s), garder = l => l.map(f).filter(i => i >= 0);
  for (const k of LISTES) t[k] = garder(t[k]);
  t.o.connus = garder(t.o.connus);
  t.o.exclus = garder(t.o.exclus);
  t.reactions = Object.fromEntries(Object.entries(t.reactions).map(([i, r]) => [f(+i), r]).filter(a => a[0] >= 0));
  t.liste = t.liste && t.liste.map(a => ({ ...a, i: f(a.i) })).filter(a => a.i >= 0);
  if (t.finalistes) t.finalistes = garder(t.finalistes);
  const paires = l => l.map(garder).filter(p => p.length === 2);
  const duels = e => e && ({ ...e, depart: garder(e.depart), restants: garder(e.restants), aJouer: paires(e.aJouer), joues: paires(e.joues),
    victoires: Object.fromEntries(Object.entries(e.victoires).map(([i, v]) => [f(+i), v]).filter(a => a[0] >= 0)) });
  t.finale = duels(t.finale);
  if (t.duo?.finale) t.duo.finale.etat = duels(t.duo.finale.etat); // le reste du mode à deux est déjà gardé par noms
  t.question = null; // tirée de nouveau
  return t;
}

export function emballer(s, prenoms, attributs) {
  const noms = {};
  deplacer(s, i => { noms[i] = prenoms[i].n; return i; });
  return { attributs: attributs.join(), noms, s };
}

/** Rend la partie avec les rangs de la base actuelle, ou null si la grille d'attributs a changé. */
export function deballer(p, prenoms, attributs) {
  // Format d'avant le 22 décembre 2026 : valable seulement pour la même base.
  if (p?.signature) return p.signature === attributs.join() + prenoms.map(q => q.n).join() ? p.s : null;
  if (!p?.s || p.attributs !== attributs.join()) return null;
  if (Object.entries(p.noms).every(([i, n]) => prenoms[i]?.n === n)) return p.s;
  const rang = new Map(prenoms.map((q, i) => [q.n, i]));
  return deplacer(p.s, i => rang.get(p.noms[i]) ?? -1);
}

// Ce qui a été posé dans les parties récentes, pour varier la suivante. Des codes et des noms, jamais de rangs.
const NOMS_RETENUS = 80;

/** Ajoute une question posée ({ code } ou { noms }) à la mémoire. Le plus récent est à la fin. */
export function retenir(memoire, { code, noms = [] }) {
  const ajouter = (l = [], n) => [...l.filter(x => !n.includes(x)), ...n];
  return { questions: ajouter(memoire?.questions, code ? [code] : []), noms: ajouter(memoire?.noms, noms).slice(-NOMS_RETENUS) };
}
