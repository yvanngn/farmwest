// Parties : solo ou multijoueur (créée avec un code, rejointe avec ce code). Une sauvegarde par joueur et par partie.
// Index local des parties de cet appareil (pour « Continuer », même hors ligne).

export const IDX = 'ferme_parties';
export function readIndex(storage) { try { return JSON.parse(storage.getItem(IDX)) || []; } catch { return []; } }
export function upsertIndex(storage, game, at = Date.now()) {
  const list = [{ ...game, at }, ...readIndex(storage).filter(x => x.id !== game.id)];
  try { storage.setItem(IDX, JSON.stringify(list.slice(0, 20))); } catch { /* stockage plein ou bloqué */ }
  return list;
}
// Fusionne les parties connues ici et celles du compte en ligne, la plus récente d'abord.
export function mergeGames(local, online) {
  const by = {};
  for (const x of local) by[x.id] = { ...x };
  for (const o of online) by[o.id] = { ...(by[o.id] || {}), ...o, at: Math.max(by[o.id]?.at || 0, o.at || 0) };
  return Object.values(by).sort((a, b) => (b.at || 0) - (a.at || 0));
}
// « 7k2q », « ferme 7K2Q », « FERME-7K2Q » → « FERME-7K2Q »
export function normCode(s) {
  const t = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^FERME/, '');
  return t ? 'FERME-' + t : '';
}
export const gameLabel = x => x.mode === 'multi' ? `👥 Partie à plusieurs · ${x.code || '?'}${x.players ? ` (${x.players} joueur${x.players > 1 ? 's' : ''})` : ''}` : '🧑‍🌾 Partie solo' + (x.name ? ' · ' + x.name : '');
export const localGame = (now = Date.now()) => ({ id: 'solo-' + now.toString(36), code: null, mode: 'solo', lot: 0, offline: true });

// 25/11 : parties gérées par le serveur de jeu (src/net/server.js) ; il renvoie déjà { id, code, mode, lot, players, at }.
export async function createOnlineGame(api, mode, name) { return api.req('create_game', { mode, name }); }
export async function joinOnlineGame(api, code, name) { return api.req('join_game', { code: normCode(code), name }); }
export async function myOnlineGames(api) { try { return await api.req('my_games'); } catch { return []; } }
// 26/11 : les parties à plusieurs qu'on peut rejoindre (pas pleines).
export async function listOnlineGames(api) { try { return await api.req('list_games'); } catch { return []; } }
export const openGameLabel = x => `👥 Partie de ${x.host || '?'}${x.mine ? ' (déjà la tienne)' : ''} · ${x.code || '?'} · ${x.players}/${x.max} joueur${x.players > 1 ? 's' : ''}`;

// Lot 8 : texte de la validation, pour toute suppression de partie (solo ou à plusieurs).
export const deleteQuestion = gm => gm && gm.mode === 'multi'
  ? { q: 'Supprimer cette partie ?', note: 'Partie à plusieurs : si tu l’as créée, elle disparaît pour tout le monde ; sinon, tu la quittes et ta ferme est effacée.' }
  : { q: 'Supprimer cette partie ?', note: 'Ta ferme et sa sauvegarde seront effacées pour de bon.' };
// Effacer une partie (solo ou à plusieurs) : sa sauvegarde locale, sa ligne dans l'index et, en ligne, la partie elle-même.
export function removeFromIndex(storage, id) {
  const list = readIndex(storage).filter(x => x.id !== id);
  try { storage.setItem(IDX, JSON.stringify(list)); } catch { /* rien */ }
  return list;
}
// Parties effacées sur cet appareil : on les retient pour qu'elles ne reviennent pas au rechargement, même si la base
// en ligne ne les a pas supprimées (ancienne fonction SQL, réseau coupé, partie à plusieurs dont on n'est pas le créateur).
export const TOMB = 'ferme_parties_effacees';
export function readTomb(storage) { try { return new Set(JSON.parse(storage.getItem(TOMB)) || []); } catch { return new Set(); } }
export function buryGame(storage, id) { const t = readTomb(storage); t.add(id); try { storage.setItem(TOMB, JSON.stringify([...t].slice(-200))); } catch { /* rien */ } return t; }
export function unburyGame(storage, id) { const t = readTomb(storage); if (t.delete(id)) try { storage.setItem(TOMB, JSON.stringify([...t])); } catch { /* rien */ } return t; }
export const visibleGames = (list, tomb) => list.filter(x => !tomb.has(x.id));
export async function deleteOnlineGame(api, id) { await api.req('delete_game', { game: id }); return true; }
