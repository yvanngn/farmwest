// 04/12 (chantier 5) : ce que le jeu remonte au serveur pour que l'administrateur corrige et équilibre d'après le vrai jeu.
//  - ERREURS : chaque erreur du téléphone (déjà notée sur l'appareil, main.js) part au serveur, regroupée (même message et même
//    endroit = un seul envoi avec un compte), toutes les minutes ; gardée sur l'appareil si on est hors ligne.
//  - BUG : « 🐞 Signaler un bug » (⚙ Réglages) : le texte du joueur, une capture réduite de l'écran, la zone, la position,
//    la date du jeu, le niveau et les dernières erreurs.
//  - STATISTIQUES ANONYMES (réglage, activées par défaut, coupables) : un résumé par journée de jeu, sans nom : temps réel passé
//    par zone, ce qui a été fait dans la journée (bois, pierres, récoltes, fabrications, monstres, argent), niveau, quêtes finies.
// Aucun coût en jeu : de petits envois, au plus une fois par minute (erreurs) ou par journée de jeu (statistiques).
import { stats } from '../systems/stats.js';

const FILE = 'ferme_err_envoi', STATS_KEY = 'ferme_stats_anonymes';
const lire = (st, k, d) => { try { return JSON.parse(st.getItem(k)) ?? d; } catch { return d; } };
const ecrire = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch { /* stockage plein */ } };
export const getStatsAnon = (st = globalThis.localStorage) => { try { return st.getItem(STATS_KEY) !== '0'; } catch { return true; } };
export const setStatsAnon = (v, st = globalThis.localStorage) => { try { st.setItem(STATS_KEY, v ? '1' : '0'); } catch { /* rien */ } };

// Regroupe les erreurs en attente : même première ligne et même endroit → un seul élément, avec un compte (testable sans réseau)
export function grouper(file, msg, ou, v) {
  const tete = String(msg).split('\n')[0].slice(0, 200), e = file.find(x => x.tete === tete && x.ou === ou);
  if (e) { e.nb++; return file; }
  file.push({ tete, msg: String(msg).slice(0, 400), ou, v, nb: 1, nouveau: true });
  return file.slice(-20);
}
// Ce qui a changé dans la journée : différence de deux relevés de S.stats (testable)
export function journee(avant, apres) {
  const d = {}, plat = o => { const r = {}; for (const [k, v] of Object.entries(o || {})) { if (typeof v === 'number') r[k] = v; else if (v && typeof v === 'object') r[k] = Object.values(v).reduce((a, n) => a + (+n || 0), 0); } return r; };
  const A = plat(avant), B = plat(apres);
  for (const k of Object.keys(B)) { const x = (B[k] || 0) - (A[k] || 0); if (x > 0 && k !== 'playMs' && k !== 'dist') d[k] = Math.round(x); }
  return d;
}

export function creerRapports({ g, getApi, store = globalThis.localStorage, version = '', canvas = null, niveau = () => 0, quetesFinies = () => 0 }) {
  let file = lire(store, FILE, []), envoi = false;
  const tempsZone = {}; let derniere = null, releve = JSON.parse(JSON.stringify(stats(g.S)));
  async function vider() {
    const api = getApi(); if (!api || envoi || !file.length) return;
    envoi = true; const lot = file; file = [];
    try { await api.req('err_report', { list: lot.map(({ msg, ou, v, nb, nouveau }) => ({ msg, ou, v, nb, nouveau })) }); }
    catch { file = [...lot, ...file].slice(-20); }   // hors ligne : on réessaiera
    finally { envoi = false; ecrire(store, FILE, file); }
  }
  setInterval(vider, 60000); setTimeout(vider, 8000);
  return {
    erreur(msg, ou) { file = grouper(file, msg, ou, version); ecrire(store, FILE, file); },
    // appelé par la boucle du jeu : temps réel par zone (pas sauvegardé, envoyé avec le résumé de la journée)
    tick(dtMs) { const z = (g.S.scene || 'farm').split(/[:@]/)[0]; tempsZone[z] = (tempsZone[z] || 0) + dtMs; },
    async jourFini() {
      const api = getApi(), now = stats(g.S), faits = journee(releve, now); releve = JSON.parse(JSON.stringify(now));
      const min = Object.fromEntries(Object.entries(tempsZone).map(([z, ms]) => [z, Math.round(ms / 6000) / 10]).filter(([, m]) => m > 0)); for (const z in tempsZone) delete tempsZone[z];
      if (!api || !getStatsAnon(store)) return false;
      const S = g.S, jour = ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
      if (derniere === jour) return false; derniere = jour;
      try { await api.req('stats_jour', { version, jour, info: { niveau: niveau(), min, faits, quetes: quetesFinies(), argent: S.money, zone: S.scene } }); return true; } catch { return false; }
    },
    async bug(texte) {
      const api = getApi(); if (!api) throw new Error('hors ligne');
      let capture = null;
      try { if (canvas) { const k = Math.min(1, 640 / canvas.width), c = document.createElement('canvas'); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); capture = c.toDataURL('image/jpeg', 0.6); } } catch { /* capture refusée */ }
      const S = g.S, err = lire(store, 'ferme_erreurs', []).slice(-5);
      const info = { zone: S.scene, x: Math.round(S.x * 10) / 10, y: Math.round(S.y * 10) / 10, jour: S.day, saison: S.season, annee: S.year, minute: S.minute, niveau: niveau(), argent: S.money, energie: Math.round(S.energy), mode: S.game && S.game.mode, ecran: typeof innerWidth !== 'undefined' ? innerWidth + '×' + innerHeight : '', erreurs: err };
      return api.req('bug_report', { name: S.name, version, texte: String(texte || '').slice(0, 2000), info, capture });
    },
  };
}
