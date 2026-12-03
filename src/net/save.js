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

// 28/11 (mode hors ligne) : chaque sauvegarde porte un numéro de révision `rev` (+1 à chaque sauvegarde) et `base`, la révision
// que le serveur avait quand cette copie lui a été envoyée pour la dernière fois (copie « synchronisée »). Au chargement :
//  - la copie locale n'a rien de plus que la dernière synchro (rev === base) : on prend celle du serveur si elle a avancé ;
//  - la copie locale a avancé (partie jouée hors ligne : rev > base) et le serveur n'a pas bougé depuis (rev serveur <= base) :
//    la locale gagne et part au serveur à la prochaine sauvegarde ;
//  - les deux ont avancé (jouée hors ligne ici et ailleurs) : la plus récente (savedAt) reste active, l'autre est mise de côté
//    (jamais supprimée, voir `backup`) et on prévient le joueur ;
//  - anciennes sauvegardes sans numéros : la plus récente gagne, comme avant.
// Après un choix, la copie retenue passe au serveur dès la sauvegarde suivante : les deux copies redeviennent identiques,
// il n'y a donc pas d'aller-retour.
export function choisirSauvegarde(L, C) {
  if (!L || !C) return { winner: L || C || null, loser: null, conflit: false };
  const rl = L.rev || 0, bl = L.base || 0, rc = C.rev || 0, newer = (L.savedAt || 0) >= (C.savedAt || 0) ? 'local' : 'cloud';
  const pick = w => ({ winner: w === 'local' ? L : C, loser: w === 'local' ? C : L, from: w, conflit: false });
  if (!rl || !rc) return pick(newer);                          // anciennes sauvegardes (ou une des deux sans numéro)
  if (rl <= bl) return rc > bl ? pick('cloud') : pick('local');   // locale = dernière synchro : le serveur a-t-il avancé ?
  if (rc <= bl) return pick('local');                          // locale a avancé, serveur inchangé
  return { ...pick(newer), conflit: true };                    // les deux ont avancé
}

export function createSaveManager({ adapters, getState, canSave = () => true, now = Date.now, backup = null }) {
  let busy = false;
  const mgr = {
    conflict: null,   // { kept: 'local' | 'cloud' } si le dernier chargement a trouvé deux versions différentes
    async load() {
      mgr.conflict = null;
      const read = async n => (await Promise.all(adapters.filter(a => (a.name === 'local') === (n === 'local')).map(a => a.read().catch(() => null)))).filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))[0] || null;
      const L = await read('local'), C = await read('cloud'), r = choisirSauvegarde(L, C);
      if (!r.winner) return migrate(null);
      const S = r.winner;
      if (r.from === 'cloud') S.base = S.rev || 0;           // reprise du serveur : copie synchronisée
      if (r.conflit) {
        mgr.conflict = { kept: r.from };
        S.rev = Math.max(L.rev || 0, C.rev || 0);
        try { backup && backup(r.loser, { from: r.from === 'local' ? 'cloud' : 'local', at: now() }); } catch { /* la mise de côté ne doit jamais bloquer le chargement */ }
      }
      return migrate(S);
    },
    // Renvoie { local:true, cloud:false… } ou null si ignoré (déjà en cours / pas démarré).
    async save() {
      if (busy || !canSave()) return null;
      busy = true;
      const S = getState();
      S.savedAt = now(); S.rev = (S.rev || 0) + 1;
      const res = {}, cloud = adapters.filter(a => a.name !== 'local'), locals = adapters.filter(a => a.name === 'local');
      const writeLocals = async () => { for (const a of locals) { try { res[a.name] = await a.write(S); } catch { res[a.name] = false; } } };
      await writeLocals();   // d'abord sur l'appareil (jamais retardé par un réseau lent), puis au serveur
      for (const a of cloud) { try { res[a.name] = await a.write(S); } catch { res[a.name] = false; } }
      if (cloud.length && cloud.every(a => res[a.name])) { S.base = S.rev; await writeLocals(); }   // le serveur a cette révision : copie synchronisée
      busy = false;
      return res;
    }
  };
  return mgr;
}

// 25/11 (demande de l'utilisateur) : tout le monde recommence. Une fois par repère, on efface sur l'appareil les
// sauvegardes et la liste des parties (le serveur efface les siennes de son côté, server/db.js RESET_EPOCH).
// Le nom du joueur et les réglages restent.
export const LOCAL_RESET = '2026-12-03-zero';   // 03/12 (l'utilisateur) : tout repart de zéro ;   // 01/12 (demande de l'utilisateur) : toutes les parties repartent de zéro
export function resetLocal(storage, epoch = LOCAL_RESET) {
  try {
    if (!storage || storage.getItem('ferme_reset') === epoch) return 0;
    const keys = []; for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k && (k === CFG.LSKEY || k.startsWith(CFG.LSKEY + ':') || k === 'ferme_parties' || k === 'ferme_parties_effacees' || k === 'ferme_profil' || k === 'ferme_profils' || k === 'ferme_famille')) keys.push(k); }
    for (const k of keys) storage.removeItem(k);
    storage.setItem('ferme_reset', epoch); return keys.length;
  } catch { return 0; }
}
