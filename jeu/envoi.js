// Enregistrement anonyme des parties. Rien ici ne doit pouvoir gêner le jeu : sans réseau, on joue pareil.
import { MOTEUR } from './moteur.js';

export const SERVICE = 'https://name-finder.name-finder-jeu.workers.dev';
// Ni les essais sur un ordinateur, ni les navigateurs automatiques n'enregistrent de partie.
const actif = () => location.hostname === 'algadz.github.io' && !navigator.webdriver;
const PAS = 8; // un envoi toutes les 8 actions, et quand on quitte la page

/**
 * Ce qu'on enregistre d'une partie : réponses, prénoms montrés, réactions. Format : service/partie.js.
 * Jamais s.o en entier : il contient le nom de famille, les prénoms en tête, de la fratrie ou à éviter.
 */
export function resumer(s, prenoms, versionBase) {
  if (!s?.id || !s.trace) return null; // partie commencée avant l'enregistrement
  const encours = (s.liste ?? []).filter(a => s.reactions[a.i]).map(a => [prenoms[a.i].n, a.surprise ? 1 : 0]);
  return {
    id: s.id, langue: s.o.langue ?? 'fr', pays: 'FR', genre: s.o.genre, moteur: MOTEUR, base: versionBase,
    langues: [...(s.o.anglais ? ['en'] : []), ...(s.o.allemand ? ['de'] : [])],
    reponses: s.trace.reponses, listes: [...s.trace.listes, ...(encours.length ? [encours] : [])],
    reactions: Object.fromEntries(Object.entries(s.reactions).map(([i, r]) => [prenoms[i].n, r])),
    finale: s.trace.finale, finalistes: (s.finalistes ?? []).map(i => prenoms[i].n), utile: s.utile ?? null,
  };
}

/** Ce que le jeu a appris des autres parties. Jamais bloquant : sans réponse rapide, on joue avec les notes de départ. */
export async function chargerAppris(langue = 'fr') {
  if (!actif()) return {};
  try {
    const r = await fetch(`${SERVICE}/appris?langue=${langue}`, { signal: AbortSignal.timeout(2000), credentials: 'omit' });
    return r.ok ? await r.json() : {};
  } catch { return {}; }
}

let dernier = '', actions = 0;
/** À appeler après chaque action. fermeture : la page est peut-être en train de disparaître. */
export function envoyerPartie(s, prenoms, versionBase, fermeture = false) {
  if (!actif() || (!fermeture && ++actions < PAS)) return;
  const p = resumer(s, prenoms, versionBase);
  if (!p?.reponses.length) return;
  const contenu = JSON.stringify(p);
  if (contenu === dernier) return;
  actions = 0;
  s.envoi = (s.envoi ?? 0) + 1;
  // Texte simple : pas de demande préalable du navigateur, donc l'envoi part même à la fermeture.
  fetch(`${SERVICE}/partie`, { method: 'POST', body: JSON.stringify({ ...p, envoi: s.envoi }), keepalive: true, credentials: 'omit', referrerPolicy: 'origin' })
    .then(r => { if (r.ok) dernier = contenu; }).catch(() => { /* prochain essai au prochain envoi */ });
}
