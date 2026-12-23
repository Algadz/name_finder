// Adapte la base de prénoms à la langue du joueur, avec donnees/langues/<langue>.json. En français, rien ne change.

/** La base et ses compléments. À n'utiliser qu'ici et dans le calcul de l'apprentissage, pour que les deux voient les mêmes prénoms. */
export const fichierLangue = langue => (langue === 'fr' ? null : `donnees/langues/${langue}.json`);

/**
 * Ajoute les prénoms masqués en France mais faciles, ou courants, dans cette langue, et ce qui change pour les autres :
 *   nb      naissances par an dans les pays de la langue, ramenées à la population française
 *   nom     orthographe à montrer. « n » reste le même dans toutes les langues : c'est lui qu'on enregistre
 *   g, filles, v   sexe et notes différents de ceux de la France
 */
export function adapterBase(base, complements) {
  if (!complements) return base;
  const propres = new Map(complements.propres);
  const prenoms = [...base.prenoms, ...complements.prenoms].map(p => {
    const c = propres.get(p.n);
    if (!c) return p;
    const { nb = 0, v = {}, nom = p.n, ...reste } = c;
    return {
      ...p, ...reste, nom,
      naissances: Math.max(nb, p.moyenne_2023_2025 ?? 0),
      graphies: nom === p.n ? p.graphies : [p.n, ...p.graphies.filter(g => g !== nom)],
      v: p.v.map((note, j) => v[base.attributs[j]] ?? note),
    };
  });
  return { ...base, prenoms };
}
