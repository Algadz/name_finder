// Langue de la page : celle de l'adresse (?lang=en), sinon la dernière choisie, sinon celle du navigateur.
import { LANGUES, choisirLangue } from './langues/commun.js';

const CLE = 'jeu-prenoms-langue';
const lue = () => { try { return localStorage.getItem(CLE); } catch { return null; } };
const garder = l => { try { localStorage.setItem(CLE, l); } catch { /* navigation privée */ } };

export const LANGUE = choisirLangue([new URL(location.href).searchParams.get('lang'), lue(), ...(navigator.languages ?? [])]);
/** Tous les textes du jeu dans cette langue. */
export const T = (await import(`./langues/${LANGUE}.js`)).default;

/** Traduit les éléments data-t de index.html, écrits en français, et remplit le menu des langues. */
export function traduirePage(menu) {
  document.documentElement.lang = LANGUE;
  if (T.accueil) {
    document.title = T.accueil.titrePage;
    document.querySelector('meta[name=description]').content = T.accueil.description;
    for (const e of document.querySelectorAll('[data-t]')) e.textContent = T.accueil[e.dataset.t];
    for (const e of document.querySelectorAll('[data-t-label]')) e.setAttribute('aria-label', T.accueil[e.dataset.tLabel]);
  }
  menu.replaceChildren(...Object.entries(LANGUES).map(([code, nom]) => {
    const o = new Option(nom, code, code === LANGUE, code === LANGUE);
    o.lang = code;
    return o;
  }));
  menu.onchange = () => {
    garder(menu.value);
    const adresse = new URL(location.href);
    adresse.searchParams.set('lang', menu.value);
    location.replace(adresse);
  };
  document.documentElement.classList.remove('attente');
}
