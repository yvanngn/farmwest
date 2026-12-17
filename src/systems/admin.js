import { placeChariot } from './chariots.js';
import { CHARIOT_ZONES } from '../data/chariots.js';
// Mode test (admin) : réservé à Yvan pour tester. Pas dans la sauvegarde : activé sur l'appareil (réglages ⚙ + code).
// Effets : tous les outils, tous les passages ouverts, déplacement ×3, un appui ferme toute une discussion.
import { TOOLS } from '../data/items.js';
import { SCENES } from '../world/scenes.js';
import { isSolid } from '../world/map.js';
import { LEVELS, levelOf, MAX_LEVEL, LEVEL_CAP } from './level.js';
// 25/11 (demande de l'utilisateur) : le mode test et son menu (téléportation, argent, niveau, heure…) sont réservés au
// joueur « Yvan » (même nom que sur le serveur : majuscules, accents et espaces ne comptent pas), avec le code en plus.
export const ADMIN_NAME = 'yvan';
// 27/11 (demande de l'utilisateur) : plus lié au nom du joueur. On tape « yvan » dans Réglages → Mode god, sur n'importe quel compte, et on peut l'enlever aussi vite.
export const isTester = S => true;
export const ADMIN = { on: false };
export const ADMIN_CODE = ADMIN_NAME;
export const ADMIN_SPEED = 3;
export const checkCode = c => String(c || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim() === ADMIN_CODE;
export function setAdmin(g, on) {
  ADMIN.on = !!on;
  if (on) { const t = { ...g.S.tools }; for (const o of TOOLS) if (o.id !== 'hand') t[o.id] = 1; g.S.tools = t; }
  g.bus.emit('admin', ADMIN.on);
}
export const seaOpen = S => true;   // 16/11 : la plage est ouverte à tous (demande de l'utilisateur)

// ---------------------------------------------------------------- menu de test (25/11)
// Où apparaître dans une zone : là où l'on arrive en passant une porte qui y mène ; sinon la case libre la plus proche
// du milieu.
export function spawnIn(S, scene) {
  for (const id in SCENES) for (const d of SCENES[id].doors || []) if (d.to === scene && d.spawn && !isSolid({ ...S, scene }, Math.floor(d.spawn.x), Math.floor(d.spawn.y))) return { x: d.spawn.x, y: d.spawn.y };
  const Z = SCENES[scene] || {}, W = Z.W || 48, H = Z.H || 36, cx = W >> 1, cy = H >> 1;
  for (let r = 0; r < Math.max(W, H); r++) for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++)
    if (x >= 0 && y >= 0 && x < W && y < H && !isSolid({ ...S, scene }, x, y)) return { x: x + .5, y: y + .8 };
  return { x: cx + .5, y: cy + .5 };
}
export const CHEATS = {
  money: g => { g.S.money += 1000; return '💰 +1000 $'; },
  full: g => { g.S.energy = g.S.maxE; g.S.hp = g.S.maxHp; return '⚡❤️ Énergie et vie au maximum'; },
  level: g => { const S = g.S, n = levelOf(S.pxp || 0); if (n >= Math.min(MAX_LEVEL, LEVEL_CAP)) return 'Niveau maximum déjà atteint'; S.pxp = LEVELS[n + 1]; g.bus.emit('inv'); return `⭐ Niveau ${n + 2}`; },
  wood: g => { g.S.inv.wood = (g.S.inv.wood || 0) + 100; g.S.inv.stone = (g.S.inv.stone || 0) + 100; g.bus.emit('inv'); return '🪵🪨 +100 bois, +100 pierres'; },
  chariot: g => { const S = g.S, sc = CHARIOT_ZONES.includes(S.scene) ? S.scene : 'route_ville'; return placeChariot(g, sc) ? '🛞 Chariot cassé posé : ' + (sc === S.scene ? 'dans cette zone' : 'route du centre-ville') : 'Pas de place'; },   // 17/12
  hour: g => { g.S.minute = Math.min(1500, g.S.minute + 60); return '⏩ +1 heure'; },
  morning: g => { g.S.minute = 480; return '🌅 8 h'; },
  evening: g => { g.S.minute = 1200; return '🌙 20 h'; }
};
// 04/12 (chantier 5, I10) : « partie rapide » pour tester la fin du jeu : sauter au jour N avec tout débloqué (niveau 10,
// tous les outils, argent, bois et pierres, passages de la forêt ouverts, cabane et grange retapées). La partie d'avant est
// mise de côté par l'interface (⚙ → Version de secours) : on la retrouve d'un toucher.
export function partieRapide(g, jour = 60) {
  if (!ADMIN.on || !isTester(g.S)) return null;
  const S = g.S, j = Math.max(1, Math.min(480, jour | 0));
  S.year = 1 + Math.floor((j - 1) / 120); S.season = Math.floor(((j - 1) % 120) / 30); S.day = 1 + ((j - 1) % 30); S.minute = 480;
  S.pxp = LEVELS[Math.min(MAX_LEVEL, LEVEL_CAP)]; S.money = (S.money || 0) + 20000;
  S.tools = { ...(S.tools || {}) }; for (const t of ['axe', 'pick', 'shovel', 'sickle', 'hammer', 'knife', 'rod', 'sword']) S.tools[t] = Math.max(1, S.tools[t] || 0);
  S.inv = { ...(S.inv || {}) }; S.inv.wood = (S.inv.wood || 0) + 999; S.inv.stone = (S.inv.stone || 0) + 999;
  S.flags = { ...(S.flags || {}), foretTree: true, gforetTree: true };
  S.repair = { ...(S.repair || {}) }; for (const b of ['house', 'grange']) S.repair[b] = { wood: 9999, stone: 9999 };   // (réparés : isRepaired)
  S.energy = S.maxE = Math.max(S.maxE || 100, 120); S.hp = S.maxHp;
  g.bus.emit('inv'); return `⏩ Jour ${j}, niveau ${Math.min(MAX_LEVEL, LEVEL_CAP)}, tout débloqué`;
}
export function cheat(g, id) { if (!ADMIN.on || !isTester(g.S) || !CHEATS[id]) return null; return CHEATS[id](g); }
export function teleport(g, scene, enter) {
  if (!ADMIN.on || !isTester(g.S) || !SCENES[scene]) return false;
  enter(g, scene, spawnIn(g.S, scene)); return true;
}
