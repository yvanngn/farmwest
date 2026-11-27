// Sauvegarde : plusieurs « adaptateurs » (local, cloud). On écrit partout,
// on recharge la version la plus récente (savedAt).
import { CFG } from '../config.js';
import { migrate } from '../core/state.js';

// Une sauvegarde locale par partie (clé : ferme_save_v1:<id de la partie>). La partie « locale » historique garde l'ancienne clé.
export const localKey = gameId => !gameId || gameId === 'local' ? CFG.LSKEY : CFG.LSKEY + ':' + gameId;
export function localAdapter(storage, k = CFG.LSKEY) {
  return {
    name: 'local',
    async read() { try { return JSON.parse(storage.getItem(k)); } catch { return null; } },
    async write(S) { storage.setItem(k, JSON.stringify(S)); return true; }
  };
}

// Sauvegarde en ligne (serveur de jeu, 25/11) : une ligne par joueur et par partie.
export function serverAdapter(api, gameId) {
  return {
    name: 'cloud',
    async read() { return api.req('save_read', { game: gameId }).catch(() => null); },
    async write(S) { return api.req('save_write', { game: gameId, data: S, version: CFG.VERSION }).then(() => true, () => false); }
  };
}

export function createSaveManager({ adapters, getState, canSave = () => true, now = Date.now }) {
  let busy = false;
  return {
    async load() {
      const all = await Promise.all(adapters.map(a => a.read().catch(() => null)));
      const best = all.filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))[0];
      return migrate(best);
    },
    // Renvoie { local:true, cloud:false… } ou null si ignoré (déjà en cours / pas démarré).
    async save() {
      if (busy || !canSave()) return null;
      busy = true;
      const S = getState();
      S.savedAt = now();
      const res = {};
      for (const a of adapters) { try { res[a.name] = await a.write(S); } catch { res[a.name] = false; } }
      busy = false;
      return res;
    }
  };
}

// 25/11 (demande de l'utilisateur) : tout le monde recommence. Une fois par repère, on efface sur l'appareil les
// sauvegardes et la liste des parties (le serveur efface les siennes de son côté, server/db.js RESET_EPOCH).
// Le nom du joueur et les réglages restent.
export const LOCAL_RESET = '2026-11-27-ferme';   // 27/11 (lot 7, choix de l'utilisateur) : fermes agrandies → toutes les parties repartent de zéro
export function resetLocal(storage, epoch = LOCAL_RESET) {
  try {
    if (!storage || storage.getItem('ferme_reset') === epoch) return 0;
    const keys = []; for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k && (k === CFG.LSKEY || k.startsWith(CFG.LSKEY + ':') || k === 'ferme_parties' || k === 'ferme_parties_effacees')) keys.push(k); }
    for (const k of keys) storage.removeItem(k);
    storage.setItem('ferme_reset', epoch); return keys.length;
  } catch { return 0; }
}
