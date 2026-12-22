// 19/12 : les histoires de Luna et de Franck (data/lunafranck.js). État : S.luna = { fait, vu, cmd: [[id, jour]] }, S.franck = { fait, vu, indice, papier }.
import { SCENES } from '../world/scenes.js';
import { LUNA_ETAPES, FRANCK_ETAPES, LF_TXT, TELEGRAPHE, RDV, LUNA_NEUVE } from '../data/lunafranck.js';
import { ITEMS } from '../data/items.js';
import { CFG } from '../config.js';
import { TOWN_B } from '../world/scenes.js';
import { isSolid } from '../world/map.js';
const jour = S => ((S.year || 1) - 1) * 4 * CFG.MONTH_DAYS + (S.season || 0) * CFG.MONTH_DAYS + (S.day || 1);   // comme dayIndex (time.js), sans l'importer
const sem = S => (jour(S) - 1) % 7;
const st = (S, k) => (S[k] ||= { fait: {}, vu: {} });
const jourRdv = () => CFG.WEEKDAYS[RDV.jour].toLowerCase();
const fl = l => l.map(t => t.replace('{jour}', jourRdv()));
import { livre } from './histoire.js';   // 22/12 : livraisons en plusieurs fois
const prend = (S, d) => { for (const [k, n] of Object.entries(d)) { S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; } };
// Une étape de cœurs : demande puis fin (s'il faut un objet), ou une scène simple
function etape(g, say, coeurs, E, L, extraOk = () => true) {
  const S = g.S, e = L.find(x => coeurs >= x.h && !E.fait[x.id]); if (!e || !extraOk(e)) return null;
  const ok = !e.demande || (E.vu[e.id] && livre(g, E, e));   // 22/12 : en plusieurs fois
  if (ok && (E.vu[e.id] || !e.demande)) { E.fait[e.id] = 1; say(fl(e.demande ? e.fin : e.lignes), { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return e.id; }
  if (!E.vu[e.id]) { E.vu[e.id] = 1; say(fl(e.lignes), { title: '💞 ' + e.titre }); return e.id; }
  return null;
}
export function lunaTalk(g, say, coeurs) {
  const E = st(g.S, 'luna'), k = etape(g, say, coeurs, E, LUNA_ETAPES); if (k === 'message') st(g.S, 'franck').indice = 1; return !!k;
}
// Franck : l'étape « Celui qui tient Franck » attend le papier trouvé au rendez-vous
export function franckTalk(g, say, coeurs) {
  const F = st(g.S, 'franck'), k = etape(g, say, coeurs, F, FRANCK_ETAPES, e => e.id !== 'manu' || F.papier); if (k === 'rendezvous') F.indice = 1; return !!k;
}
export const telegrapheOk = S => !!(S.luna && S.luna.fait && S.luna.fait.repare);
export function telegrapheTalk(g, say) {
  const S = g.S; say([LF_TXT.quoi], { choices: [...TELEGRAPHE.map(([id, p]) => `${ITEMS[id].i} ${ITEMS[id].n} — ${p} $`), 'Rien.'], onChoose: i => { const c = TELEGRAPHE[i]; if (!c) return;
    if ((S.money || 0) < c[1]) { say([LF_TXT.pasAssez]); return; } S.money -= c[1]; (st(S, 'luna').cmd ||= []).push([c[0], jour(S) + 1]); say([LF_TXT.envoye]); } });
}
// Livraison du matin, et le papier du rendez-vous (derrière la banque, le soir du jour dit, une fois l'indice reçu)
let SPOT = null;
export function rdvSpot() {
  if (SPOT) return SPOT; const b = TOWN_B.B, S0 = { scene: 'town', objs: {} }, libre = (x, y) => !isSolid(S0, x, y);
  const x0 = Math.round(b.x + b.w / 2), y0 = b.y - 1;   // (TOWN_B est déjà à l'échelle doublée)
  for (let r = 0; r < 10; r++) for (let dx = -r; dx <= r; dx++) for (const y of [y0 - r, y0]) if (libre(x0 + dx, y)) return (SPOT = { scene: 'town', x: x0 + dx, y });
  return (SPOT = { scene: 'town', x: x0, y: y0 });
}
export const rdvIci = S => { const F = S.franck; return !!(F && F.indice && !F.papier && S.scene === 'town' && sem(S) === RDV.jour && S.minute >= RDV.de && S.minute < RDV.a); };
export function lunaFranckTick(g) {
  const S = g.S, L = S.luna;
  if (g.npcs) lunaPlace(g.npcs.luna, S);   // 19/12 (soir) : sa place de jour devant sa maison neuve
  if (L && L.cmd && L.cmd.length) { const pret = L.cmd.filter(c => c[1] <= jour(S)); if (pret.length) { L.cmd = L.cmd.filter(c => c[1] > jour(S));
    for (const [id] of pret) { S.inv[id] = (S.inv[id] || 0) + 1; g.bus.emit('toast', LF_TXT.arrive.replace('{objet}', ITEMS[id].n)); } } }
  if (rdvIci(S)) { const p = rdvSpot(); if (Math.hypot(p.x + .5 - S.x, p.y + .6 - S.y) < 1.4) { S.franck.papier = 1; g.bus.emit('sfx', 'collect'); g.bus.emit('toast', LF_TXT.papier); return 'papier'; } }
  return null;
}
// 19/12 (soir) : le déménagement de Luna, une fois sa maison bâtie
export const lunaDemenagee = S => !!(S.luna && S.luna.fait && S.luna.fait.maison);
export function lunaPorte(S, sc, tx, ty, d) {   // la porte à prendre (ou null) ; 'vide' pour l'ancienne maison
  if (!lunaDemenagee(S)) return d;
  if (sc === 'quartier' && d && d.to === 'luna') return 'vide';
  if (sc === 'quartier' && tx === LUNA_NEUVE.porte.x && ty === LUNA_NEUVE.porte.y) return { x: tx, y: ty, to: 'luna', spawn: { ...SCENES.quartier.doors.find(o => o.to === 'luna').spawn } };
  if (sc === 'luna' && d && d.to === 'quartier') return { ...d, spawn: { ...LUNA_NEUVE.devant } };
  return d;
}
export function lunaPlace(n, S) { if (n && lunaDemenagee(S)) n.day = { ...LUNA_NEUVE.jour }; }
export const franckAllie = S => !!(S.franck && S.franck.fait && S.franck.fait.allie);
