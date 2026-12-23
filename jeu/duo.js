// Mode à deux : tout ce qui se calcule à partir des goûts des deux parents. Ni page, ni réseau ici.
// Chaque téléphone fait ses calculs de son côté. Les deux jeux peuvent être dans des langues différentes :
// on n'échange que des noms de la base et des codes, jamais de rangs ni de texte affiché.

export const VETOS = 3;
// Il faut quelques coups de cœur de chaque côté pour que la comparaison ait un sens.
export const COUPS_MIN = 5;
// Finale : on garde les prénoms choisis par les deux, complétés jusqu'à 3 par les plus proches, 5 au plus.
const RETENUS_MIN = 3, RETENUS_MAX = 5;

// Analyse. Un écart sur la religion ou les origines n'est pas présenté comme un désaccord : c'est à eux d'en parler.
const ORIGINES = ['F', 'A', 'N', 'M', 'C', 'S', 'R', 'H'], DELICATS = ['rel', ...ORIGINES];
const NET = .6; // un goût est net s'il dépasse 60 % de l'intensité moyenne des goûts de ce parent
const LIGNES = 4;

/** Choix propres au mode à deux, gardés dans la partie : des noms, sauf l'état des duels (voir sauvegarde.js). */
export const nouveauDuo = () => ({ vetos: [], finale: null });

export function creerDuo(moteur, attributs, mots) {
  const parNom = moteur.rangs;
  const rangs = noms => noms.map(n => parNom.get(n)).filter(i => i !== undefined);
  /** Le nom qui désigne ce prénom sur les deux téléphones. L'orthographe affichée (p.nom) dépend de la langue. */
  const identite = i => moteur.prenoms[i].n;
  const langues = o => [...(o.anglais ? ['en'] : []), ...(o.allemand ? ['de'] : [])];

  /** Ce que ce parent partage quand il a fini. Format relu par service/duo.js. */
  function partager(s) {
    const f = s.duo.finale, non = new Set(s.refuses);
    for (const [i, r] of Object.entries(s.reactions)) if (r !== 'o') non.add(+i);
    return {
      gouts: Object.fromEntries(attributs.map((k, j) => [k, Math.round(s.w[j] * 1000) / 1000])),
      plafond: Number.isFinite(s.plafond) ? Math.round(s.plafond) : null, rare: !!s.rare, langues: langues(s.o),
      aimes: s.favoris.map(identite), non: [...non].filter(i => !s.favoris.includes(i)).map(identite),
      vetos: s.duo.vetos, finale: f && { n: f.n, enJeu: f.enJeu, ordre: f.ordre, gardes: f.gardes },
    };
  }

  /** L'autre parent, vu par le moteur comme une partie. c : ce qu'il a partagé. */
  function autrePartie(s, c) {
    return {
      o: { ...s.o, anglais: c.langues.includes('en'), allemand: c.langues.includes('de'), connus: [] },
      w: attributs.map(k => c.gouts[k] ?? 0), plafond: c.plafond, rare: c.rare,
      favoris: rangs(c.aimes), refuses: rangs(c.non), reactions: {}, montres: [],
    };
  }

  const vetos = (s, c) => new Set(rangs([...s.duo.vetos, ...c.vetos]));
  const place = (s, liste) => {
    const r = new Map(moteur.classement(s).map(([i], z) => [i, z]));
    return [...liste].sort((a, b) => (r.get(a) ?? Infinity) - (r.get(b) ?? Infinity) || a - b);
  };

  /** Prénoms aimés des deux. */
  function accords(s, c) {
    const v = vetos(s, c), siens = new Set(rangs(c.aimes));
    return s.favoris.filter(i => siens.has(i) && !v.has(i));
  }
  /** Coups de cœur de l'autre auxquels ce parent n'a pas encore réagi, les plus prometteurs d'abord. */
  function aRegarder(s, c) {
    const v = vetos(s, c);
    return place({ ...s, refuses: [] }, rangs(c.aimes).filter(i => !s.reactions[i] && !s.favoris.includes(i) && !v.has(i)));
  }
  /** Coups de cœur de l'autre que ce parent n'a pas retenus : il peut encore changer d'avis. */
  function sesAutres(s, c) {
    const v = vetos(s, c);
    return rangs(c.aimes).filter(i => s.reactions[i] && !s.favoris.includes(i) && !v.has(i));
  }

  /**
   * Prénoms que ni l'un ni l'autre n'a jugés, faits pour les deux. Chaque prénom vaut sa moins bonne place dans les deux
   * classements : un prénom adoré par l'un et à peine supporté par l'autre passe donc après un prénom qui plaît bien aux deux.
   */
  function pourDeux(s, c, n = 6) {
    const autre = autrePartie(s, c), v = vetos(s, c);
    const juges = new Set([...Object.keys(s.reactions).map(Number), ...s.favoris, ...s.refuses, ...autre.favoris, ...autre.refuses, ...v]);
    const place1 = new Map(moteur.classement(s).filter(a => !juges.has(a[0])).map(([i], z) => [i, z]));
    const communs = moteur.classement(autre).filter(a => place1.has(a[0])).map(([i], z) => [i, Math.max(z, place1.get(i)), z + place1.get(i)]);
    communs.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
    const sortie = [];
    for (const [i] of communs) {
      if (sortie.length >= n) break;
      if (!sortie.some(j => moteur.parents(i, j))) sortie.push(i);
    }
    return sortie;
  }

  /** Pourquoi ce prénom plairait à l'autre. */
  const raisonsAutre = (s, c, i) => moteur.raisons(autrePartie(s, c), i);

  /** { accords: [mot], ecarts: [[mot pour moi, mot pour l'autre, critère, sens pour moi]] }. Un mot absent vaut null. */
  function analyser(s, c) {
    const intensite = w => Math.sqrt(w.reduce((t, q) => t + q * q, 0) / w.length) || 1;
    const lui = attributs.map(k => c.gouts[k] ?? 0), a = intensite(s.w), b = intensite(lui);
    const criteres = attributs.map((k, j) => ({ k, moi: s.w[j] / a, lui: lui[j] / b }));
    const mot = (k, v) => mots[k]?.[v > 0 ? 1 : 0] ?? null;
    return {
      accords: criteres.filter(q => q.moi * q.lui > 0 && Math.min(Math.abs(q.moi), Math.abs(q.lui)) > NET && mot(q.k, q.moi))
        .sort((p, q) => Math.min(Math.abs(q.moi), Math.abs(q.lui)) - Math.min(Math.abs(p.moi), Math.abs(p.lui)))
        .slice(0, LIGNES).map(q => mot(q.k, q.moi)),
      ecarts: criteres.filter(q => !DELICATS.includes(q.k) && q.moi * q.lui < 0 && Math.min(Math.abs(q.moi), Math.abs(q.lui)) > NET / 2
        && Math.max(Math.abs(q.moi), Math.abs(q.lui)) > NET && (mot(q.k, 1) || mot(q.k, -1)))
        .sort((p, q) => Math.abs(q.moi - q.lui) - Math.abs(p.moi - p.lui))
        .slice(0, LIGNES).map(q => [mot(q.k, q.moi), mot(q.k, q.lui)]),
    };
  }

  /** Avis donné dans le mode à deux. Il compte aussi dans les goûts appris, sauf si le jeu en solo doit encore en tenir compte. */
  function reagir(s, i, r) {
    moteur.reagir(s, i, r);
    const { liste } = s;
    if (liste?.some(a => a.i === i)) return;
    s.liste = [{ i }];
    moteur.tenirCompte(s);
    s.liste = liste;
  }

  const vetosRestants = s => VETOS - s.duo.vetos.length;
  /** Pose ou retire un véto. */
  function basculerVeto(s, i) {
    const n = identite(i), l = s.duo.vetos;
    if (l.includes(n)) s.duo.vetos = l.filter(q => q !== n);
    else if (vetosRestants(s) > 0) s.duo.vetos = [...l, n];
  }

  // ---------- Finale : chacun fait ses duels de son côté, sur les mêmes prénoms, sans attendre l'autre entre deux duels.

  const partie = s => ({ favoris: rangs(s.duo.finale.enJeu), finale: s.duo.finale.etat, w: s.w });

  /** L'autre a commencé une manche que ce parent n'a pas encore jouée. */
  const mancheEnAttente = (s, c) => !!c.finale && c.finale.n > (s.duo.finale?.n ?? 0);

  /** Commence les duels : la manche de l'autre s'il en a commencé une, sinon une nouvelle, avec tous les accords. */
  function demarrerFinale(s, c) {
    const v = vetos(s, c), rejoindre = mancheEnAttente(s, c);
    const enJeu = rejoindre ? rangs(c.finale.enJeu).filter(i => !v.has(i)) : accords(s, c);
    if (!enJeu.length) return false;
    s.duo.finale = { n: rejoindre ? c.finale.n : (s.duo.finale?.n ?? 0) + 1, enJeu: enJeu.map(identite), etat: null, ordre: [], gardes: 0 };
    const p = partie(s);
    if (moteur.demarrerFinale(p)) s.duo.finale.etat = p.finale;
    else Object.assign(s.duo.finale, { ordre: place(s, enJeu).map(identite), gardes: enJeu.length }); // assez peu de prénoms : on les garde tous
    return true;
  }
  const finaleEnCours = s => !!s.duo?.finale && !s.duo.finale.ordre.length;
  const duel = s => (finaleEnCours(s) ? moteur.duelFinale(partie(s)) : null);
  const avancement = s => moteur.avancementFinale(partie(s));
  function choisir(s, choix) {
    const p = partie(s), f = s.duo.finale;
    moteur.choisirFinale(p, choix);
    if (moteur.duelFinale(p)) return;
    // Classement complet : les gardés, puis les sortis, du dernier au premier.
    const gardes = moteur.finalistes(p), reste = f.etat.restants.filter(i => !gardes.includes(i));
    const sortis = f.etat.joues.flat().filter(i => !f.etat.restants.includes(i)).reverse();
    Object.assign(f, { ordre: [...new Set([...gardes, ...reste, ...sortis])].map(identite), gardes: gardes.length, etat: null });
  }

  /** Résultat commun { deux: gardés par les deux, proches: pour aller jusqu'à 3 }, ou null si l'un n'a pas fini ses duels. */
  function resultat(s, c) {
    const f = s.duo.finale, g = c.finale;
    if (!f?.ordre.length || !g?.ordre.length || f.n !== g.n) return null;
    const v = vetos(s, c);
    const l = f.ordre.map((n, z) => ({ n, a: z, b: g.ordre.indexOf(n) })).filter(q => q.b >= 0 && parNom.has(q.n) && !v.has(parNom.get(q.n)))
      .sort((p, q) => Math.max(p.a, p.b) - Math.max(q.a, q.b) || p.a + p.b - q.a - q.b || (p.n < q.n ? -1 : 1)); // même ordre sur les deux téléphones
    const deux = l.filter(q => q.a < f.gardes && q.b < g.gardes), autres = l.filter(q => !deux.includes(q));
    return { deux: rangs(deux.slice(0, RETENUS_MAX).map(q => q.n)), proches: rangs(autres.slice(0, Math.max(0, RETENUS_MIN - deux.length)).map(q => q.n)) };
  }

  return { partager, accords, aRegarder, sesAutres, pourDeux, raisonsAutre, analyser, reagir, vetosRestants, basculerVeto, mancheEnAttente, demarrerFinale, finaleEnCours, duel, avancement, choisir, resultat, rangs, identite };
}

// ---------- Lien d'invitation. Les réglages communs sont après le « # » : le navigateur ne les envoie à aucun serveur.

export function lienInvitation(adresse, code, { genre, famille = '', fratrie = '', eviter = '', anglais, allemand }) {
  const p = new URLSearchParams({ duo: code, g: genre });
  for (const [k, v] of Object.entries({ nom: famille, avec: fratrie, sans: eviter })) if (v) p.set(k, v);
  if (anglais) p.set('en', 1);
  if (allemand) p.set('de', 1);
  const u = new URL(adresse);
  u.search = ''; // l'autre parent joue dans sa langue
  u.hash = p;
  return u.href;
}

/** Relit l'invitation contenue dans l'adresse, ou null. */
export function lireInvitation(ancre) {
  const p = new URLSearchParams(ancre.replace(/^#/, '')), code = p.get('duo') ?? '', lire = k => (p.get(k) ?? '').slice(0, 200);
  if (!/^[A-Za-z0-9_-]{16}$/.test(code)) return null;
  return { code, reglages: { genre: ['f', 'm'].includes(p.get('g')) ? p.get('g') : 'a', famille: lire('nom'), fratrie: lire('avec'), eviter: lire('sans'), anglais: p.has('en'), allemand: p.has('de') } };
}
