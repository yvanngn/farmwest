// 22/12 (l'utilisateur) : le pistage, appris par Ackbar (année 2). Chaque jour, quelques pistes dans la nature (même tirage pour
// tout le monde ce jour-là) : une suite de traces jusqu'à une trouvaille. Parfois la bête est encore là : on s'approche en marchant
// (courir près d'elle la fait fuir) → trouvaille rare. Jamais d'animal tué. Logique pure.
import { ANIMAUX, PISTES_PAR_JOUR, PAS, PRESENT, FUITE, PISTE_TXT as T } from '../data/pistage.js';
import { ITEMS } from '../data/items.js';
import { rng } from '../world/map.js';
import { casesLibres } from './fetes.js';
import { add } from './inventory.js';
import { gainPxp, XP } from './level.js';
import { fill } from '../data/messages.js';
import { pistageAppris } from './ackbar.js';
const jourN = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const etatPiste = S => { const d = jourN(S); if (!S.piste || S.piste.jour !== d) S.piste = { jour: d, faits: [], fui: [], carnet: (S.piste && S.piste.carnet) || {} }; return S.piste; };
const CACHE = new Map();
// Les pistes du jour : [{ id, animal, sc, pas: [[x, y]…], fin: [x, y], present }]
export function pistesDuJour(S) {
  if (!pistageAppris(S)) return [];
  const d = jourN(S); if (CACHE.has(d)) return CACHE.get(d);
  const r = rng(d * 6151 + 911), ids = Object.keys(ANIMAUX), out = [];
  for (let k = 0; k < PISTES_PAR_JOUR * 4 && out.length < PISTES_PAR_JOUR; k++) {
    const animal = ids[(r() * ids.length) | 0], A = ANIMAUX[animal], sc = A.zones[(r() * A.zones.length) | 0];
    if (out.some(p => p.sc === sc)) continue;   // une piste par lieu
    const C = casesLibres(sc); if (!C || C.length < 40) continue;
    const libre = new Set(C.map(([x, y]) => x + ',' + y)); let [x, y] = C[(r() * C.length) | 0]; const pas = [[x, y]];
    let dx = r() < .5 ? -1 : 1, dy = r() < .5 ? -1 : 1;
    for (let i = 0; i < PAS * 6 && pas.length < PAS; i++) {
      if (r() < .3) dx = r() < .5 ? -1 : 1; if (r() < .3) dy = r() < .5 ? -1 : 1;
      const nx = x + dx * 2, ny = y + (r() < .5 ? dy : 0) * 2; if (!libre.has(nx + ',' + ny)) { dx = -dx; dy = -dy; continue; }
      x = nx; y = ny; pas.push([x, y]);
    }
    if (pas.length < 4) continue;
    out.push({ id: d + ':' + out.length, animal, sc, pas: pas.slice(0, -1), fin: pas[pas.length - 1], present: r() < PRESENT });
  }
  CACHE.clear(); CACHE.set(d, out); return out;
}
const ici = S => pistesDuJour(S).filter(p => p.sc === S.scene && !etatPiste(S).faits.includes(p.id));
const bete = (S, p) => p.present && !etatPiste(S).fui.includes(p.id);
// Toucher la fin d'une piste : la trouvaille (rare si la bête est encore là et qu'on est tout près)
export function pisteAct(g, tx, ty) {
  const S = g.S, p = ici(S).find(o => Math.abs(o.fin[0] - tx) <= 1 && Math.abs(o.fin[1] - ty) <= 1); if (!p) return null;
  const E = etatPiste(S), A = ANIMAUX[p.animal]; E.faits.push(p.id); E.carnet[p.animal] = (E.carnet[p.animal] || 0) + 1;
  add(g, A.trouve, 1); gainPxp(g, XP.small * 3, 'pistage'); g.bus.emit('sfx', 'pickup');
  g.bus.emit('toast', fill(T.trouve, { objet: ITEMS[A.trouve].n }));
  if (bete(S, p)) { add(g, A.rare, 1); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(T.rare, { animal: A.n.toLowerCase(), objet: ITEMS[A.rare].n })); return 'pisteRare'; }
  return 'piste';
}
// Chaque 0,25 s : courir près d'une bête la fait fuir ; un mot quand on arrive dans un lieu avec une piste
export function pisteTick(g) {
  const S = g.S; if (!pistageAppris(S)) return null;
  if (!(S.tips && S.tips.pistage)) { (S.tips ||= {}).pistage = true; g.bus.emit('say', { name: S.name, color: '#ffdf8a', lines: T.premiere }); return 'premiere'; }
  const L = ici(S); if (!L.length) return null;
  if (g.pisteVu !== S.scene) { g.pisteVu = S.scene; const p = L[0]; g.bus.emit('toast', fill(bete(S, p) ? T.approche : T.trace, { animal: ANIMAUX[p.animal].n.toLowerCase() })); }
  const court = !!(g.player && g.player.running);
  for (const p of L) if (bete(S, p) && court && Math.hypot(S.x - p.fin[0] - .5, S.y - p.fin[1] - .5) < FUITE) { etatPiste(S).fui.push(p.id); g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(T.fuite, { animal: ANIMAUX[p.animal].n.toLowerCase() })); return 'fuite'; }
  return null;
}
// Décor : les traces, la trouvaille (✨) et la bête si elle est là
export function decorsPistage(S) {
  const out = [];
  for (const p of ici(S)) {
    for (const [x, y] of p.pas) out.push({ x: x + .5, y: y + .6, e: '🐾', petit: true, sol: true });
    out.push({ x: p.fin[0] + .5, y: p.fin[1] + .6, e: '✨', petit: true });
    if (bete(S, p)) out.push({ x: p.fin[0] + 1.6, y: p.fin[1] + .4, e: ANIMAUX[p.animal].e, moyen: true });
  }
  return out;
}
