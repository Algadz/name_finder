// Écrans du mode à deux : invitation, attente, résultats, prénoms à regarder ensemble, duels.
// Une fonction par écran rend { haut, panneau } ou { page } ; appli.js les affiche et gère le retour en arrière.
import { COUPS_MIN, VETOS, lienInvitation, nouveauDuo } from './duo.js';
import { salon, creerSalon, terminer, echanger, echangerBientot } from './salon.js';

const PAQUET_SIENS = 12, PAQUET_DEUX = 6;
const RELIRE = 15_000;

/** jeu : ce que appli.js prête ({ s(), ecran(), duo, T, nom, etiquette, faits, sens, avecNom, echapper, avis, couture, tissu, COL, faire, afficher, annoncer, montrerImage }). */
export function creerEcranDuo(jeu) {
  const { duo, nom, etiquette, echapper } = jeu, T = jeu.T.duo;
  let ouvert = null, lienVisible = false;

  const partager = () => duo.partager(jeu.s());
  /** Ce que l'autre a partagé, une fois que les deux ont fini. */
  const autre = () => (salon?.fini ? salon.contenu : null);

  /** Échange avec l'autre téléphone, puis met l'écran à jour s'il y a du nouveau. */
  async function actualiser() {
    if (!salon || !jeu.s()?.duo) return;
    const avant = !!autre(), change = await echanger(partager);
    if (!change || !jeu.s()) return;
    if (!avant && autre() && jeu.ecran() !== 'duo') jeu.annoncer(T.pretAnnonce);
    jeu.rafraichir();
  }
  setInterval(() => { if (jeu.ecran() === 'duo' && document.visibilityState === 'visible' && salon && salon.probleme !== 'plein' && salon.probleme !== 'perdu') actualiser(); }, RELIRE);
  document.addEventListener('visibilitychange', () => { actualiser(); });

  const lien = () => {
    const { genre, famille, fratrie, eviter, anglais, allemand } = jeu.s().o;
    return lienInvitation(location.href, salon.code, { genre, famille, fratrie, eviter, anglais, allemand });
  };
  async function partagerLien() {
    const url = lien();
    try {
      if (navigator.share) await navigator.share({ text: T.message, url });
      else { await navigator.clipboard.writeText(`${T.message} ${url}`); jeu.annoncer(T.lienCopie); }
    } catch (e) {
      if (e.name === 'AbortError') return; // partage annulé
      lienVisible = true;
      jeu.rafraichir();
    }
  }

  // ---------- Écrans

  const bouton = (action, texte, principal = false) => `<button data-duo="${action}" class="${principal ? 'principal' : ''}">${texte}</button>`;

  function invitation({ reglages: r, probleme: p }) {
    const s = jeu.s(), R = jeu.T.resume, ligne = (n, v) => (v ? `<li>${n}${R.separateur}<strong>${echapper(v)}</strong></li>` : '');
    const memeRecherche = s && s.o.genre === r.genre && s.favoris.length;
    return { page: `<h2 tabindex="-1">${T.invite}</h2><p>${T.inviteTexte}</p>
<ul class="reglages">${ligne(R.recherche, R[r.genre])}${ligne(T.famille, r.famille)}${ligne(T.fratrie, r.fratrie)}${ligne(T.eviter, r.eviter)}</ul>
<div class="choix">${bouton('accepter', jeu.T.commencer, true)}${memeRecherche ? bouton('accepter-partie', T.garderPartie(s.favoris.length)) : ''}</div>
${p ? `<div class="detail" role="alert"><p>${T.problemes[p]}</p></div>` : ''}
${s ? `<small>${T.remplace}</small>` : ''}<small>${T.vieInvite}</small>` };
  }

  function presentation() {
    return { page: `<h2 tabindex="-1">${T.jouer}</h2><ol class="etapes">${T.etapes.map(e => `<li>${e}</li>`).join('')}</ol>
${bouton('inviter', T.inviter, true)}<small>${T.vie}</small>` };
  }

  const probleme = () => (salon.probleme ? `<div class="detail" role="alert"><p>${T.problemes[salon.probleme]}</p>${salon.probleme === 'reseau' ? bouton('actualiser', T.reessayer) : salon.probleme === 'perdu' ? bouton('inviter', T.inviter) : ''}</div>` : '');
  const partageLien = () => (salon.place === 'a' && salon.autre !== 'pret' ? `${bouton('lien', T.renvoyer)}${lienVisible ? `<textarea class="champ" rows="3" readonly aria-label="${T.lien}">${echapper(lien())}</textarea>` : ''}` : '');

  function attente() {
    const n = jeu.s().favoris.length, manque = COUPS_MIN - n;
    const corps = salon.fini ? `<p>${T.attente}</p>`
      : manque > 0 ? `<p>${T.encore(manque)}</p>` : `<p>${T.finiTexte}</p>${bouton('fini', T.fini, true)}`;
    return { page: `<h2 tabindex="-1">${T.titre}</h2>${probleme()}<p class="etat"><i class="${salon.autre}"></i>${T.etats[salon.autre]}</p>${corps}
<div class="choix">${bouton('solo', jeu.T.continuer, !salon.fini && manque > 0)}${partageLien()}</div>` };
  }

  function groupe(titre, texte, liste, detail) {
    if (!liste.length) return '';
    const s = jeu.s(), i = liste.includes(ouvert) ? ouvert : null;
    return `<section><h3>${titre}</h3>${texte ? `<p>${texte}</p>` : ''}${i === null ? '' : `<div class="detail"><h3>${s.o.famille ? jeu.avecNom(i) : nom(i)}</h3>${jeu.sens(i, true)}<small>${jeu.faits(i)}</small><div class="rangee-boutons">${detail(i)}</div></div>`}
<div class="rangee">${liste.map(z => `<button class="etiquette" data-duo="voir" data-n="${z}" aria-pressed="${z === i}">${nom(z)}</button>`).join('')}</div></section>`;
  }
  const boutonVeto = i => {
    const reste = duo.vetosRestants(jeu.s());
    return `<button data-duo="veto" data-n="${i}" ${reste ? '' : 'disabled'}>${T.veto(reste)}</button>`;
  };

  function blocFinale(c, accords) {
    const s = jeu.s(), f = s.duo.finale;
    if (duo.finaleEnCours(s)) return bouton('finale', T.reprendreDuels, true);
    if (duo.mancheEnAttente(s, c)) return `<p>${T.aVous}</p>${bouton('duels', T.duels, true)}`;
    if (f && (!c.finale || c.finale.n < f.n)) return `<p>${T.duelsFaits}</p>`;
    if (accords.length > 5) return bouton('duels', f ? jeu.T.refaire : T.duels);
    return accords.length > 2 ? `<p>${T.dejaCourt}</p>${bouton('image', jeu.T.image.partager)}` : '';
  }

  function analyse(c) {
    const a = duo.analyser(jeu.s(), c);
    if (!a.accords.length && !a.ecarts.length) return '';
    const mot = (m, autreMot) => m ?? T.moins(autreMot);
    return `<section><h3>${T.analyse}</h3>${a.accords.length ? `<p>${T.ensemble}</p><ul class="mots">${a.accords.map(m => `<li>${m}</li>`).join('')}</ul>` : ''}
${a.ecarts.length ? `<table><caption>${T.ecarts}</caption><thead><tr><th scope="col">${T.vous}</th><th scope="col">${T.autre}</th></tr></thead><tbody>${a.ecarts.map(([m, l]) => `<tr><td>${mot(m, l)}</td><td>${mot(l, m)}</td></tr>`).join('')}</tbody></table>` : ''}</section>`;
  }

  function resultats(c) {
    const s = jeu.s(), accords = duo.accords(s, c), siens = duo.aRegarder(s, c).length, r = duo.resultat(s, c);
    const mesVetos = duo.rangs(s.duo.vetos), sesVetos = duo.rangs(c.vetos).filter(i => !mesVetos.includes(i));
    const finalistes = r ? [...r.deux, ...r.proches] : [];
    const palmares = finalistes.length ? `<div class="haut tissu palmares" ${jeu.tissu(4)}>${jeu.COL}${r.deux.length ? `<h3>${T.gardes}</h3>${r.deux.map(i => etiquette(i)).join('')}` : ''}${r.proches.length ? `<h3>${T.proches}</h3>${r.proches.map(i => etiquette(i)).join('')}` : ''}</div>
${bouton('image', jeu.T.image.partager, true)}` : '';
    return { page: `<h2 tabindex="-1">${T.titre}</h2>${probleme()}${palmares}
${groupe(T.accords(accords.length), '', accords, boutonVeto)}${accords.length ? '' : `<p>${T.aucunAccord}</p>`}
<div class="choix">${siens ? bouton('siens', T.siens(siens), true) : ''}${bouton('deux', T.deux, !siens)}</div>
${blocFinale(c, accords)}${analyse(c)}
${groupe(T.sesAutres, T.sesAutresTexte, duo.sesAutres(s, c), i => `<button data-duo="aimer" data-n="${i}">${jeu.T.remettre}</button>${boutonVeto(i)}`)}
${groupe(T.mesVetos(mesVetos.length, VETOS), '', mesVetos, i => `<button data-duo="veto" data-n="${i}">${T.leverVeto}</button>`)}
${sesVetos.length ? `<section><h3>${T.sesVetos}</h3><div class="rangee">${sesVetos.map(i => etiquette(i)).join('')}</div></section>` : ''}
<div class="choix">${bouton('solo', jeu.T.continuer)}</div>` };
  }

  const phrase = l => { const t = l.join(', '); return t && t[0].toUpperCase() + t.slice(1); };
  const enTete = () => { const p = jeu.s().duo.paquet; return duo.rangs(p.noms.slice(p.vus, p.vus + 1))[0]; };

  function prenom(c) {
    const s = jeu.s(), p = s.duo.paquet, i = enTete(), siens = p.type === 'siens';
    jeu.couture(p.vus, p.noms.length, T.avancePaquet(p.vus + 1, p.noms.length));
    const pour = (qui, l) => (l.length ? `<p><b>${qui}</b>${jeu.T.resume.separateur}${l.join(', ')}</p>` : '');
    const texte = siens ? `<p>${phrase(jeu.raisons(i)) || jeu.T.decale}</p>` : pour(T.vous, jeu.raisons(i)) + pour(T.autre, duo.raisonsAutre(s, c, i));
    return { haut: `<div class="haut tissu" ${jeu.tissu(p.vus)}>${jeu.COL}<h2 tabindex="-1" class="entre">${etiquette(i, 'grand')}</h2><span class="surprise">${siens ? T.aimeParAutre : T.pourVousDeux}</span></div>`,
      panneau: `<div class="fiche">${jeu.avecNom(i)}${texte}${jeu.sens(i)}<small>${jeu.faits(i)}</small></div>${jeu.avis(['o', 'p', 'n'], 'avis')}${siens && duo.vetosRestants(s) ? `<button class="lien plus" data-duo="veto-paquet">${T.veto(duo.vetosRestants(s))}</button>` : ''}` };
  }

  function duels() {
    const s = jeu.s(), { faits, total } = duo.avancement(s), texte = jeu.T.avanceFinale(faits + 1, total);
    jeu.couture(faits, total, texte);
    return { haut: `<div class="haut"><h2 tabindex="-1">${jeu.T.finale}</h2><div class="noms">${duo.duel(s).map((i, z) => `<button class="etiquette" data-duo="choisir" data-n="${z}">${nom(i)}</button>`).join('')}</div><small>${texte}</small></div>`,
      panneau: `<div class="choix deux"><button data-duo="choisir" data-n="2">${jeu.T.garderDeux}</button>${bouton('retour', T.plusTard)}</div>` };
  }

  /** Rend l'écran demandé : 'invitation', 'duo', 'duo-prenom' ou 'duo-duels'. */
  function rendre(ecran, invite) {
    if (ecran === 'invitation') return invitation(invite);
    const c = autre();
    if (ecran === 'duo-prenom' && c && jeu.s().duo.paquet && enTete() !== undefined) return prenom(c);
    if (ecran === 'duo-duels' && duo.duel(jeu.s())) return duels();
    jeu.couture(0, 0, T.titre);
    return !salon || !jeu.s().duo ? presentation() : c ? resultats(c) : attente();
  }

  // ---------- Actions. Le dernier argument de faire() est l'écran suivant.

  function agir(b) {
    const s = jeu.s(), n = +b.dataset.n, c = autre(), plusTard = () => echangerBientot(actualiser);
    const suivant = () => (enTete() === undefined ? 'duo' : 'duo-prenom');
    const actions = {
      accepter: () => jeu.accepter(false),
      'accepter-partie': () => jeu.accepter(true),
      inviter() {
        creerSalon();
        s.duo = nouveauDuo();
        partagerLien();
        jeu.faire(() => {}, 'duo');
        actualiser();
      },
      lien: partagerLien,
      actualiser,
      fini() { terminer(); jeu.rafraichir(); actualiser(); },
      solo: () => jeu.faire(() => {}),
      retour: () => jeu.faire(() => {}, 'duo'),
      voir() { ouvert = ouvert === n ? null : n; jeu.rafraichir(); },
      image() { const r = duo.resultat(s, c); jeu.montrerImage(r ? [...r.deux, ...r.proches] : duo.accords(s, c)); },
      veto() { jeu.faire(() => duo.basculerVeto(s, n), 'duo'); plusTard(); },
      aimer() { jeu.faire(() => { jeu.aimer(n); }, 'duo'); plusTard(); },
      siens() { jeu.faire(() => { s.duo.paquet = { type: 'siens', noms: duo.aRegarder(s, c).slice(0, PAQUET_SIENS).map(duo.identite), vus: 0 }; }, 'duo-prenom'); },
      deux() {
        const l = duo.pourDeux(s, c, PAQUET_DEUX);
        if (!l.length) return jeu.annoncer(jeu.T.toutVu);
        jeu.faire(() => { s.duo.paquet = { type: 'deux', noms: l.map(duo.identite), vus: 0 }; }, 'duo-prenom');
      },
      'veto-paquet'() { jeu.faire(() => { const i = enTete(); duo.reagir(s, i, 'n'); duo.basculerVeto(s, i); s.duo.paquet.vus++; return suivant(); }); plusTard(); },
      duels() { jeu.faire(() => { duo.demarrerFinale(s, c); return duo.duel(s) ? 'duo-duels' : 'duo'; }); plusTard(); },
      finale: () => jeu.faire(() => {}, 'duo-duels'),
      choisir() { jeu.faire(() => { duo.choisir(s, n); return duo.duel(s) ? 'duo-duels' : 'duo'; }); plusTard(); },
    };
    if (b.dataset.avis) {
      jeu.faire(() => { duo.reagir(s, enTete(), b.dataset.avis); s.duo.paquet.vus++; return suivant(); });
      plusTard();
    } else actions[b.dataset.duo]();
  }

  return { rendre, agir, actualiser, nouveau: () => !!autre() };
}
