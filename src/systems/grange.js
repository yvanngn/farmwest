// La grange de la maison : un ensemble de tunnels. On y trouve les outils de départ
// (faucille derrière des planches, pelle derrière un éboulis ; la hache et la pioche sont dehors, voir data/repairs.js).
// Un grand éboulement ferme la suite des tunnels (à découvrir plus tard).
import { tileAt, agT } from '../world/scenes.js';
// 14/12 : grange doublée (comme les autres intérieurs) : chaque case du plan d'origine fait 2 × 2 ; outils et cases cassées restent
// repérés par leur case d'ORIGINE (les vieilles sauvegardes n'ont rien à changer) ; og() ramène une case doublée à son origine.
export const og = (x, y) => [x < 1 ? x : Math.floor((x - 1) / 2) + 1, y < 2 ? y : Math.floor((y - 2) / 2) + 2];
import { hasTool } from './skills.js';
import { debut2 } from './rythme.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const PICKUPS = [
  { ox: 12, oy: 3, tool: 'sickle', n: 'la faucille', i: '🔪' },
  { ox: 18, oy: 9, tool: 'shovel', n: 'la pelle', i: '🪏' }
];
// p = planches (hache), r = éboulis (pioche)
export const BREAK_TOOL = { p: 'axe', r: 'pick' };

for (const p of PICKUPS) { const c = agT('grange', p.ox, p.oy); p.x = c.x; p.y = c.y; }   // dessin : coin haut-gauche du bloc
export function grangeState(S) { return (S.grange ||= { found: [], broken: [] }); }
export const isBroken = (S, x, y) => !!(S.grange && S.grange.broken.includes(og(x, y).join(',')));
export const pickupAt = (S, x, y) => { const [a, b] = og(x, y); return PICKUPS.find(p => p.ox === a && p.oy === b && !grangeState(S).found.includes(p.tool) && !(p.tool === 'sickle' && debut2(S))) || null; };   // 18/12 : la faucille arrive avec le premier blé mûr (debut.js)

export function takePickup(g, p) {
  const S = g.S;
  grangeState(S).found.push(p.tool);
  if (hasTool(S, p.tool)) { g.bus.emit('toast', fill(MSG.grange.deja, { valeur: p.n })); return null; }   // jamais deux fois le même outil
  S.tools = { ...S.tools, [p.tool]: Math.max(1, S.tools[p.tool] || 0) };
  S.sel = p.tool;
  g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.grange.trouve, { valeur: p.n, valeur2: p.i })); g.bus.emit('inv');
  return p.tool;
}

// Action sur une case des tunnels : ramasser, casser planches / éboulis, buter sur l'éboulement.
export function grangeAction(g, tx, ty) {
  const S = g.S, p = pickupAt(S, tx, ty);
  if (p) return takePickup(g, p);
  const t = tileAt('grange', tx, ty);
  if (BREAK_TOOL[t] && !isBroken(S, tx, ty)) {
    const tool = BREAK_TOOL[t];
    if (!hasTool(S, tool)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', t === 'p' ? 'Des planches clouées… il faudrait une hache.' : 'Un éboulis bloque le passage… il faudrait une pioche.'); return 'blocked'; }
    grangeState(S).broken.push(og(tx, ty).join(','));
    g.bus.emit('swing', tool); g.bus.emit('sfx', 'break');
    g.bus.emit('toast', t === 'p' ? 'Les planches cèdent !' : "L'éboulis s'effondre, le passage est libre !");
    return 'break';
  }
  if (t === 'E') { g.bus.emit('toast', MSG.grange.tunnelContinueDerriere); return 'collapse'; }
  return 'none';
}

// Ramassage automatique quand on marche sur un outil.
export function autoPickup(g) {
  const S = g.S;
  if (S.scene !== 'grange') return null;
  const p = pickupAt(S, Math.floor(S.x), Math.floor(S.y - .2));
  return p ? takePickup(g, p) : null;
}
