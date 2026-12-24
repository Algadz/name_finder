import { creerMoteur, adapter, plusieursReponses } from './moteur.js';
import { adapterBase, fichierLangue } from './base-langue.js';
import { emballer, deballer, retenir } from './sauvegarde.js';
import { envoyerPartie, chargerAppris } from './envoi.js';
import { LANGUE, T, traduirePage } from './langue.js';
import { creerDuo, nouveauDuo, lireInvitation } from './duo.js';
import { salon, rejoindreSalon, remettreSalon, quitterSalon, echanger } from './salon.js';
import { creerEcranDuo } from './duo-ecran.js';
import { creerImage, adresseJeu } from './image.js';
import { creerCigogne, tirage } from './cigogne.js';

const $ = id => document.getElementById(id);
const CLE = 'jeu-prenoms-5', CLE_MEMOIRE = 'jeu-prenoms-deja-pose';
// Un double appui ne doit pas répondre aussi à l'écran suivant.
const PAUSE = 250;
const IMAGE_MAX = 5;
let moteur, attributs, versionBase, s = null;
let origines = {};     // origine et sens, par prénom ; un prénom sans source sûre n'y est pas
let ecranDuo, invite = null; // invite : invitation à jouer à deux, lue dans l'adresse
let ecran = 'accueil'; // accueil, question, prenom, miroir, conseil, finale, fini, et pour le mode à deux : invitation, duo, duo-prenom, duo-duels
let coince = false;    // « Presque » vient d'être touché : on demande ce qui coince
let ouvert = null;     // prénom déplié dans le carnet
let affiche = 0;
let geste = null;      // ce que le joueur vient de faire, { i, r } pour un avis : la cigogne y réagit. null après un retour
let presente = null;   // dernier prénom présenté : le même ne se fait pas attendre deux fois
let serie = 0;         // avis identiques de suite : positif pour des coups de cœur, négatif pour des refus
const pile = [];       // états précédents, pour le retour

const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nom = i => moteur.prenoms[i].nom;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(emballer(s, moteur.prenoms, attributs))); } catch { /* navigation privée */ } };
function relire() {
  try { return deballer(JSON.parse(localStorage.getItem(CLE)), moteur.prenoms, attributs); } catch { return null; }
}

const memoire = () => { try { return JSON.parse(localStorage.getItem(CLE_MEMOIRE)) ?? {}; } catch { return {}; } };
/** Retient la question à laquelle on vient de répondre, pour que la prochaine partie en pose d'autres. */
function memoriser(q) {
  const noms = [q.a, q.b, ...(q.l ?? [])].filter(i => i !== undefined).map(i => moteur.prenoms[i].n);
  try { localStorage.setItem(CLE_MEMOIRE, JSON.stringify(retenir(memoire(), { code: q.k, noms }))); } catch { /* navigation privée */ }
}

// ---------- Dessins

const COEUR = '<svg class="coeur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.5 2 12 2 8.2A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 10 2.2C22 12 19 15.5 12 21z"/></svg>';
const CROIX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const VAGUE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14c3-6 6-6 9-2s6 4 9-2"/></svg>';
const etiquette = (i, plus = '') => `<span class="etiquette ${plus}" style="--l:${nom(i).length}">${nom(i)}</span>`;
const ruban = i => `<span class="ruban" style="--l:${nom(i).length}">${nom(i)}</span>`;
/** Le haut de l'écran : ce que dit la cigogne et les prénoms à gauche, elle à droite. */
const scene = (contenu, plus = '') => `<div class="haut ${plus}"><div class="dire">${contenu}</div></div>`;
const bulle = titre => `<h2 tabindex="-1" class="bulle">${titre}</h2>`;

function couture(fait, total, texte) {
  $('couture').innerHTML = Array.from({ length: total }, (_, z) => `<i class="${z < fait ? 'fait' : z === fait ? 'ici' : ''}"></i>`).join('');
  $('couture').setAttribute('aria-label', texte);
}

let minuteur;
function annoncer(texte) {
  $('annonce').textContent = texte;
  $('annonce').classList.add('vu');
  clearTimeout(minuteur);
  minuteur = setTimeout(() => $('annonce').classList.remove('vu'), Math.max(2200, texte.length * 55));
}

// ---------- Écrans

function afficher() {
  const jeu = ecran !== 'accueil';
  $('accueil').hidden = jeu;
  $('jeu').hidden = !jeu;
  affiche = performance.now();
  passer = null;
  venue++;
  if (!jeu) { geste = null; return accueil(); }
  if (ecran === 'question') question();
  else if (ecran === 'prenom') prenom();
  else if (ecran === 'conseil') conseil();
  else if (ecran === 'finale') finale();
  else if (ecran === 'miroir') miroir();
  else if (ecran === 'fini') fini();
  else aDeux();
  installer();
  geste = null;
  carnet();
  barre();
  scrollTo(0, 0);
  $('scene').querySelector('h2')?.focus({ preventScroll: true });
}

const surDuo = () => ecran === 'invitation' || ecran.startsWith('duo');
function aDeux() {
  const { page, haut, panneau } = ecranDuo.rendre(ecran, invite);
  $('scene').innerHTML = page ? `<div class="panneau duo">${page}</div>` : `${haut}<div class="panneau">${panneau}</div>`;
}

// ---------- La cigogne

const C = T.cigogne, tirer = tirage();
const dire = texte => { const b = $('dit'); if (b) { b.textContent = texte.replace(/ (?=[?!:;])/g, '\u00a0'); b.classList.remove('neuve'); void b.offsetWidth; b.classList.add('neuve'); } };
const cigogne = creerCigogne({
  titre: C.titre,
  toucher() { if (!passer) { cigogne.reagir('touche'); dire(tirer('touche', C.touche)); } },
  attendre() { if (ecran === 'prenom' && !coince && !passer) dire(tirer('attente', C.attente)); },
});
const famille = r => (r === 'o' ? 'oui' : r === 'n' ? 'non' : r ? 'presque' : 'note');
/** Après chaque écran : la cigogne prend sa place et réagit à ce que le joueur vient de faire. */
function installer() {
  const haut = $('scene').querySelector('.haut:not(.duo .haut)');
  if (!haut) return;
  cigogne.placer(haut, s.qn / 15);
  if (ecran === 'prenom' && !coince) return; // presenter() s'en charge
  cigogne.reagir(!geste ? 'hoche' : ecran === 'finale' && !moteur.duelFinale(s) ? 'danse' : coince ? 'penche' : famille(geste.r));
}

let venue = 0, passer = null; // passer : abrège la réflexion en cours
/** Elle réagit au dernier avis, réfléchit entre de vrais prénoms du classement, puis montre le sien. */
async function presenter(a, n) {
  const moi = venue, haut = $('scene').querySelector('.haut'), panneau = $('scene').querySelector('.panneau'), { i, r } = geste ?? {};
  const { pistes, lien: [pourquoiLui, reference] } = moteur.reflexion(s, a.i, i);
  const complet = n === 0, premiere = complet && !s.montres.length;
  const propos = premiere ? T.premiers : complet ? T.ajuste : pourquoiLui === 'aime' ? C.aime(nom(reference)) : ['surprise', 'contraste'].includes(pourquoiLui) ? C[pourquoiLui] : tirer('propose', C.propose);
  if (!geste || presente === a.i) { dire(propos); cigogne.reagir('offre'); return; }
  presente = a.i;

  let vite = false, reprendre = null;
  const pause = ms => (vite || cigogne.calme ? undefined : new Promise(ok => { const m = setTimeout(ok, ms); reprendre = () => { clearTimeout(m); ok(); }; }));
  passer = () => { vite = true; reprendre?.(); };
  haut.classList.add('reflechit');
  panneau.classList.add('attend');
  panneau.inert = true;
  if (r) {
    serie = r === 'o' ? Math.max(1, serie + 1) : r === 'n' ? Math.min(-1, serie - 1) : 0;
    cigogne.reagir(serie === 3 ? 'calin' : famille(r), true);
    dire(serie === 3 ? C.serieOui : serie === -3 ? C.serieNon : tirer(famille(r), C[famille(r)]));
    await pause(750);
    if (moi !== venue) return;
  }
  const melange = l => l.sort(() => Math.random() - .5);
  const candidats = melange([a.i, ...melange(pistes).slice(0, complet ? 3 : 2)]);
  cigogne.reagir('pense', true);
  haut.insertAdjacentHTML('beforeend', `<div class="pensee" aria-hidden="true"><p>${complet ? C.pense.tri(moteur.possibles(s).length) : reference === undefined ? C.pense[pourquoiLui] : C.pense[pourquoiLui](nom(reference))}</p><div>${candidats.map(z => `<span>${nom(z)}</span>`).join('')}</div><i></i><i></i></div>`);
  const nuage = haut.querySelector('.pensee'), mots = [...nuage.querySelectorAll('span')], etape = complet ? 160 : 80;
  dire('');
  for (const m of mots) { await pause(etape); m.classList.add('vu'); }
  await pause(complet ? 450 : 240);
  for (const [z, m] of mots.entries()) if (candidats[z] !== a.i) { await pause(etape); m.classList.add('non'); }
  mots[candidats.indexOf(a.i)].classList.add('elu');
  await pause(complet ? 380 : 240);
  if (moi !== venue) return;
  passer = null;
  nuage.remove();
  haut.classList.remove('reflechit');
  panneau.classList.remove('attend');
  panneau.inert = false;
  affiche = performance.now();
  dire(propos);
  cigogne.reagir('propose');
}
/** Le bouton « À deux » reste à portée pendant toute la partie, une fois l'invitation envoyée. */
function barre() {
  $('retour').hidden = ecran === 'invitation';
  $('ouvrir-carnet').hidden = !s;
  $('ouvrir-duo').hidden = !salon || !s?.duo || surDuo();
  $('ouvrir-duo').classList.toggle('neuf', ecranDuo.nouveau());
}
/** Des nouvelles de l'autre téléphone, ou un détail à déplier : même écran, sans remonter en haut ni perdre le focus. */
function rafraichir() {
  if (ecran === 'accueil') return accueil();
  barre();
  if (ecran !== 'duo') return;
  const actif = document.activeElement?.closest('#scene [data-duo]')?.dataset;
  aDeux();
  if (actif) $('scene').querySelector(`[data-duo="${actif.duo}"]${actif.n ? `[data-n="${actif.n}"]` : ''}`)?.focus({ preventScroll: true });
}

function saluer() {
  cigogne.placer($('salut'), .5);
  cigogne.reagir('coucou');
}
function accueil() {
  if ($('salut').querySelector('.cigogne') === null) saluer();
  $('encours').hidden = !s;
  $('formulaire').hidden = !!s;
  $('recommencer').setAttribute('aria-expanded', !s);
  $('reprendre-duo').hidden = !salon || !s?.duo;
  $('reprendre-duo').textContent = T.duo.titre;
  if (s) $('encours-texte').textContent = `${T.enCours(s.favoris.length)}${salon && s.duo ? ` ${T.duo.quitte}` : ''}`;
}

function question() {
  const q = s.question, bouton = (texte, i) => `<button data-i="${i}">${texte}</button>`;
  const nomme = (i, z) => `<button class="ruban" style="--l:${nom(i).length}" data-i="${z}">${nom(i)}</button>`;
  const { faits, total } = moteur.avancementQuestions(s);
  couture(faits, total, T.avanceQuestions(faits + 1, total));
  let haut, bas;
  if (q.t === 'D') {
    haut = `${bulle(T.duel)}<div class="noms">${nomme(q.a, 0)}${nomme(q.b, 1)}</div>`;
    bas = `<div class="choix deux">${bouton(T.lesDeux, 2)}${bouton(T.aucunDeux, 3)}</div>`;
  } else if (q.t === 'T') {
    haut = `${bulle(T.trio)}<div class="noms">${q.l.map(nomme).join('')}</div>`;
    bas = `<div class="choix">${bouton(T.aucunTrois, 3)}</div>`;
  } else if (q.t === 'R' || q.t === 'P') {
    haut = `${bulle(q.t === 'R' ? T.reaction : T.coince)}<div class="noms">${ruban(q.a)}</div>`;
    bas = q.t === 'R' ? avis([0, 1, 2], 'i')
      : raisonsPresque(moteur.nuances(q.a).map(([, mot], i) => [i, mot]), 'i', moteur.nuances(q.a).length);
  } else {
    const [titre, choix] = T.questions[q.k], plusieurs = plusieursReponses(q.k), dernier = choix.length - 1;
    haut = `<div class="bulle"><h2 tabindex="-1">${titre}</h2><small>${plusieurs ? T.plusieurs : places()}</small></div>`;
    const textes = choix.map(t => adapter(t, s.o.genre, T.journal.ou));
    bas = `<div class="choix ${plusieurs ? 'deux' : textes.some(t => t.length > 24) ? 'long' : ''}">${textes.map((t, i) => (plusieurs && i < dernier
      ? `<button data-multi="${i}" aria-pressed="false">${t}</button>` : bouton(t, i))).join('')}</div>${plusieurs ? `<button class="principal" id="valider" disabled>${T.valider}</button>` : ''}`;
  }
  $('scene').innerHTML = `${scene(haut)}<div class="panneau">${bas}</div>`;
}

/** Les trois boutons sont toujours dans le même ordre et à la même place. */
function avis([oui, presque, non], attribut) {
  return `<div class="trois"><button data-${attribut}="${non}">${CROIX}${T.non}</button><button data-${attribut}="${presque}">${VAGUE}${T.presque}</button><button data-${attribut}="${oui}">${COEUR}${T.oui}</button></div>`;
}
const raisonsPresque = (liste, attribut, autre) => `<div class="choix deux">${[...liste, [autre, T.jeNeSaisPas]].map(([k, mot]) => `<button data-${attribut}="${k}">${mot}</button>`).join('')}</div>`;

function places() {
  const total = moteur.possibles(s).length;
  return s.qn ? T.enJeu(total) : T.auDepart(total);
}

const courant = () => s.liste.find(a => !s.reactions[a.i]);

function faits(i) {
  const p = moteur.prenoms[i];
  return [T.niveaux[moteur.niveau(i)], ...(p.ailleurs ? [T.ailleurs(T.lieux[p.ailleurs] ?? p.ailleurs)] : []), ...(p.graphies.length ? [T.graphies(p.graphies.slice(0, 3))] : [])].join(', ');
}
/** « Origine : hébreu, « grâce » ». La source n'est liée que là où l'on prend le temps de lire. */
function sens(i, source = false) {
  const [langue, mot, adresse, probable] = origines[moteur.prenoms[i].n] ?? [];
  if (!langue) return '';
  const texte = echapper(T.origine(T.origines[langue], mot, !!probable));
  return `<p class="sens">${texte}${source ? ` <a href="${echapper(adresse)}" target="_blank" rel="noopener">${T.source}</a>` : ''}</p>`;
}
const avecNom = i => (s.o.famille ? `<strong>${echapper(`${nom(i)} ${s.o.famille}`)}</strong>` : '');
function pourquoi(i) {
  const t = moteur.raisons(s, i).join(', ');
  return t ? t[0].toUpperCase() + t.slice(1) : T.decale;
}

function prenom() {
  const a = courant(), n = s.liste.indexOf(a);
  couture(n, s.liste.length, T.avanceListe(n + 1, s.liste.length));
  $('scene').innerHTML = `${scene(`<p id="dit" class="bulle" role="status">${coince ? T.coince : ''}</p><h2 tabindex="-1" class="noms">${ruban(a.i)}</h2>`)}
<div class="panneau">${coince ? raisonsPresque(moteur.nuances(a.i), 'r', 'p')
    : `<div class="fiche">${avecNom(a.i)}<p>${pourquoi(a.i)}</p>${sens(a.i)}<small>${faits(a.i)}</small></div>${avis(['o', '?', 'n'], 'r')}${moteur.questionsRestantes(s) ? `<button class="lien plus" data-plus>${T.plusDeQuestions}</button>` : ''}`}</div>`;
  if (!coince) presenter(a, n);
}

// Ce que ses coups de cœur disent du joueur, et que ses réponses ne disaient pas.
function miroir() {
  const { aime, dit, noms } = moteur.miroir(s), mots = l => `<strong>${l.map(([k, haut]) => T.mots[k][haut]).join(', ')}</strong>`;
  couture(1, 1, T.miroir.titre);
  $('scene').innerHTML = `${scene(`<div class="bulle"><h2 tabindex="-1">${T.miroir.titre}</h2>${dit.length ? `<p>${T.miroir.dit} ${mots(dit)}</p>` : ''}<p>${dit.length ? T.miroir.mais : T.miroir.aime} ${mots(aime)}</p></div><div class="rangee centre">${noms.slice(-4).map(i => etiquette(i)).join('')}</div>`)}
<div class="panneau"><div class="choix"><button class="principal" data-miroir="1">${T.miroir.explorer}</button><button data-miroir="0">${T.miroir.garder}</button></div></div>`;
}

// On propose la finale au moment où elle devient utile, sans jamais l'imposer.
function conseil() {
  couture(1, 1, T.carnetBouton(s.favoris.length));
  $('scene').innerHTML = `${scene(`<div class="bulle"><h2 tabindex="-1">${T.conseil(s.favoris.length, moteur.finaleConseillee(s) === 'panne')}</h2><p>${T.conseilTexte}</p></div><div class="rangee centre" aria-hidden="true">${s.favoris.slice(-6).map(i => etiquette(i)).join('')}</div>`)}
<div class="panneau"><div class="choix"><button class="principal" data-f="demarrer">${T.departager}</button><button data-f="reporter">${T.continuer}</button></div></div>`;
}

function finale() {
  const duel = moteur.duelFinale(s);
  if (duel) {
    const { faits: n, total } = moteur.avancementFinale(s);
    couture(n, total, T.avanceFinale(n + 1, total));
    $('scene').innerHTML = `${scene(`<div class="bulle"><h2 tabindex="-1">${T.finale}</h2><small>${T.avanceFinale(n + 1, total)}</small></div><div class="noms">${duel.map((i, z) => `<button class="ruban" style="--l:${nom(i).length}" data-f="${z}">${nom(i)}</button>`).join('')}</div>`)}
<div class="panneau"><div class="choix deux"><button data-f="2">${T.garderDeux}</button><button data-f="quitter">${T.continuer}</button></div></div>`;
    return;
  }
  couture(1, 1, T.finalistes);
  $('scene').innerHTML = `${scene(`${bulle(T.finalistes)}<div class="noms">${moteur.finalistes(s).map(ruban).join('')}</div>`, 'palmares')}
<div class="panneau">${sondage()}<div class="choix deux"><button class="principal" data-image>${T.image.partager}</button><button data-bilan>${T.bilan}</button><button data-f="demarrer">${T.refaire}</button><button data-f="quitter">${T.continuer}</button><button data-duo="ouvrir">${T.duo.jouer}</button></div><textarea class="champ" rows="5" readonly hidden aria-label="${T.bilan}"></textarea></div>`;
}

function fini() {
  couture(1, 1, T.toutVu);
  $('scene').innerHTML = `${scene(`<div class="bulle"><h2 tabindex="-1">${T.toutVu}</h2><p>${T.toutVuTexte}</p></div>`)}<div class="panneau">${sondage()}<button class="principal" data-carnet>${T.voirFavoris}</button></div>`;
}

// ---------- « Avez-vous trouvé ? » : la seule mesure directe de l'utilité du jeu

const UTILE = ['oui', 'peutEtre', 'non'];
// Tout le monde ne va pas jusqu'aux finalistes : à partir de quelques coups de cœur, le carnet pose aussi la question.
const UTILE_MIN = 3;
const surFin = () => ecran === 'fini' || (ecran === 'finale' && !moteur.duelFinale(s));
const sondage = () => `<div class="utile" role="group" aria-label="${T.utile.question}"><strong>${T.utile.question}</strong><div>${UTILE.map(u => `<button data-utile="${u}" aria-pressed="${s.utile === u}">${T.utile[u]}</button>`).join('')}</div><small role="status">${s.utile ? T.utile.merci : ''}</small></div>`;
/** Ne change pas d'écran et n'entre pas dans « Retour ». On peut changer d'avis. */
function repondreUtile(u) {
  s.utile = u;
  garder();
  envoyerPartie(s, moteur.prenoms, versionBase, true); // tout de suite : c'est souvent le dernier geste
  document.querySelectorAll('[data-utile]').forEach(b => b.setAttribute('aria-pressed', b.dataset.utile === u));
  document.querySelectorAll('.utile small').forEach(e => { e.textContent = T.utile.merci; });
}

// ---------- Carnet : un panneau à droite sur ordinateur, une feuille sur téléphone

function carnet() {
  if (!s) { $('cote').innerHTML = $('carnet').innerHTML = ''; return; }
  const n = s.favoris.length, presque = Object.keys(s.reactions).map(Number).filter(i => !['o', 'n'].includes(s.reactions[i]));
  $('ouvrir-carnet').innerHTML = `${COEUR}${n}`;
  $('ouvrir-carnet').setAttribute('aria-label', T.carnetBouton(n));
  const rangee = l => `<div class="rangee">${l.map(i => `<button class="etiquette" data-voir="${i}" aria-pressed="${i === ouvert}">${nom(i)}</button>`).join('')}</div>`;
  const detail = l => (l.includes(ouvert) ? `<div class="detail"><h3>${s.o.famille ? avecNom(ouvert) : nom(ouvert)}</h3>${sens(ouvert, true)}<small>${faits(ouvert)}</small>${s.finale ? '' : `<button data-basculer="${ouvert}">${s.reactions[ouvert] === 'o' ? T.retirer : T.remettre}</button>`}</div>` : '');
  const finalistes = (s.finalistes ?? []).filter(i => s.favoris.includes(i)), autres = s.favoris.filter(i => !finalistes.includes(i));
  const aMontrer = pourImage(finalistes);
  const html = `<div class="pages"><div class="tete"><h2>${n ? T.carnetBouton(n) : T.carnet}</h2><button class="lien fermer" data-fermer>${T.fermer}</button></div>
${n ? '' : `<p>${T.vide}</p>`}${moteur.finalePossible(s) && !s.finale ? `<button class="principal" data-departager>${T.departager}</button>` : ''}
${finalistes.length ? `<h3>${T.finalistes}</h3>${detail(finalistes)}${rangee(finalistes)}${autres.length ? `<h3>${T.autres}</h3>` : ''}` : ''}${detail(autres)}${rangee(autres)}
${presque.length ? `<h3>${T.presqueTitre}</h3><p>${T.presqueTexte}</p>${detail(presque)}${rangee(presque)}` : ''}
${n >= UTILE_MIN && !surFin() ? sondage() : ''}
<div class="actions">${aMontrer.length ? `<button data-image>${T.image.partager}</button>` : ''}${n ? `<button data-envoyer>${T.envoyer}</button>` : ''}${surDuo() ? '' : `<button data-duo="ouvrir">${T.duo.jouer}</button>`}<button data-bilan>${T.bilan}</button></div><textarea class="champ" rows="8" readonly hidden aria-label="${T.bilan}"></textarea></div>`;
  $('cote').innerHTML = html;
  $('carnet').innerHTML = html;
}

function texteBilan() {
  const b = T.resume, ligne = (nom, valeur) => `${nom}${b.separateur}${valeur}`, liste = l => l.map(nom).join(', ') || b.aucun;
  return [
    b.titre,
    ligne(b.recherche, [b[s.o.genre], ...(s.o.anglais ? [b.anglais] : []), ...(s.o.allemand ? [b.allemand] : [])].join(', ')),
    ligne(b.enTete, s.o.enTete || b.aucun),
    ligne(b.favoris, liste(s.favoris)),
    ligne(b.listes, s.tour),
    ...(s.finalistes ? [ligne(b.finalistes, liste(s.finalistes))] : []),
    '', b.reactions, ...Object.entries(s.reactions).map(([i, r]) => ligne(nom(i), T.reactions[r])),
    '', b.reponses, ...s.journal,
  ].join('\n');
}

async function copier(texte, fait, b) {
  try {
    await navigator.clipboard.writeText(texte);
    b.textContent = fait;
  } catch {
    const zone = b.closest('.pages, .panneau')?.querySelector('textarea');
    if (!zone) return annoncer(texte);
    zone.hidden = false;
    zone.value = texte;
    zone.select();
  }
}
const envoyer = (rangs, b) => envoyerTexte(rangs.map(nom), b);
function envoyerTexte(noms, b) {
  const texte = T.envoi(noms);
  if (navigator.share) navigator.share({ text: texte }).catch(() => { /* partage annulé */ });
  else copier(texte, T.listeCopiee, b);
}

// ---------- Image à envoyer aux proches : on la montre d'abord, prête à partir

/** Les finalistes encore aimés, sinon les coups de cœur s'ils tiennent sur l'image. */
const pourImage = finalistes => (finalistes.length ? finalistes : s.favoris.length <= IMAGE_MAX ? s.favoris : []);
let image = null; // { noms, fichier, url }

async function montrerImage(rangs) {
  const noms = rangs.map(nom), demande = image = { noms };
  $('image-vue').innerHTML = '';
  $('image-actions').innerHTML = '';
  $('image-texte').hidden = true;
  $('image-texte').setAttribute('aria-label', T.envoyer);
  $('image').setAttribute('aria-label', T.image.partager);
  $('image-fermer').textContent = T.fermer;
  $('image').showModal();
  try {
    demande.fichier = await creerImage({ noms, titre: T.image.titre, jeu: document.title, adresse: adresseJeu(location.href), fichier: T.image.fichier });
  } catch (e) { console.error(e); }
  if (image !== demande) return; // refermée entre-temps
  const { fichier } = demande;
  if (fichier) {
    demande.url = URL.createObjectURL(fichier);
    const vue = new Image(1080, 1350);
    vue.src = demande.url;
    vue.alt = T.envoi(noms);
    $('image-vue').replaceChildren(vue);
  } else $('image-vue').innerHTML = `<p role="alert">${T.image.echec}</p>`;
  const partage = fichier && navigator.canShare?.({ files: [fichier] });
  $('image-actions').innerHTML = `${partage ? `<button class="principal" data-partir>${T.image.envoyer}</button>` : ''}${fichier ? `<button class="${partage ? '' : 'principal'}" data-enregistrer>${T.image.enregistrer}</button>` : ''}<button data-texte>${T.envoyer}</button>`;
  $('image-actions').querySelector('button').focus();
}
function enregistrerImage() {
  const a = document.createElement('a');
  a.href = image.url;
  a.download = image.fichier.name;
  a.click();
}
$('image').onclose = () => { if (image?.url) URL.revokeObjectURL(image.url); image = null; };
$('image').onclick = e => {
  const b = e.target.closest('button');
  if (e.target === $('image') || b?.id === 'image-fermer') return $('image').close();
  if (!b) return;
  // L'image part seule : jointe à un texte, certaines messageries n'envoient que l'un des deux.
  if ('partir' in b.dataset) navigator.share({ files: [image.fichier] }).catch(x => { if (x.name !== 'AbortError') enregistrerImage(); });
  else if ('enregistrer' in b.dataset) enregistrerImage();
  else envoyerTexte(image.noms, b);
};

function surCarnet(e) {
  const b = e.target.closest('button');
  if (e.target === $('carnet') || b?.matches('[data-fermer]')) return $('carnet').close();
  if (!b) return;
  const d = b.dataset;
  if (d.duo) {
    $('carnet').close();
    ouvrirDuo();
  } else if (d.utile) repondreUtile(d.utile);
  else if (d.voir) {
    ouvert = ouvert === +d.voir ? null : +d.voir;
    carnet();
  } else if (d.basculer) {
    const i = +d.basculer, retirer = s.reactions[i] === 'o';
    faire(() => {
      if (!retirer) return aimer(i);
      moteur.reagir(s, i, 'p');
      if (!s.refuses.includes(i)) s.refuses.push(i);
    }, ecran === 'duo' ? 'duo' : undefined);
  } else if ('departager' in d) {
    $('carnet').close();
    faire(() => moteur.demarrerFinale(s));
  } else if ('image' in d) montrerImage(pourImage((s.finalistes ?? []).filter(i => s.favoris.includes(i))));
  else if ('envoyer' in d) envoyer(s.favoris, b);
  else if ('bilan' in d) copier(texteBilan(), T.bilanCopie, b);
}
$('cote').onclick = $('carnet').onclick = surCarnet;
$('ouvrir-carnet').onclick = () => { ouvert = null; carnet(); $('carnet').showModal(); };

// ---------- Déroulement

/** Repêche un prénom : il devient un coup de cœur. */
function aimer(i) {
  moteur.reagir(s, i, 'o');
  s.refuses = s.refuses.filter(q => q !== i);
}

/**
 * Toute action du jeu passe ici : elle peut être annulée par « Retour », à l'écran ou sur le téléphone.
 * vue : écran suivant, pour le mode à deux ; l'action peut aussi le rendre. Sinon, il dépend de l'état de la partie.
 */
function faire(action, vue) {
  geste ??= {};
  pile.push(JSON.stringify({ ecran, coince, s }));
  history.pushState({ n: pile.length }, '');
  const rendue = action();
  suivre(typeof rendue === 'string' ? rendue : vue);
}

/** Choisit l'écran suivant selon l'état de la partie. */
function suivre(vue) {
  if (vue) ecran = vue;
  else if (moteur.avancementQuestions(s)) {
    s.question ??= moteur.prochaineQuestion(s);
    ecran = 'question';
  } else if (s.finale) ecran = 'finale';
  else if (s.liste && moteur.finaleConseillee(s)) ecran = 'conseil';
  else {
    if (!s.liste) {
      s.liste = moteur.composerListe(s);
    } else if (s.liste.length && !courant() && s.finaleReportee !== s.favoris.length && moteur.miroir(s)) {
      ecran = 'miroir'; // jamais juste après la proposition de finale
      return montrer();
    } else if (s.liste.length && !courant()) {
      moteur.affiner(s);
    }
    ecran = s.liste.length ? 'prenom' : 'fini';
  }
  montrer();
}
function montrer() {
  garder();
  envoyerPartie(s, moteur.prenoms, versionBase);
  afficher();
}

// Quitter la page, ou juste changer d'appli sur un téléphone : le dernier moment sûr pour enregistrer.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden' || !moteur || !s) return;
  envoyerPartie(s, moteur.prenoms, versionBase, true);
  garder();
});

$('retour').onclick = () => history.back();
addEventListener('popstate', e => {
  const n = e.state?.n ?? 0;
  if (n > pile.length) return history.go(pile.length - n); // « Suivant » : rien à rejouer
  if (n === pile.length) return;
  $('carnet').close();
  $('image').close();
  ouvert = geste = null;
  serie = 0;
  const { id, envoi, utile } = s;
  while (pile.length > n) ({ ecran, coince, s } = JSON.parse(pile.pop()));
  if (s?.id === id) Object.assign(s, { envoi, utile }); // le numéro d'envoi ne recule jamais, et l'avis reste
  // Revenir à l'accueil ne perd pas la partie.
  if (ecran === 'invitation') ecran = 'accueil';
  if (ecran === 'accueil') s = relire() ?? s;
  else garder();
  afficher();
});

const choisis = () => [...document.querySelectorAll('[data-multi][aria-pressed=true]')].map(b => +b.dataset.multi);
$('scene').onclick = e => {
  if (passer && e.target.closest('.haut')) return passer();
  const b = e.target.closest('button');
  if (!b || performance.now() - affiche < PAUSE) return;
  const d = b.dataset;
  if (d.duo === 'ouvrir') ouvrirDuo();
  else if (d.utile) repondreUtile(d.utile);
  else if (d.duo || d.avis) { if (d.avis) geste = { r: d.avis }; ecranDuo.agir(b); }
  else if (d.multi) {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    $('valider').disabled = !choisis().length;
  } else if (b.id === 'valider' || d.i) {
    const reponse = d.i ? +d.i : choisis(), q = s.question;
    if (q.t === 'R') geste = { r: ['o', 'p', 'n'][reponse] };
    faire(() => { memoriser(s.question); moteur.repondre(s, reponse); });
  } else if (d.miroir) faire(() => moteur.repondreMiroir(s, d.miroir === '1'));
  else if ('plus' in d) faire(() => moteur.demanderQuestions(s));
  else if (d.r === '?') faire(() => { coince = true; });
  else if (d.r) {
    geste = { i: courant().i, r: d.r };
    faire(() => { coince = false; moteur.reagir(s, courant().i, d.r); });
  }
  else if (d.f) faire(() => {
    if (d.f === 'demarrer') moteur.demarrerFinale(s);
    else if (d.f === 'reporter') moteur.reporterFinale(s);
    else if (d.f === 'quitter') s.finale = null;
    else {
      moteur.choisirFinale(s, +d.f);
      if (!moteur.duelFinale(s)) s.finalistes = moteur.finalistes(s);
    }
  });
  else if ('image' in d) montrerImage(moteur.finalistes(s));
  else if ('bilan' in d) copier(texteBilan(), T.bilanCopie, b);
  else if ('carnet' in d) $('ouvrir-carnet').click();
};

// Clavier : flèches pour les duels et les réactions, chiffres pour les réponses.
addEventListener('keydown', e => {
  if (ecran === 'accueil' || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,textarea')) return;
  if (passer) { if (/^(Arrow|\d| |Enter)/.test(e.key)) { e.preventDefault(); passer(); } return; }
  const trois = $('scene').querySelectorAll('.trois button'), noms = $('scene').querySelectorAll('.noms button');
  const b = trois.length ? trois[['ArrowLeft', 'ArrowDown', 'ArrowRight'].indexOf(e.key)]
    : noms.length ? noms[['ArrowLeft', 'ArrowRight'].indexOf(e.key)]
      : $('scene').querySelectorAll('.choix button')[e.key - 1];
  if (b) { e.preventDefault(); b.click(); }
});

$('reprendre').onclick = () => faire(() => {});
$('ouvrir-duo').onclick = $('reprendre-duo').onclick = ouvrirDuo;
$('recommencer').onclick = () => {
  $('formulaire').hidden = !$('formulaire').hidden;
  $('recommencer').setAttribute('aria-expanded', !$('formulaire').hidden);
  if (!$('formulaire').hidden) $('formulaire').scrollIntoView({ block: 'nearest' });
};
$('formulaire').onsubmit = e => {
  e.preventDefault();
  if (!moteur) return;
  faire(() => {
    commencer({
      genre: document.querySelector('[name=genre]:checked').value,
      anglais: $('anglais').checked, allemand: $('allemand').checked,
      famille: $('famille').value.trim(), enTete: $('en-tete').value.trim(),
      fratrie: $('fratrie').value.trim(), eviter: $('eviter').value.trim(),
    });
    quitterSalon();
  });
};
function commencer(reglages) {
  coince = false;
  presente = null;
  serie = 0;
  s = moteur.nouvellePartie({ langue: LANGUE, ...reglages, recents: memoire() });
  s.id = crypto.randomUUID(); // tiré à chaque partie : rien ne relie deux parties
}

// ---------- À deux

function ouvrirDuo() {
  $('annonce').classList.remove('vu');
  faire(() => { coince = false; }, 'duo');
  ecranDuo.actualiser();
}

/** Accepte l'invitation, avec une nouvelle partie ou celle en cours. On vérifie d'abord que le salon existe encore. */
async function accepter(garderPartie) {
  const { code, reglages: r } = invite, ancien = salon;
  rejoindreSalon(code);
  await echanger();
  if (['perdu', 'plein'].includes(salon.probleme)) {
    invite.probleme = salon.probleme;
    remettreSalon(ancien);
    return afficher();
  }
  history.replaceState(history.state, '', location.pathname + location.search); // les réglages ne restent pas dans l'adresse
  faire(() => {
    if (garderPartie) {
      Object.assign(s.o, { famille: r.famille, fratrie: r.fratrie, eviter: r.eviter });
      for (const t of `${r.fratrie},${r.eviter}`.split(/[,;\n]+| et /)) { const i = moteur.trouver(t); if (i >= 0) s.o.exclus.push(i); }
    } else commencer(r);
    s.duo = nouveauDuo();
    invite = null;
  }, garderPartie ? 'duo' : undefined);
}

/** À l'arrivée par un lien d'invitation. */
function lireLien() {
  invite = lireInvitation(location.hash);
  if (!invite) return;
  if (salon?.code === invite.code && s?.duo) { // déjà acceptée, ou envoyée depuis ce téléphone
    history.replaceState(history.state, '', location.pathname + location.search);
    invite = null;
    return ouvrirDuo();
  }
  ecran = 'invitation';
  afficher();
}
// Un lien collé dans l'onglet du jeu ne recharge pas la page tout seul.
addEventListener('hashchange', () => { if (lireInvitation(location.hash)) location.reload(); });

async function charger(chemin) {
  const r = await fetch(new URL(chemin, import.meta.url), { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${chemin} : ${r.status}`);
  return r;
}
traduirePage($('langue'));
// Jouer en anglais ou en allemand : le prénom doit d'abord bien se dire dans cette langue. Le joueur peut décocher.
$('anglais').checked = LANGUE === 'en';
$('allemand').checked = LANGUE === 'de';
$('bonjour').textContent = C.bonjour;
saluer();
// Après un rechargement, la pile est vide : on remonte à l'entrée de l'accueil.
if (history.state?.n) history.go(-history.state.n);
try {
  const complements = fichierLangue(LANGUE);
  const [baseFr, liens, appris, propres, sources] = await Promise.all([
    charger('../donnees/base.json').then(r => r.json()),
    charger('../donnees/notes/liens.csv').then(r => r.text()),
    chargerAppris(LANGUE),
    complements && charger(`../${complements}`).then(r => r.json()),
    charger(`../donnees/origines/${LANGUE}.json`).then(r => r.json()).catch(() => ({ prenoms: {} })), // le jeu marche sans
  ]);
  const base = adapterBase(baseFr, propres);
  moteur = creerMoteur(base, liens.trim().split('\n').slice(1).map(l => l.split(',', 2)), T, appris);
  attributs = base.attributs;
  origines = sources.prenoms;
  versionBase = base.version;
  s = relire();
  ecranDuo = creerEcranDuo({
    s: () => s, ecran: () => ecran, duo: creerDuo(moteur, attributs, T.mots), raisons: i => moteur.raisons(s, i),
    T, nom, etiquette, ruban, scene, bulle, faits, sens, avecNom, echapper, avis, couture, faire, rafraichir, annoncer, montrerImage, aimer, accepter,
  });
  accueil();
  $('commencer').disabled = false;
  $('commencer').textContent = T.commencer;
  lireLien();
  if (!invite) ecranDuo.actualiser();
} catch (e) {
  console.error(e);
  $('commencer').textContent = T.chargementImpossible;
  $('erreur').hidden = false;
}
