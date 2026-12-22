import { creerMoteur, adapter, SEQUENCE, QUESTIONS, LIBELLES } from './moteur.js';

const $ = id => document.getElementById(id);
const CLE = 'jeu-prenoms-5';
let moteur, signature, s = null, historique = [];

const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nom = i => moteur.prenoms[i].n;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ signature, s })); } catch { /* navigation privée */ } };
const oublier = () => { try { localStorage.removeItem(CLE); } catch { /* navigation privée */ } };
function relire() {
  try {
    const p = JSON.parse(localStorage.getItem(CLE));
    return p?.signature === signature ? p.s : null;
  } catch { return null; }
}
function montrer(id) {
  for (const q of ['accueil', 'partie', 'resultats', 'finale']) $(q).hidden = q !== id;
  scrollTo(0, 0);
}

function etape() {
  if (s.finale) return finale();
  if (s.qn >= SEQUENCE.length) {
    s.liste ??= moteur.composerListe(s);
    garder();
    return resultats();
  }
  s.question ??= moteur.prochaineQuestion(s);
  garder();
  montrer('partie');
  const q = s.question;
  $('avance').style.width = `${s.qn / SEQUENCE.length * 100}%`;
  $('numero').textContent = `${s.qn + 1} sur ${SEQUENCE.length}`;
  const bouton = (contenu, i) => `<button data-i="${i}">${contenu}</button>`;
  const ruban = i => `<span class="ruban">${nom(i)}</span>`;
  if (q.t === 'D') {
    $('question').innerHTML = `<h2 tabindex="-1">Plutôt lequel ?</h2><div class="duel">${bouton(ruban(q.a), 0)}${bouton(ruban(q.b), 1)}</div><div class="choix">${bouton('Les deux', 2)}${bouton('Aucun des deux', 3)}</div>`;
  } else if (q.t === 'T') {
    $('question').innerHTML = `<h2 tabindex="-1">Et parmi ces trois ?</h2><div class="duel trio">${q.l.map((i, z) => bouton(ruban(i), z)).join('')}</div><div class="choix">${bouton('Aucun des trois', 3)}</div>`;
  } else if (q.t === 'P') {
    $('question').innerHTML = `<h2 tabindex="-1">Qu’est-ce qui coince ?</h2><span class="ruban seul">${nom(q.a)}</span><div class="choix">${[...moteur.nuances(q.a).map(a => a[1]), 'Je ne sais pas'].map(bouton).join('')}</div>`;
  } else if (q.t === 'R') {
    $('question').innerHTML = `<h2 tabindex="-1">Et celui-ci ?</h2><span class="ruban seul">${nom(q.a)}</span><div class="choix">${['Oui', 'Presque', 'Non'].map(bouton).join('')}</div>`;
  } else {
    const [, titre, choix] = QUESTIONS.find(z => z[0] === q.k);
const plusieurs = q.k === 'ori', dernier = choix.length - 1;
    $('question').innerHTML = `<h2 tabindex="-1">${titre}</h2>${plusieurs ? '<p>Plusieurs réponses possibles.</p>' : ''}<div class="choix">${choix.map((a, i) => (plusieurs && i < dernier
      ? `<button data-multi="${i}" aria-pressed="false">${a[0]}</button>` : bouton(adapter(a[0], s.o.genre), i))).join('')}</div>${plusieurs ? '<button class="principal" id="valider" disabled>Valider</button>' : ''}`;
  }
  $('question').querySelector('h2').focus({ preventScroll: true });
  nuage();
}

// Au-delà de 300 prénoms, chaque lettre du nuage en représente plusieurs : elle montre le mieux placé.
const LETTRES = 300;
function nuage() {
  const r = moteur.classement(s), total = moteur.possibles(s).length, max = r[0]?.[1] ?? 0;
  const parLettre = Math.ceil(moteur.prenoms.length / LETTRES), lettres = new Map();
  let places = 0;
  for (const [i, score] of r) {
    const q = Math.exp((score - max) / .45), z = Math.floor(i / parLettre);
    if (q > .15) places++;
    if (!lettres.has(z)) lettres.set(z, [i, q]);
  }
  const c = $('nuage'), taille = Math.ceil(moteur.prenoms.length / parLettre);
  if (c.childElementCount !== taille) c.innerHTML = '<span></span>'.repeat(taille);
  for (let z = 0; z < taille; z++) {
    const [i, q] = lettres.get(z) ?? [-1, 0], e = c.children[z];
    e.hidden = i < 0;
    if (i < 0) continue;
    if (e.textContent !== nom(i)[0]) e.textContent = nom(i)[0];
    e.style.opacity = .16 + .84 * Math.min(1, q * 1.3);
    e.style.transform = `scale(${(.65 + .7 * q).toFixed(2)})`;
  }
  const pl = places > 1 ? 's' : '';
  $('restants').textContent = s.qn ? `${places} prénom${pl} bien placé${pl} sur ${total}` : `${total} prénoms au départ`;
}

// Duels entre coups de cœur, puis les prénoms retenus.
function finale() {
  garder();
  montrer('finale');
  const duel = moteur.duelFinale(s), ruban = i => `<span class="ruban">${nom(i)}</span>`;
  if (duel) {
    const { faits, total } = moteur.avancementFinale(s);
    $('finale').innerHTML = `<h2 tabindex="-1">Lequel gardez-vous ?</h2><p>Duel ${faits + 1} sur ${total} environ</p>
<div class="duel"><button data-f="0">${ruban(duel[0])}</button><button data-f="1">${ruban(duel[1])}</button></div>
<div class="choix"><button data-f="2">Garder les deux</button><button class="discret" data-quitter>Retour à ma liste</button></div>`;
  } else {
    $('finale').innerHTML = `<h2 tabindex="-1">Vos finalistes</h2><div class="choix">${moteur.finalistes(s).map(ruban).join('')}</div>
<div class="choix"><button class="principal" data-quitter>Retour à ma liste</button><button data-refaire>Refaire les duels</button></div>`;
  }
  $('finale').querySelector('h2').focus({ preventScroll: true });
}

function resultats() {
  montrer('resultats');
  const l = s.liste.length;
  $('titre-resultats').textContent = !l ? 'Vous avez tout vu' : s.tour > 1 ? 'La suite de vos prénoms' : l > 1 ? `Vos ${l} prénoms` : 'Votre prénom';
  $('aide').textContent = l ? 'Réagissez à chacun, puis affinez : la liste suivante en tiendra compte.' : 'Tous les prénoms correspondant à vos critères ont été montrés.';
  $('affiner').hidden = !l;
  $('message').hidden = $('bilan').hidden = true;
  $('liste').innerHTML = s.liste.map(a => `<article class="carte" data-n="${a.i}"></article>`).join('');
  s.liste.forEach(a => carte(a.i));
  coups();
  $('titre-resultats').focus({ preventScroll: true });
}

function carte(i) {
  const a = s.liste.find(q => q.i === i), p = moteur.prenoms[i], r = s.reactions[i];
  const texte = moteur.raisons(s, i).join(', '), nuance = r && r !== 'o' && r !== 'n';
  const bouton = (k, mot, actif) => `<button data-r="${k}" aria-pressed="${!!actif}">${mot}</button>`;
  const parAn = p.moyenne_2023_2025;
  const faits = [parAn ? `En moyenne ${parAn.toLocaleString('fr-FR')} naissance${parAn > 1 ? 's' : ''} par an en France` : 'Presque jamais donné en France aujourd’hui',
    ...(p.ailleurs ? [`plus donné ${p.ailleurs}`] : []), ...(p.graphies.length ? [`s’écrit aussi ${p.graphies.slice(0, 3).join(', ')}`] : [])].join(', ');
  document.querySelector(`[data-n="${i}"]`).innerHTML = `<span class="ruban">${p.n}</span>${a.surprise ? '<span class="surprise">La surprise</span>' : ''}
<p>${s.o.famille ? `<strong>${echapper(`${p.n} ${s.o.famille}`)}</strong><br>` : ''}${texte ? texte[0].toUpperCase() + texte.slice(1) + '.' : 'Un pas de côté par rapport à vos réponses.'}<br><small>${faits}.</small></p>
<div class="rang">${bouton('o', 'J’aime', r === 'o')}${bouton('p', 'Presque', nuance)}${bouton('n', 'Non', r === 'n')}</div>
${nuance ? `<div><p>Qu’est-ce qui coince ?</p><div class="rang nuance">${moteur.nuances(i).map(([k, mot]) => bouton(k, mot, r === k)).join('')}</div></div>` : ''}`;
}

function coups() {
  const conseil = moteur.finaleConseillee(s);
  $('proposition').hidden = !conseil;
  $('proposition-texte').textContent = conseil === 'panne' ? 'Deux listes sans coup de cœur : et si vous départagiez vos favoris ?' : `Déjà ${s.favoris.length} coups de cœur : et si vous les départagiez ?`;
  $('departager').hidden = !!conseil || !moteur.finalePossible(s);
  $('coups').hidden = !s.favoris.length;
  $('favoris').innerHTML = s.favoris.map(i => `<span class="ruban">${nom(i)}</span>`).join('');
}

const texteBilan = () => `Le jeu des prénoms, bilan
Recherche : ${{ f: 'fille', m: 'garçon', a: 'peu importe' }[s.o.genre]}${s.o.anglais ? ', anglais' : ''}${s.o.allemand ? ', allemand' : ''}
Déjà en tête : ${s.o.enTete || 'aucun'}
Coups de cœur : ${s.favoris.map(nom).join(', ') || 'aucun'}
Listes vues : ${s.tour}${s.finalistes ? `\nFinalistes : ${s.finalistes.map(nom).join(', ')}` : ''}

Réactions
${Object.entries(s.reactions).map(([i, r]) => `${nom(i)} : ${LIBELLES[r]}`).join('\n') || 'aucune'}

Réponses
${s.journal.join('\n')}`;

const choisis = () => [...document.querySelectorAll('[data-multi][aria-pressed=true]')].map(b => +b.dataset.multi);
$('question').onclick = e => {
  const m = e.target.closest('[data-multi]');
  if (m) {
    m.setAttribute('aria-pressed', m.getAttribute('aria-pressed') !== 'true');
    $('valider').disabled = !choisis().length;
    return;
  }
  const b = e.target.closest('[data-i], #valider');
  if (!b) return;
  historique.push(JSON.stringify(s));
  moteur.repondre(s, b.id ? choisis() : +b.dataset.i);
  etape();
};
$('retour').onclick = () => {
  if (historique.length) { s = JSON.parse(historique.pop()); etape(); }
  else { montrer('accueil'); $('reprendre').hidden = false; }
};
$('liste').onclick = e => {
  const b = e.target.closest('[data-r]');
  if (!b) return;
  const i = +b.closest('[data-n]').dataset.n, r = b.dataset.r;
  moteur.reagir(s, i, r);
  carte(i);
  coups();
  garder();
  document.querySelector(`[data-n="${i}"] [data-r="${r}"]`)?.focus({ preventScroll: true });
};
$('affiner').onclick = () => {
  if (!s.liste.some(a => s.reactions[a.i])) {
    $('message').hidden = false;
    $('message').textContent = 'Réagissez d’abord à au moins un prénom.';
    return;
  }
  moteur.affiner(s);
  garder();
  resultats();
};
$('proposition-oui').onclick = $('departager').onclick = () => { if (moteur.demarrerFinale(s)) finale(); };
$('proposition-non').onclick = () => { moteur.reporterFinale(s); garder(); coups(); };
$('finale').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.f) {
    moteur.choisirFinale(s, +b.dataset.f);
    if (!moteur.duelFinale(s)) s.finalistes = moteur.finalistes(s);
    finale();
  } else if ('refaire' in b.dataset) { moteur.demarrerFinale(s); finale(); }
  else { s.finale = null; garder(); resultats(); }
};
$('copier').onclick = async () => {
  const m = $('message'), t = texteBilan();
  m.hidden = false;
  try {
    await navigator.clipboard.writeText(t);
    m.textContent = 'Bilan copié, sans votre nom de famille.';
  } catch {
    $('bilan').hidden = false;
    $('bilan').value = t;
    $('bilan').select();
    m.textContent = 'Sélectionnez le texte ci-dessous pour le copier.';
  }
};
$('rejouer').onclick = () => { historique = []; s = null; oublier(); $('reprendre').hidden = true; montrer('accueil'); };
$('reprendre').onclick = () => etape();
$('formulaire').onsubmit = e => {
  e.preventDefault();
  if (!moteur) return;
  historique = [];
  s = moteur.nouvellePartie({
    genre: document.querySelector('[name=genre]:checked').value,
    anglais: $('anglais').checked, allemand: $('allemand').checked,
    famille: $('famille').value.trim(), enTete: $('en-tete').value.trim(),
    fratrie: $('fratrie').value.trim(), eviter: $('eviter').value.trim(),
  });
  etape();
};

async function charger(chemin) {
  const r = await fetch(new URL(chemin, import.meta.url), { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${chemin} : ${r.status}`);
  return r;
}
try {
  const [base, liens] = await Promise.all([
    charger('../donnees/base.json').then(r => r.json()),
    charger('../donnees/notes/liens.csv').then(r => r.text()),
  ]);
  moteur = creerMoteur(base, liens.trim().split('\n').slice(1).map(l => l.split(',', 2)));
  // Une partie enregistrée désigne les prénoms par leur rang : elle ne vaut que pour la même liste.
  signature = base.attributs.join() + base.prenoms.map(p => p.n).join();
  s = relire();
  $('reprendre').hidden = !s;
  $('commencer').disabled = false;
  $('commencer').textContent = 'Commencer';
} catch (e) {
  console.error(e);
  $('commencer').textContent = 'Chargement impossible';
  $('erreur').hidden = false;
}
