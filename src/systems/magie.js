import { bonusMp } from './combatlvl.js';
// 14/12 (demande de l'utilisateur) : la magie. Merlin (sa tour au pied de la montagne) écrit au niveau 8 ; il demande les composants
// de trois boss de la Caverne sombre ; il en fait une potion qui donne la magie : barre de mana (qui remonte doucement) et 4 sorts
// en combat (battle.js). La magie ouvre aussi la porte scellée de la montagne, vers les mines et leur dragon. Logique pure.
import { MERLIN_QUETE, MERLIN_ATTENTE, MERLIN_POTION, MERLIN_APRES, COMPOS, MANA, MAGIE_TEXTES } from '../data/magie.js';
import { ITEMS } from '../data/items.js';
import { add, has } from './inventory.js';
import { fill } from '../data/messages.js';

export const aMagie = S => !!(S.magie && S.magie.on);
export const manaDe = S => (S.magie && S.magie.mana) || 0;
export const merlinQ = S => ((S.quests ||= {}).magie ||= {});
export const composManquants = S => Object.keys(COMPOS).filter(id => !has(S, id));

// Le mana remonte d'un point toutes les MANA.minParPoint minutes de jeu (appelé à chaque minute de jeu).
export function manaTick(S) {
  if (!aMagie(S)) return false;
  const m = S.magie; m.acc = (m.acc || 0) + 1;
  if (m.acc >= MANA.minParPoint) { m.acc = 0; if (m.mana < (m.max || MANA.max)) { m.mana++; return true; } }
  return false;
}

// Parler à Merlin : la demande, puis les composants rapportés (la potion), puis ses conseils.
export function merlinTalk(g, n) {
  const S = g.S, q = merlinQ(S), say = lines => g.bus.emit('say', { name: n.name, title: n.title, color: n.color, voice: n.voice, lines });
  if (aMagie(S)) { say([MERLIN_APRES[(S.day || 1) % MERLIN_APRES.length]]); return 'apres'; }
  if (!(S.mail && S.mail.merlinRead)) return false;   // avant sa lettre : conversation ordinaire
  if (!q.demande) { q.demande = true; say(MERLIN_QUETE); return 'demande'; }
  const reste = composManquants(S);
  if (reste.length) { say([fill(MERLIN_ATTENTE, { reste: reste.map(id => ITEMS[id].n).join(', ') })]); return 'attente'; }
  for (const id of Object.keys(COMPOS)) add(g, id, -1);
  S.magie = { on: true, mana: MANA.max + bonusMp(S), max: MANA.max + bonusMp(S), acc: 0 };   /* 24/12 : + niveau de combat */ q.potion = true;
  g.bus.emit('sfx', 'levelup'); say(MERLIN_POTION); g.bus.emit('inv');
  return 'potion';
}

// La porte scellée de la montagne (vers les mines)
export function porteMines(g) {
  const S = g.S;
  if (!aMagie(S)) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MAGIE_TEXTES.porteScellee); return false; }
  const q = merlinQ(S); if (!q.porte) { q.porte = true; g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', MAGIE_TEXTES.porteOuverte); }
  return true;
}
