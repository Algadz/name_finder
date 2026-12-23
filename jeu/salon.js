// Mode à deux : lien entre ce téléphone et celui de l'autre parent, par le service (service/duo.js).
import { SERVICE } from './envoi.js';

const CLE = 'jeu-prenoms-salon';
const ATTENTE = 2000;

const hasard = octets => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(octets)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

/** Le salon gardé dans le navigateur. { code, cle, place, cree, fini, envoi, confirme, autre, contenu, probleme } */
export let salon = null;
try { salon = JSON.parse(localStorage.getItem(CLE)); } catch { /* navigation privée */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(salon)); } catch { /* navigation privée */ } };

const nouveau = plus => {
  salon = { cle: hasard(16), cree: false, fini: false, envoi: 0, confirme: null, autre: 'absent', contenu: null, probleme: null, ...plus };
  garder();
};
export const creerSalon = () => nouveau({ code: hasard(12), place: 'a' });
export const rejoindreSalon = code => nouveau({ code, place: 'b' });
/** Revient au salon d'avant, si l'invitation n'est plus valable. */
export function remettreSalon(s) { salon = s; garder(); }
export function quitterSalon() { salon = null; try { localStorage.removeItem(CLE); } catch { /* navigation privée */ } }
/** Les goûts partent au prochain échange, et l'autre les verra quand il aura fini aussi. */
export function terminer() { salon.fini = true; garder(); }

let encours = null, minuteur;
/**
 * Envoie ce qui a changé et relit la moitié de l'autre. partager : rend les goûts à envoyer. Rend true si quelque chose a changé.
 * probleme : 'reseau' (on réessaiera), 'perdu' (salon supprimé ou inconnu), 'plein' (deux personnes y jouent déjà).
 */
export async function echanger(partager) {
  clearTimeout(minuteur);
  if (encours) await encours;
  if (!salon) return false;
  return encours = envoyer(salon, partager).finally(() => { encours = null; });
}
async function envoyer(s, partager) {
  const avant = JSON.stringify([s.autre, s.contenu, s.probleme, s.cree]);
  const contenu = s.fini ? partager() : null, json = JSON.stringify(contenu), neuf = json !== s.confirme;
  const demande = { code: s.code, cle: s.cle, place: s.place, ...(s.place === 'a' && !s.cree ? { creer: true } : {}), ...(neuf ? { envoi: ++s.envoi, contenu } : {}) };
  try {
    // Texte simple : pas de demande préalable du navigateur, et l'envoi part même si on quitte la page.
    const r = await fetch(`${SERVICE}/duo`, { method: 'POST', body: JSON.stringify(demande), keepalive: true, credentials: 'omit', referrerPolicy: 'origin' });
    if (r.ok) {
      Object.assign(s, await r.json(), { cree: true, probleme: null });
      if (neuf) s.confirme = json;
    } else s.probleme = r.status === 404 ? 'perdu' : r.status === 409 ? 'plein' : 'reseau';
  } catch { s.probleme = 'reseau'; }
  if (salon !== s) return false; // salon quitté entre-temps
  garder();
  return JSON.stringify([s.autre, s.contenu, s.probleme, s.cree]) !== avant;
}
/** Même chose, après un court instant : plusieurs réactions de suite ne font qu'un envoi. */
export function echangerBientot(faire) {
  clearTimeout(minuteur);
  minuteur = setTimeout(faire, ATTENTE);
}
