// Service en ligne du jeu (Cloudflare Worker) : reçoit les parties, sert ce que le jeu en a appris.
// L'adresse IP sert seulement à limiter les abus, en mémoire : elle n'est ni enregistrée ni écrite dans un journal.
import { lirePartie } from './partie.js';
import { lireDuo, duo, nettoyer } from './duo.js';

const TAILLE_MAX = 65_536; // limite des navigateurs pour un envoi à la fermeture de la page

export default {
  async fetch(requete, env) {
    const url = new URL(requete.url), origine = requete.headers.get('Origin');
    const entetes = { 'Access-Control-Allow-Origin': env.ORIGINE, Vary: 'Origin' };
    const repondre = (code, corps = null, plus = {}) => new Response(corps, { status: code, headers: { ...entetes, ...plus } });
    try {
      if (requete.method === 'GET' && url.pathname === '/appris') {
        const langue = url.searchParams.get('langue') ?? 'fr';
        const l = await env.DB.prepare('SELECT contenu FROM appris WHERE langue = ?').bind(langue).first();
        return repondre(200, l?.contenu ?? '{}', { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600' });
      }
      if (requete.method !== 'POST' || !['/partie', '/duo'].includes(url.pathname)) return repondre(404);
      if (origine !== env.ORIGINE) return repondre(403);
      const pourDeux = url.pathname === '/duo';
      const { success } = await (pourDeux ? env.LIMITE_DUO : env.LIMITE).limit({ key: requete.headers.get('CF-Connecting-IP') ?? '' });
      if (!success) return repondre(429);
      const corps = await requete.text();
      if (corps.length > TAILLE_MAX) return repondre(413);
      if (pourDeux) {
        let demande;
        try { demande = lireDuo(JSON.parse(corps)); } catch { return repondre(400); }
        const [code, reponse] = await duo(env.DB, demande);
        return repondre(code, reponse && JSON.stringify(reponse), { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      }
      let p;
      try { p = lirePartie(JSON.parse(corps)); } catch { return repondre(400); }
      const colonnes = Object.keys(p);
      await env.DB.prepare(`INSERT INTO parties (${colonnes.join(', ')}) VALUES (${colonnes.map(() => '?').join(', ')})
        ON CONFLICT (id) DO UPDATE SET envoi = excluded.envoi, contenu = excluded.contenu WHERE excluded.envoi > parties.envoi`)
        .bind(...Object.values(p)).run();
      return repondre(204);
    } catch (e) {
      console.error(e.message); // limite gratuite de D1 atteinte, par exemple : le jeu continue
      return repondre(503);
    }
  },
  // Chaque nuit : supprime les salons à deux arrivés à leur terme.
  async scheduled(_, env) { await nettoyer(env.DB); },
};
