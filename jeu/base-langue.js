// Adapte la base de prénoms à la langue du joueur, avec donnees/langues/<langue>.json. En français, rien ne change.
// Le jeu et le calcul de l'apprentissage passent tous les deux par ici : ils voient les mêmes prénoms et les mêmes notes.

export const fichierLangue = langue => (langue === 'fr' ? null : `donnees/langues/${langue}.json`);

// Tendance, années 80-90 et désuétude ne sont connues que pour la France : ailleurs, le jeu n'en tient pas compte et n'en parle pas.
const FRANCE_SEULE = ['hau', 'mar', 'des'];

/**
 * complements.montres : prénoms masqués en français (cache) mais faciles, ou donnés, dans les pays de cette langue.
 * complements.propres : [n, ce qui change] pour chaque prénom.
 *   nb      naissances par an dans le pays de référence, ramenées à la population française ; absent = moins de 3
 *   nom     orthographe à montrer. « n » reste le même dans toutes les langues : c'est lui qu'on enregistre et qu'on partage
 *   g, filles, ailleurs, v   sexe, pays où il est plus donné et notes, vus de ce pays
 */
export function adapterBase(base, complements) {
  if (!complements) return base;
  const propres = new Map(complements.propres), montres = new Set(complements.montres);
  const prenoms = base.prenoms.map(({ ailleurs: _, ...p }) => {
    const { nb = 0, v = {}, nom = p.n, ...reste } = propres.get(p.n) ?? {};
    return {
      ...p, ...reste, nom,
      cache: p.cache && !montres.has(p.n),
      naissances: nb,
      graphies: nom === p.n ? p.graphies : [p.n, ...p.graphies.filter(g => g !== nom)],
      v: p.v.map((note, j) => {
        const k = base.attributs[j];
        return FRANCE_SEULE.includes(k) ? 0 : v[k] ?? (k === 'fre' ? 0 : note);
      }),
    };
  });
  return { ...base, prenoms };
}
