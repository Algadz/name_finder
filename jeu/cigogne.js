// La cigogne en papier découpé : elle se tient à côté du prénom, réagit aux réponses et réfléchit avant de proposer.
// Dessin en SVG, sans bibliothèque ni filtre (trop lents sur téléphone). appli.js décide quand elle réagit, et de ce qu'elle dit.

const NUIT = '#16204a', PAPIER = '#fffaf0', CORAIL = '#f2775f';
const COEUR = 'M0 9C-7 3-10 0-10-4a5 5 0 0 1 10-2 5 5 0 0 1 10 2C10 0 7 3 0 9Z';
const hasard = l => l[Math.floor(Math.random() * l.length)];

/** Une pièce de papier : son ombre franche, puis elle, avec un bord clair. */
const piece = (d, couleur, ombre = .2) => `<path d="${d}" transform="translate(1 5)" fill="#0b1640" opacity="${ombre * .55}"/><path d="${d}" transform="translate(.5 2.4)" fill="#0b1640" opacity="${ombre * .6}"/><path d="${d}" fill="${couleur}" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/>`;
const plume = (l, w) => `M0 ${-w * .5}C${l * .4} ${-w * 1.2} ${l * .85} ${-w} ${l} 0C${l * .85} ${w} ${l * .4} ${w} 0 ${w * .5}Z`;

// ---------- Décor : des couches de papier trouées, qui s'ouvrent à mesure que la partie avance

function trou(rx, ry, graine) {
  const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647, n = 11;
  const points = Array.from({ length: n }, (_, i) => {
    const a = i / n * 2 * Math.PI, r = 1 + (alea() - .5) * .13;
    return [195 + rx * r * Math.cos(a), 225 + ry * r * Math.sin(a)];
  });
  const milieu = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return `M${milieu(points[n - 1], points[0])}${points.map((p, i) => `Q${p} ${milieu(p, points[(i + 1) % n])}`).join('')}Z`;
}
const BORD = 'M-1500-900H1900V1300H-1500Z', NUAGE = 'M0 30C-4 14 16 6 26 14C32-6 62-4 66 12C82 4 96 18 90 30Z';
const ETOILE = 'M0-9L2.5-3 9-3 3.6 1.4 5.4 8 0 4-5.4 8-3.6 1.4-9-3-2.5-3Z';
const DECOR = `<path d="${BORD}" fill="#f7b89a"/><circle cx="203" cy="219" r="118" fill="#0b1640" opacity=".13"/><circle cx="200" cy="212" r="118" fill="#ffe7a6"/>
${[[66, 196], [322, 136], [118, 122], [318, 368], [70, 352]].map(([x, y]) => `<g transform="translate(${x} ${y})">${piece(ETOILE, '#fff3cf', .12)}</g>`).join('')}
<g transform="translate(24 110)"><g class="nuage">${piece(NUAGE, '#ffd9c4', .12)}</g></g><g transform="translate(274 290) scale(.9)"><g class="nuage b">${piece(NUAGE, '#ffd9c4', .12)}</g></g>
${[[192, 206, '#8fa7e8', 21], [216, 238, '#5f7bd0', 33], [242, 272, '#3d56a8', 47], [270, 306, '#27397d', 59]].map(([rx, ry, couleur, graine]) => {
    const d = BORD + trou(rx, ry, graine);
    return `<g class="couche">${[11, 7, 3].map(y => `<path fill-rule="evenodd" transform="translate(0 ${y})" d="${d}" fill="#0b1640" opacity=".085"/>`).join('')}<path fill-rule="evenodd" d="${d}" fill="${couleur}"/></g>`;
  }).join('')}`;

// ---------- Oiseau : une silhouette d'un seul tenant, des plumes en couches. Tête vers y = -128, pieds vers 186

const AILE = [[6, 120, 14, [NUIT], 0], [5, 86, 19, [PAPIER, '#e6ecfc'], 1], [4, 62, 19, ['#eef2ff', PAPIER], 2], [2, 38, 17, [PAPIER], 3]]
  .map(([n, l, w, couleurs, rang]) => Array.from({ length: n }, (_, i) => {
    const k = i - (n - 1) / 2;
    return `<g class="plume" data-k="${k}" data-rang="${rang}">${piece(plume(l - Math.abs(k) * 7, w), couleurs[i % couleurs.length], .13)}</g>`;
  }).join('')).join('');
const trait = (nom, d, couleur, largeur) => `<path data-p="${nom}" ${d ? `d="${d}"` : ''} fill="none" stroke="${couleur}" stroke-width="${largeur}" stroke-linecap="round" stroke-linejoin="round"/>`;
const OEIL = c => `<g data-p="oeil${c}"><ellipse rx="6.6" ry="7.8" fill="${NUIT}"/><circle cx="2.2" cy="-2.8" r="2.3" fill="#fff"/></g>${trait(`rire${c}`, 'M-9 3Q0-8 9 3', NUIT, 4)}${trait(`ferme${c}`, 'M-9-1Q0 7 9-1', NUIT, 4)}${trait(`sourcil${c}`, 'M-7 2Q0-3 7 1', NUIT, 3)}`;
const CORPS = 'M-14-84C6-88 22-78 30-58C54-40 68-8 66 26C64 62 36 84 0 84C-36 84-64 62-66 26C-68-8-54-40-32-56C-26-66-24-80-14-84Z';
const OISEAU = `<g data-p="oiseau">
<g>${[-36, 36, -18, 18, 0].map((a, i) => `<g transform="translate(0 58) rotate(${90 + a})">${piece(plume(50, 13), i === 4 ? '#26326a' : NUIT, .13)}</g>`).join('')}</g>
${['L', 'R'].map(c => trait(`jambe${c}`, '', CORAIL, 6) + trait(`pied${c}`, 'M-13 3Q-6-3 0-3Q6-3 13 3M0-3V5', CORAIL, 6)).join('')}
<g fill="#0b1640" opacity=".12"><path d="${CORPS}" transform="translate(2 7)"/><path d="${CORPS}" transform="translate(1 3)"/></g>
<g transform="translate(2 5)" opacity=".14">${trait('couOmbre', '', '#0b1640', 35)}</g>
<g data-p="teteOmbre"><ellipse cx="2" cy="5" rx="45" ry="42" fill="#0b1640" opacity=".14"/></g>
<path d="${CORPS}" fill="${PAPIER}"/>${trait('cou', '', PAPIER, 35)}
<path d="M-24 18q8 8 16 0M8 18q8 8 16 0M-8 38q8 8 16 0" fill="none" stroke="#e3e9fa" stroke-width="3.5" stroke-linecap="round"/>
<g data-p="tete">${[[-118, 22], [-98, 29], [-76, 22]].map(([a, l]) => `<g class="huppe" data-angle="${a}">${piece(plume(l, 6), NUIT, .12)}</g>`).join('')}
<ellipse rx="45" ry="42" fill="${PAPIER}"/><g data-p="joues">${['L', 'R'].map(c => `<ellipse data-p="joue${c}" rx="10" ry="7.5" fill="#ff9d86"/>`).join('')}</g>
${OEIL('L')}${OEIL('R')}<path data-p="becBas" fill="#d9583d"/><path data-p="becOmbre" fill="#0b1640" opacity=".13"/><path data-p="becHaut" fill="${CORAIL}" stroke="#fff" stroke-opacity=".4" stroke-width=".9"/></g>
<g data-p="baluchon"><g transform="translate(0 -26)">${piece('M0 2C-34 20-52 56-34 78C-18 94 18 94 34 78C52 56 34 20 0 2Z', CORAIL, .16)}<path d="M0 4C-8 22-12 34-12 46M4 6C12 22 16 32 17 42" fill="none" stroke="#d9583d" stroke-width="2.5" stroke-linecap="round"/>${piece('M0 4C-14-12-28-12-32 0C-22 10-10 12 0 4C14-12 28-12 32 0C22 10 10 12 0 4Z', '#ff9a80', .13)}</g></g>
<g class="aile">${AILE}</g><g class="aile">${AILE}</g></g><g data-p="pluie"></g>`;

// ---------- Mouvement : un ressort par articulation

// Ailes (aL, aR) : 0 le long du corps, 90 à l'horizontale, 180 en l'air, négatif devant le corps.
const REPOS = { dx: 0, dy: 0, sq: 1, hx: 0, hy: -128, ht: 0, turn: -.68, pit: 0, bec: 0, pL: 0, pR: 0, bL: 0, bR: 0, hL: 0, hR: 0, sou: 0, px: 0, py: 0, aL: 9, aR: 9, lL: 1, lR: 1, ev: 4, joue: .5, rire: 0, huppe: 0, berce: 0 };
const RAIDEUR = { dx: 40, dy: 70, sq: 120, ht: 55, hx: 50, hy: 55, turn: 50, pit: 60, bec: 200, pL: 200, pR: 200, px: 120, py: 120, aL: 50, aR: 50, lL: 60, lR: 60, ev: 60, berce: 70 };
const AMORTI = { huppe: .45, aL: .8, aR: .8, sq: .6, dy: .65 };
const X = 304, Y = 276, TAILLE = .92;

// Une suite de poses : [instant, articulations, effet]. Toutes douces : ni bouderie, ni honte.
const REACTIONS = {
  coeurs: [[0, { rire: 1, joue: 1, aL: 46, aR: 46, ev: 9, hy: -134, ht: -5, huppe: .8 }, 'coeurs'], [700, { aL: 16, aR: 16, ev: 5, ht: 4 }]],
  danse: [[0, { rire: 1, joue: .9, aL: 52, aR: 52, ev: 9 }, 'danse']],
  calin: [[0, { aL: 70, aR: 70, ev: 10, joue: .9 }], [380, { aL: -44, aR: -44, lL: .9, lR: .9, ev: 6, ht: 12, hy: -116, pL: 1, pR: 1, joue: 1 }, 'coeurs']],
  berce: [[0, { berce: 1, aL: -30, aR: -30, lL: .95, lR: .95, ev: 7, ht: 12, hy: -120, pit: .7, pL: 1, pR: 1, joue: .9 }]],
  rougit: [[0, { joue: 1.2, aL: -160, lL: .72, ev: 5, ht: 10, hy: -120, rire: 1, pit: .3 }], [800, { ht: 3 }]],
  saut: [[0, { sq: .93 }], [160, { sq: 1.04, dy: -24, aL: 84, aR: 84, ev: 12, rire: 1, joue: 1, huppe: 1 }], [460, { dy: 0, sq: .98, aL: 30, aR: 30 }], [700, { sq: 1 }]],
  claquette: [[0, { pit: -.9, hy: -138, ht: -5, pL: 1, pR: 1, aL: 34, aR: 34, ev: 8, joue: .9 }, 'claquette']],
  hoche: [[0, { hy: -118, ht: 7, pit: .4, joue: .7 }], [260, { hy: -132, ht: -2, pit: 0 }], [520, { hy: -121, ht: 5, pit: .3 }], [780, { hy: -128, ht: 0, pit: 0 }]],
  plume: [[0, { aL: 34, ev: 8, pit: -.1 }, 'plume'], [380, { aL: 12, ev: 4, py: 2, pit: .4, ht: 5, joue: .7 }]],
  penche: [[0, { ht: -17, hx: -6, sou: .6, hL: 4, hR: 1, joue: .6 }], [800, { ht: 15, hx: 6, hL: 1, hR: 4 }]],
  pense: [[0, { aR: -160, lR: .62, ev: 3, px: 2, py: -3, pit: -.35, ht: -7, sou: .7, hL: 3, hR: 5 }], [800, { px: -3, ht: 5 }]],
  souffle: [[0, { aL: -168, lL: .68, ev: 4, ht: 9, hx: -6, bec: .16, joue: .8, pR: .2, dx: -4 }], [420, { bec: .03 }], [640, { bec: .16 }], [900, { bec: 0 }]],
  idee: [[0, { huppe: 1.3, hy: -139, sou: .6, hL: 6, hR: 6, bec: .22, aR: 132, ev: 6, joue: .8 }], [480, { bec: 0, aR: 60, rire: 1, sou: 0 }]],
  offre: [[0, { aL: 78, ev: 8, ht: 6, joue: .7, hy: -130 }], [850, { aL: 22, rire: 1 }]],
  coucou: [[0, { aR: 140, ev: 8, rire: 1, joue: .9, ht: -6 }], [300, { aR: 116 }], [600, { aR: 142 }], [900, { aR: 116 }]],
  fredonne: [[0, { pit: -.4, pL: 1, pR: 1, bec: .12, ht: -9, joue: .8 }, 'danse'], [800, { ht: 8 }], [1600, { ht: -7 }], [2400, { ht: 5, bec: 0 }]],
  lisse: [[0, { turn: .85, pit: 1.2, hy: -92, hx: 16, ht: 32, pL: 1, pR: 1, aR: 26, ev: 9 }], [600, { ht: 42 }], [1000, { ht: 32 }], [1400, { ht: 42 }]],
  etire: [[0, { aL: 112, aR: 112, ev: 15, hy: -142, sq: 1.04, pL: 1, pR: 1, pit: -.6, bec: .2 }], [1100, { aL: 9, aR: 9, ev: 4, sq: 1, bec: 0, pL: 0, pR: 0 }]],
  chatouille: [[0, { rire: 1, joue: 1, aL: -34, aR: -34, ev: 7, ht: -11, sq: .96, bec: .2 }, 'plume'], [380, { ht: 10 }], [760, { ht: -6, bec: 0 }]],
};
const FAMILLES = {
  oui: ['coeurs', 'danse', 'calin', 'berce', 'rougit', 'saut', 'claquette'],
  non: ['hoche', 'plume', 'pense', 'idee'],
  presque: ['penche', 'pense', 'souffle'],
  note: ['hoche', 'penche', 'claquette', 'idee', 'souffle'],
  propose: ['offre', 'idee', 'offre', 'souffle'],
  attente: ['etire', 'fredonne', 'lisse'],
  touche: ['chatouille', 'chatouille', 'calin'],
};
const DUREE = 1800; // une réaction, puis retour au repos
const ATTENTE = 9000;

/** Rend une fonction qui tire dans une liste sans se répéter avant d'en avoir fait le tour. */
export function tirage(melanger = Math.random) {
  const piles = {};
  return (cle, liste) => {
    if (!piles[cle]?.length) piles[cle] = [...liste].sort(() => melanger() - .5);
    return piles[cle].pop();
  };
}

const f = x => x.toFixed(2), borner = (x, a, b) => Math.max(a, Math.min(b, x));

/** toucher : appelé quand on touche la cigogne. attendre : appelé quand le joueur prend son temps. */
export function creerCigogne({ titre, toucher, attendre }) {
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const noeud = document.createElement('div');
  noeud.className = 'cigogne';
  noeud.innerHTML = `<svg aria-hidden="true">${DECOR}</svg><svg role="img" aria-label="${titre}">${OISEAU}</svg>`;
  const vues = noeud.querySelectorAll('svg'), P = Object.fromEntries([...noeud.querySelectorAll('[data-p]')].map(e => [e.dataset.p, e]));
  const ailes = [...noeud.querySelectorAll('.aile')].map(e => ({ e, plumes: [...e.querySelectorAll('.plume')].map(p => [p, +p.dataset.k, +p.dataset.rang]) }));
  const huppe = [...noeud.querySelectorAll('.huppe')].map(e => [e, +e.dataset.angle]);
  const v = { ...REPOS }, vitesse = Object.fromEntries(Object.keys(v).map(k => [k, 0])), but = { ...REPOS };
  const tirer = tirage();
  let phase = 0, clin = 2, claquette = 0, danse = 0, regard = null, envols = [], avant = 0, tourne = false, minutes = [];

  const poser = (e, t) => e.setAttribute('transform', t), montrer = (e, oui) => { e.style.display = oui ? '' : 'none'; };

  function avancer(dt) {
    for (let z = 0; z < 2; z++) for (const k in v) {
      const h = dt / 2, r = RAIDEUR[k] ?? 80;
      vitesse[k] += ((but[k] - v[k]) * r - vitesse[k] * 2 * Math.sqrt(r) * (AMORTI[k] ?? .88)) * h;
      v[k] += vitesse[k] * h;
    }
  }

  /** Bec : court de face, long de profil, à bouts ronds. */
  function bec(ax, ay, bx, by, l) {
    const n = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / n, uy = (by - ay) / n, p = (x, y) => `${f(x)} ${f(y)}`;
    const cote = m => { const nx = -uy * m, ny = ux * m; return { base: p(ax + nx * l, ay + ny * l), arriere: p(ax + nx * l - ux * 9, ay + ny * l - uy * 9), milieu: p(ax + nx * l + ux * n * .45, ay + ny * l + uy * n * .45), avant: p(bx + nx * 3 - ux * 8, by + ny * 3 - uy * 8), bout: p(bx + nx * 1.8, by + ny * 1.8) }; };
    const a = cote(1), b = cote(-1);
    return `M${a.base}C${a.milieu} ${a.avant} ${a.bout}Q${p(bx + ux * 3, by + uy * 3)} ${b.bout}C${b.avant} ${b.milieu} ${b.base}C${b.arriere} ${a.arriere} ${a.base}Z`;
  }

  function dessiner(s) {
    const vie = calme ? 0 : 1, souffle = Math.sin(phase), force = Math.min(1, danse * 2), pas = danse ? Math.sin(s * 5.2) * force : 0;
    const bercement = v.berce * Math.sin(s * 2.6) * 5;
    poser(P.oiseau, `translate(${f(X + v.dx + pas * 12)} ${f(Y + v.dy - Math.abs(pas) * 4)}) rotate(${f(pas * 6 + bercement * .5)}) scale(${f(TAILLE * (2 - v.sq))} ${f(TAILLE * (v.sq + souffle * .013 * vie))})`);
    for (const [c, m] of [['L', -1], ['R', 1]]) {
      const y = 186 - (pas * m > 0 ? Math.abs(pas) * 9 : 0);
      P[`jambe${c}`].setAttribute('d', `M${m * 17} 70Q${m * 20} ${f((70 + y) / 2)} ${m * 19} ${f(y)}`);
      poser(P[`pied${c}`], `translate(${m * 19} ${f(y)})`);
    }
    const hx = v.hx + pas * 7, hy = v.hy - 8 + Math.sin(phase - .7) * 2.2 * vie;
    const tour = borner(v.turn + (regard ? regard[0] * .18 : 0), -1, 1), pente = v.pit + (regard ? regard[1] * .18 : 0), sens = Math.sign(tour || 1);
    const cou = `M-2-52C${f(-9 * sens)} ${f(hy * .45 - 34)} ${f(hx - 7 * sens)} ${f(hy * .7)} ${f(hx)} ${f(hy + 12)}`;
    P.cou.setAttribute('d', cou);
    P.couOmbre.setAttribute('d', cou);
    const tete = `translate(${f(hx)} ${f(hy)}) rotate(${f(v.ht - pas * 7 + bercement)})`;
    poser(P.tete, tete);
    poser(P.teteOmbre, tete);

    const ouvert = Math.max(0, v.bec + (claquette ? .5 * Math.abs(Math.sin(s * 24)) : 0));
    const bx = tour * 25, by = 12 + pente * 5, tx = tour * 114, ty = by + Math.max(9, 43 - Math.abs(tour) * 25 + pente * 24 - Math.max(0, -pente) * 12);
    P.becHaut.setAttribute('d', bec(bx, by, tx, ty - ouvert * 11, 11));
    P.becOmbre.setAttribute('d', bec(bx + 1, by + 4, tx + 1, ty + 4 - ouvert * 11, 11));
    P.becBas.setAttribute('d', bec(bx, by + 4 + ouvert * 3, tx * .9, ty * .95 + ouvert * 17, 9));

    const cligne = clin < .15 && vie, rit = v.rire > .5;
    for (const [c, m] of [['L', -1], ['R', 1]]) {
      const ex = m * 22 + tour * 17, ey = -3 + pente * 7, etroit = 1 - Math.max(0, m * tour) * .28, paupiere = v[`p${c}`], ferme = paupiere > .75;
      const px = v.px + tour * 1.5 + (regard ? regard[0] * 2 : 0), py = v.py + (regard ? regard[1] * 2 : 0);
      poser(P[`oeil${c}`], `translate(${f(ex + px)} ${f(ey + py)}) scale(${f(etroit)} ${f(Math.max(.12, (1 - paupiere * .75) * (cligne ? .12 : 1)))})`);
      montrer(P[`oeil${c}`], !rit && !ferme);
      for (const [quoi, oui] of [['rire', rit], ['ferme', ferme && !rit]]) {
        poser(P[quoi + c], `translate(${f(ex)} ${f(ey)}) scale(${f(etroit)} 1)`);
        montrer(P[quoi + c], oui);
      }
      poser(P[`sourcil${c}`], `translate(${f(ex)} ${f(ey - 17 - v[`h${c}`])}) scale(${m} 1) rotate(${f(-v[`b${c}`])})`);
      P[`sourcil${c}`].style.opacity = f(borner(v.sou, 0, .85));
      poser(P[`joue${c}`], `translate(${f(m * 32 + tour * 13)} 13)`);
    }
    P.joues.style.opacity = f(borner(v.joue, 0, 1));
    for (const [e, angle] of huppe) poser(e, `translate(${f(-tour * 6)} -36) rotate(${f(angle + v.huppe * 20 - tour * 14 + Math.sin(phase + angle) * 3 * vie)})`);
    montrer(P.baluchon, v.berce > .03);
    poser(P.baluchon, `translate(0 14) rotate(${f(bercement * 1.6)}) scale(${f(Math.max(0, v.berce))})`);
    ailes.forEach(({ e, plumes }, i) => {
      const angle = (i ? v.aR : v.aL) + Math.sin(phase - .4) * 1.8 * vie + pas * 12 * (i ? 1 : -1);
      poser(e, `scale(${i ? 1 : -1} 1) translate(40 -34) rotate(${f(90 - angle)}) scale(${f(i ? v.lR : v.lL)})`);
      for (const [p, k, rang] of plumes) poser(p, `rotate(${f(k * v.ev * (1 + rang * .12))})`);
    });
  }

  /** Cœurs qui montent, ou plume qui tombe en se balançant. */
  function envoler(n, estPlume) {
    if (calme) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      e.setAttribute('d', estPlume ? plume(30, 8) : COEUR);
      e.setAttribute('fill', estPlume ? PAPIER : hasard([CORAIL, '#ff9a80', PAPIER, '#ffc9b8']));
      e.style.opacity = 0;
      P.pluie.append(e);
      const alea = () => Math.random() - .5;
      envols.push(estPlume ? { e, x: X - 30, y: Y - 20, vx: -8, vy: 18, g: 12, vr: 26, r: 20, taille: 1, t: 0, fin: 3, decalage: Math.random() * 6, houle: 70 }
        : { e, x: X + alea() * 110, y: Y - 20, vx: alea() * 30, vy: -50 - Math.random() * 50, g: -8, vr: alea() * 30, r: alea() * 30, taille: .8 + Math.random() * .9, t: -i * .09, fin: 2.4, decalage: Math.random() * 6, houle: 26 });
    }
  }
  function faireVoler(dt) {
    envols = envols.filter(g => {
      g.t += dt;
      if (g.t > g.fin) { g.e.remove(); return false; }
      if (g.t < 0) return true;
      g.vy += g.g * dt;
      g.x += (g.vx + Math.sin(g.t * 2.6 + g.decalage) * g.houle) * dt;
      g.y += g.vy * dt;
      g.r += g.vr * dt;
      poser(g.e, `translate(${f(g.x)} ${f(g.y)}) rotate(${f(g.r)}) scale(${f(g.taille * Math.min(1, g.t * 4))})`);
      g.e.style.opacity = Math.min(1, (g.fin - g.t) / .7);
      return true;
    });
  }

  /** Une image. La boucle s'arrête d'elle-même quand la cigogne n'est plus à l'écran. */
  function image(maintenant) {
    if (!noeud.isConnected || !noeud.offsetParent) { tourne = false; return; }
    const dt = Math.min(.05, Math.max(0, maintenant - avant) / 1000);
    avant = maintenant;
    phase += dt * 1.7;
    clin = clin < 0 ? 2 + Math.random() * 3.4 : clin - dt;
    claquette = Math.max(0, claquette - dt);
    danse = Math.max(0, danse - dt);
    if (calme) Object.assign(v, but); else avancer(dt);
    faireVoler(dt);
    dessiner(maintenant / 1000);
    requestAnimationFrame(image);
  }

  // Elle garde sa place à droite. Quand la hauteur manque, on la voit en buste plutôt qu'en tout petit.
  let echelle = 1;
  const centre = w => Math.min(w * .79, w / 2 + 190 * Math.max(1, echelle * .9));
  function cadrer() {
    const { width: w, height: h } = noeud.getBoundingClientRect();
    if (!w || !h) return;
    echelle = Math.min(w / 390, Math.max(h / 450, .7), 1.5);
    const cadre = [X - centre(w) / echelle, Math.min(450 - h / echelle, 92), w / echelle, h / echelle].map(f).join(' ');
    vues.forEach(e => e.setAttribute('viewBox', cadre));
  }
  new ResizeObserver(cadrer).observe(noeud);

  const plusTard = (action, ms) => minutes.push(setTimeout(action, ms));
  function calmer() {
    minutes.forEach(clearTimeout);
    minutes = [];
    danse = claquette = 0;
    Object.assign(but, REPOS);
  }
  const EFFETS = { coeurs: () => envoler(6), plume: () => envoler(1, true), danse: () => { danse = calme ? 0 : 2; }, claquette: () => { claquette = calme ? 0 : 1.1; } };
  /** Joue une réaction, au hasard dans une famille. tenir : elle garde la pose. */
  function reagir(famille, tenir = false) {
    calmer();
    for (const [ms, pose, effet] of REACTIONS[FAMILLES[famille] ? tirer(famille, FAMILLES[famille]) : famille]) {
      plusTard(() => { Object.assign(but, pose); EFFETS[effet]?.(); }, calme ? 0 : ms);
    }
    if (tenir) return;
    plusTard(calmerPuisAttendre, DUREE);
  }
  function calmerPuisAttendre() {
    calmer();
    plusTard(() => { reagir('attente'); attendre?.(); }, ATTENTE);
  }

  const direction = e => {
    const r = noeud.getBoundingClientRect();
    const haut = -Number(vues[1].getAttribute('viewBox')?.split(' ')[1] ?? 0), dx = e.clientX - r.left - centre(r.width);
    return { dx, dy: e.clientY - r.top - (Y + v.hy * TAILLE + haut) * echelle, corps: e.clientY - r.top - (Y + haut) * echelle };
  };
  addEventListener('pointermove', e => {
    if (!tourne) return;
    const { dx, dy } = direction(e), l = Math.max(60, Math.hypot(dx, dy));
    regard = [dx / l, dy / l];
  }, { passive: true });
  noeud.addEventListener('pointerdown', e => {
    const { dx, dy, corps } = direction(e), rayon = 70 * echelle;
    if (Math.min(Math.hypot(dx, dy), Math.hypot(dx, corps)) < rayon) toucher?.();
  });

  return {
    /** L'installe dans la scène d'un écran. avancement : de 0 à 1, ouvre le décor. */
    placer(scene, avancement = 0) {
      scene.prepend(noeud);
      noeud.style.setProperty('--ouverture', f(.88 + .2 * borner(avancement, 0, 1)));
      cadrer();
      if (tourne) return;
      tourne = true;
      avant = performance.now();
      requestAnimationFrame(image);
    },
    reagir,
    calme,
  };
}
