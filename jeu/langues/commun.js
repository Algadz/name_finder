/** Rend une fonction qui écrit un nombre et le mot qui suit, accordé : (3, 'prénom', 'prénoms') → « 3 prénoms ». */
export function compteur(locale) {
  const regles = new Intl.PluralRules(locale);
  return (n, un, plusieurs) => `${n.toLocaleString(locale)} ${regles.select(n) === 'one' ? un : plusieurs}`;
}

/** Langues du jeu, dans l'ordre du menu. Chacune a son fichier dans ce dossier. */
export const LANGUES = { fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch', pt: 'Português', it: 'Italiano' };

/** Première langue connue parmi les souhaits (« pt-BR » vaut « pt »), sinon l'anglais. */
export function choisirLangue(souhaits) {
  return souhaits.map(l => String(l ?? '').slice(0, 2).toLowerCase()).find(l => Object.hasOwn(LANGUES, l)) ?? 'en';
}
