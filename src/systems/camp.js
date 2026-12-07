import { bedWait } from './netclock.js';
import { feteDue, feteDone, introDone } from './fete.js';
import { FETE } from '../data/npcs.js';
// Campement du début : la tente se pose à côté de la cabane ; y dormir ne rend que 50 % de l'énergie
// (le temps de rebâtir la maison et d'y construire un lit). On peut la replier pour la revendre plus tard.
import { CFG } from '../config.js';
import { inRect, isPath, isSolid, key, HOUSE } from '../world/map.js';
import { add } from './inventory.js';
import { useQuick } from './player.js';
import { newDay, nightTransition } from './time.js';
import { MSG } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const TENT_ZONE = { x0: HOUSE.x0 - 4, y0: HOUSE.y1 + 1, x1: HOUSE.x1 + 4, y1: HOUSE.y1 + 7 };   // 07/12 (l'utilisateur) : suit la cabane (elle a changé de place) : devant elle et sur ses côtés   // « à côté de la maison »
export const TENT_ENERGY = 1;   // 16/11 : dormir rend 100 % de l'énergie (demande de l'utilisateur)

export function canPitch(S, x, y) {
  return (S.scene || 'farm') === 'farm' && !S.tent && inRect(x, y, TENT_ZONE.x0, TENT_ZONE.y0, TENT_ZONE.x1, TENT_ZONE.y1)
    && !isPath(x, y) && !isSolid(S, x, y) && !(S.tilled && S.tilled[key(x, y)]) && !(S.plots && S.plots[key(x, y)]);
}
export function pitchTent(g, x, y) {
  const S = g.S;
  if (!(S.inv.tent > 0)) return false;
  if (!canPitch(S, x, y)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.camp.poseTenteSur); return false; }
  add(g, 'tent', -1); S.tent = { x, y };
  if (S.sel === 'tent') S.sel = 'hand';
  g.bus.emit('sfx', 'collect'); g.bus.emit('toast', MSG.camp.tenteMonteePourras);
  return true;
}
export const tentAt = (S, x, y) => !!(S.tent && (S.scene || 'farm') === 'farm' && S.tent.x === x && S.tent.y === y);

export function foldTent(g) {
  const S = g.S;
  if (!S.tent) return false;
  S.tent = null; add(g, 'tent', 1);
  g.bus.emit('sfx', 'collect'); g.bus.emit('toast', MSG.camp.tenteReplieeDans);
  return true;
}

// Dormir sous la tente : nouvelle journée, mais seulement 50 % d'énergie.
export function sleepTent(g) {
  const S = g.S;
  if (feteDue(S)) { g.bus.emit('say', { name: S.name, color: '#ffdf8a', lines: FETE.sleep }); return false; }   // 22/11 : d'abord se présenter au Maire
  if (g.netClock && !g.clockNight) return bedWait(g, () => sleepTent(g));   // 03/12 (lot 2) : à plusieurs, on attend que tous soient au lit
  const t = S.tent, from = S.energy;
  newDay(g, true);
  S.energy = Math.round(S.maxE * TENT_ENERGY); S.hp = S.maxHp;   // 27/11 (lot 1, [21]) : toute la vie aussi
  nightTransition(g, from);   // lot 8
  ((S.quests ||= {}).debut ||= {}).dormi = true;
  S.x = t.x + .5; S.y = t.y + 1.6; S.scene = 'farm';
  g.bus.emit('sfx', 'sleep'); g.bus.emit('toast', MSG.camp.nuitSousTente);
  return true;
}

// Toucher la tente : dormir, la replier ou rien.
export function useTent(g) {
  g.bus.emit('say', { name: g.S.name, color: '#ffdf8a', lines: ['Ma tente. Pas très confortable, mais ça dépanne.'],
    choices: ['Dormir', 'Replier la tente', 'Rien.'],
    onChoose: i => { if (i === 0) sleepTent(g); else if (i === 1) foldTent(g); } });
  return true;
}

// Déployer la tente depuis le sac (tuto de l'inventaire) : sur la case libre la plus proche, à côté de la cabane.
// 27/11 (lot 1, [16]) : un objet touché dans la barre du bas ; la tente se déploie tout de suite (près de la cabane, sinon un message le dit).
// Ici et pas dans player.js : player.js est chargé avant camp.js (import circulaire).
export function useQuickItem(g, id) { if (id === 'tent' && g.S.inv.tent > 0) return deployTent(g) ? 'tent' : 'none'; return useQuick(g, id); }
export function deployTent(g) {
  const S = g.S;
  if (!(S.inv.tent > 0)) return false;
  let best = null;
  for (let y = TENT_ZONE.y0; y <= TENT_ZONE.y1; y++) for (let x = TENT_ZONE.x0; x <= TENT_ZONE.x1; x++) {
    const d = Math.hypot(x + .5 - S.x, y + .5 - S.y);
    if (canPitch(S, x, y) && d > 1 && (!best || d < best.d)) best = { x, y, d };
  }
  if (!best || best.d > 5) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.camp.justeCoteCabane); return false; }
  return pitchTent(g, best.x, best.y);
}

// À 18h, la première fois : on explique la nuit, la tente et la clinique.
export const NIGHT_TIP = [
  '🌙 Il est 18h : la nuit tombe.',
  'Dors sous ta tente pour récupérer ton énergie (touche la tente → Dormir).',
  "Si tu ne dors pas, tu ne récupères rien le lendemain. Et si tu n'es pas couché(e) à 1h, ou si ton énergie tombe à 0, tu t'effondres : réveil à la clinique, avec des frais !"
];
export function nightTip(g) {
  const S = g.S, q = ((S.quests ||= {}).debut ||= {});
  if (q.nuit || S.minute < CFG.SLEEP_FROM || q.dormi || (introDone(S) && !feteDone(S))) return false;   // 22/11 : après la fête d'accueil seulement (sinon il conseille de dormir alors qu'on est attendu au ranch)
  q.nuit = true;
  g.bus.emit('say', { name: 'Conseil', color: '#ffdf8a', lines: NIGHT_TIP });
  return true;
}
