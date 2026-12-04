// Lot 12 : Rouky, le vieux pêcheur, et son chien Rox (cabane du pêcheur, ancienne station balnéaire).
// Quête principale débloquée en allant le voir : trouver un os pour Rox → Rouky donne une canne à pêche sommaire. Logique pure.
import { add } from './inventory.js';
import { MSG, fill } from '../data/messages.js';
import { FISH } from '../data/fish.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const ROD_BASIC = 1;   // canne sommaire : plus lente, moins de poissons (améliorable plus tard)
const Q = S => ((S.quests ||= {}).rouky ||= {});
export const roukyMet = S => !!(S.quests && S.quests.rouky && S.quests.rouky.met);
export const hasRod = S => !!(S.tools && S.tools.rod);

// Rox est couché à côté de son maître (dehors le jour, dans la cabane le soir).
// 25/11 (l'utilisateur) : pendant la fête, Rox reste au pied de la scène (Rouky joue du banjo dessus).
export const ROX_FETE = { x: 27.2, y: 7.6 };
export const roxPos = n => !(n && n.scene && n.scene !== 'none') ? null : n.scene === 'ranch' ? { scene: 'ranch', ...ROX_FETE }   // (Rouky ne va au ranch que pour la fête)
   : { scene: n.scene, x: n.x + 1.1, y: n.y + .3 };
export function roxAt(g, x, y) {
  const p = roxPos(g.npcs.rouky);
  return !!p && p.scene === (g.S.scene || 'farm') && Math.floor(p.x) === x && Math.floor(p.y) === y;
}

// Donner l'os à Rox : Rouky donne la canne (une seule fois).
export function giveBone(g) {
  const S = g.S, n = g.npcs.rouky;
  if (!roukyMet(S) || hasRod(S) || !(S.inv.bone > 0)) return false;
  add(g, 'bone', -1);
  S.tools = { ...S.tools, rod: ROD_BASIC }; S.rodFound = true; S.sel = 'rod'; Q(S).bone = true;
  g.bus.emit('sfx', 'levelup');
  if (n) g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines: n.rod });
  g.bus.emit('toast', MSG.rouky.recuUneCanne); g.bus.emit('inv');
  return true;
}

// Toucher Rox : il prend l'os s'il y en a un, sinon il remue la queue.
export function petRox(g) {
  if (giveBone(g)) return 'bone';
  g.bus.emit('sfx', 'ui');
  g.bus.emit('toast', roukyMet(g.S) && !hasRod(g.S) ? '🐕 Rox renifle tes poches… Il cherche un os.' : '🐕 Rox remue la queue.');
  return 'rox';
}

// Parler à Rouky : la première fois, il se présente et la quête commence ; ensuite, il rappelle l'os ou le prend.
export function roukyTalk(g, n) {
  const S = g.S, say = lines => g.bus.emit('say', { name: n.name, color: n.color, voice: n.voice, lines });
  if (!roukyMet(S) && !(S.mail && S.mail.roukyRead)) return false;   // 25/11 : avant sa lettre (niveau 4), simple discussion
  if (!roukyMet(S)) { Q(S).met = true; say(n.intro); g.bus.emit('toast', MSG.rouky.nouvelleQuetePrincipale); return true; }
  if (hasRod(S)) return false;   // discussion normale
  if (S.inv.bone > 0) return giveBone(g);
  say(n.need); return true;
}

// 04/12 (demande de l'utilisateur) : la longue quête de Rouky : lui apporter un poisson de chaque sorte (série 1). Chaque
// nouvelle sorte donnée (une fois par sorte) : une petite pochette surprise (30 $). Les poissons ajoutés plus tard auront
// une autre série, donc une autre quête du même genre.
export const SERIE_ROUKY = 1;
export const poissonsSerie = (serie = SERIE_ROUKY) => FISH.filter(f => f.serie === serie);
export const roukyDonnes = S => (Q(S).poissons ||= []);
export const sujetPoissons = (S, id) => id === 'rouky' && hasRod(S) ? { t: MSG.rouky.sujetPoissons, poissons: true } : null;
export function donnerPoissons(g, say) {
  const S = g.S, faits = roukyDonnes(S), serie = poissonsSerie();
  const neufs = serie.filter(f => !faits.includes(f.id) && (S.inv[f.id] || 0) > 0);
  for (const f of neufs) { add(g, f.id, -1); faits.push(f.id); add(g, 'petite_pochette', 1); }
  const lignes = neufs.length
    ? [fill(MSG.rouky.merciPoissons, { liste: neufs.map(f => f.i + ' ' + f.n).join(', '), n: neufs.length })]
    : [MSG.rouky.rienDeNeuf];
  lignes.push(faits.length >= serie.length ? MSG.rouky.collectionFinie : fill(MSG.rouky.ouEnEst, { n: faits.length, total: serie.length }));
  if (neufs.length) { g.bus.emit('sfx', 'levelup'); g.bus.emit('inv'); }
  say(lignes);
  return neufs.length;
}
