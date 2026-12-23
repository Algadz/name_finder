// Image à partager : les prénoms retenus, cousus sur une étoffe, avec le nom et l'adresse du jeu en bas.
// Tout est dessiné dans le navigateur : rien n'est envoyé. Ni nom de famille, ni réponses.

const L = 1080, H = 1350, BAS = 1194; // format 4:5, entier dans une conversation comme sur un réseau social
const ENCRE = '#35101a', ROUGE = '#bf1230', CREME = '#fffdf8', JAUNE = '#ffd257';
const TEXTE = '"Instrument Sans",system-ui,sans-serif', CURSIVE = '"Playwrite FR Moderne","Segoe Script",cursive';
/** Une police absente (hors connexion) ne doit pas bloquer l'image : celle de secours prend la suite. */
const ATTENTE = 3000;

/** Adresse du jeu sans réglage de langue ni invitation : elle suit le site s'il déménage. */
export const adresseJeu = lien => { const u = new URL(lien); return (u.host + u.pathname.replace(/index\.html$/, '')).replace(/\/$/, ''); };

/** Taille de police pour que le texte tienne dans la largeur. */
function ajuster(c, texte, graisse, famille, taille, largeur) {
  c.font = `${graisse} ${taille}px ${famille}`;
  const l = c.measureText(texte).width;
  if (l > largeur) c.font = `${graisse} ${taille = taille * largeur / l}px ${famille}`;
  return taille;
}

/** Place chaque étiquette : { y (centre), haut } ; plus il y a de prénoms, plus elles sont petites. */
export function placer(n, debut = 330, fin = BAS - 34) {
  const pas = (fin - debut) / n, haut = Math.min(200, pas * .8), ecart = Math.min(pas, haut * 1.35);
  const milieu = (debut + fin) / 2;
  return Array.from({ length: n }, (_, z) => ({ y: milieu + (z - (n - 1) / 2) * ecart, haut }));
}

function etoffe(c) { // le même denim que l'écran des finalistes
  c.save();
  c.beginPath(); c.rect(0, 0, L, BAS); c.clip();
  c.fillStyle = '#44689b'; c.fillRect(0, 0, L, BAS);
  c.translate(L / 2, BAS / 2); c.rotate(-Math.PI / 4);
  for (let x = -L * 1.2; x < L * 1.2; x += 15) {
    c.fillStyle = '#3c5e8f'; c.fillRect(x, -L * 1.2, 5, L * 2.4);
    c.fillStyle = '#507ab0'; c.fillRect(x + 5, -L * 1.2, 2.5, L * 2.4);
  }
  c.restore();
  // Le col
  c.save();
  c.fillStyle = '#0005'; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.quadraticCurveTo(L / 2, 220, 0, 0); c.fill();
  c.beginPath(); c.moveTo(-54, -14); c.quadraticCurveTo(L / 2, 234, L + 54, -14);
  c.lineWidth = 66; c.strokeStyle = '#29456f'; c.stroke();
  c.setLineDash([5, 13]); c.strokeStyle = '#0003'; c.stroke();
  c.restore();
}

function etiquette(c, texte, { y, haut }, angle) {
  const taille = ajuster(c, texte, 400, CURSIVE, haut * .45, L - 280);
  const largeur = Math.max(c.measureText(texte).width + taille * 2, 400), g = -largeur / 2, h = -haut / 2;
  c.save();
  c.translate(L / 2, y); c.rotate(angle * Math.PI / 180);
  c.save();
  c.shadowColor = '#0005'; c.shadowBlur = 28; c.shadowOffsetY = 12;
  c.fillStyle = CREME; c.fillRect(g, h, largeur, haut);
  c.restore();
  c.strokeStyle = '#bf123066'; c.lineWidth = 4; c.setLineDash([13, 10]);
  for (const v of [h + 7, -h - 7]) { c.beginPath(); c.moveTo(g + 8, v); c.lineTo(-g - 8, v); c.stroke(); }
  c.fillStyle = ROUGE; // les points de couture des deux bouts
  for (let v = h + haut * .14; v < -h - haut * .12; v += 17) { c.fillRect(g - 9, v, 21, 5); c.fillRect(-g - 12, v, 21, 5); }
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const m = c.measureText('Ég'); // même ligne pour tous : la place d'un accent en haut et d'un jambage en bas
  c.fillText(texte, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  c.restore();
}

function pied(c, jeu, adresse) {
  c.fillStyle = JAUNE; c.fillRect(0, BAS, L, H - BAS);
  c.strokeStyle = ENCRE + '66'; c.lineWidth = 4; c.setLineDash([14, 11]);
  c.beginPath(); c.moveTo(0, BAS + 12); c.lineTo(L, BAS + 12); c.stroke(); c.setLineDash([]);
  c.fillStyle = ENCRE; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  ajuster(c, jeu, 700, TEXTE, 42, L - 120); c.fillText(jeu, L / 2, BAS + 74);
  ajuster(c, adresse, 500, TEXTE, 34, L - 120); c.fillText(adresse, L / 2, BAS + 122);
}

/** Dessine l'image et rend un fichier PNG. noms : 1 à 5 prénoms ; titre, jeu, adresse : textes affichés. */
export async function creerImage({ noms, titre, jeu, adresse, fichier }) {
  await Promise.race([
    Promise.all([document.fonts.load(`400 60px ${CURSIVE}`, noms.join('')), document.fonts.load(`700 60px ${TEXTE}`, titre + jeu), document.fonts.load(`500 60px ${TEXTE}`, adresse)]).catch(() => {}),
    new Promise(r => { setTimeout(r, ATTENTE); }),
  ]);
  const toile = document.createElement('canvas');
  toile.width = L; toile.height = H;
  const c = toile.getContext('2d');
  etoffe(c);
  const taille = ajuster(c, titre, 700, TEXTE, 56, L - 200), l = c.measureText(titre).width + 72;
  c.fillStyle = CREME; c.beginPath(); c.roundRect((L - l) / 2, 188, l, 100, 24); c.fill();
  c.fillStyle = ENCRE; c.textAlign = 'center'; c.fillText(titre, L / 2, 238 + taille * .35);
  placer(noms.length).forEach((place, z) => etiquette(c, noms[z], place, z % 2 ? 1 : -1.5));
  pied(c, jeu, adresse);
  const blob = await new Promise((oui, non) => { toile.toBlob(b => (b ? oui(b) : non(new Error('image vide'))), 'image/png'); });
  return new File([blob], `${fichier}.png`, { type: 'image/png' });
}
