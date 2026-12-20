// 20/12 : l'histoire de Myst (data/myst.js). État : S.myst = { fait, vu, trouves }. Le cabinet (10 cœurs) reste dans veto.js.
import { MYST_ETAPES, MYST_ANIMAUX, MYST_TXT, FLASH_CORVEES, FLASH_GENS, FLASH_TXT } from '../data/myst.js';
let enterScene = () => {}; export const setEnterScene = f => { enterScene = f; };   // fourni par actions.js (évite une boucle d'import)
import { isSolid } from '../world/map.js';
const st = S => (S.myst ||= { fait: {}, vu: {}, trouves: [] });
const place = {};   // case libre la plus proche du point voulu, calculée une fois
function spot(a) { if (place[a.id]) return place[a.id]; const S0 = { scene: a.sc, objs: {} };
  for (let r = 0; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!isSolid(S0, a.x + dx, a.y + dy)) return (place[a.id] = { x: a.x + dx, y: a.y + dy });
  return (place[a.id] = { x: a.x, y: a.y }); }
export const animauxIci = S => { const M = S.myst; if (!M || !M.vu.animaux || M.fait.animaux) return [];
  return MYST_ANIMAUX.filter(a => a.sc === S.scene && !M.trouves.includes(a.id)).map(a => ({ ...a, ...spot(a) })); };
export function mystTick(g) {
  const S = g.S; for (const a of animauxIci(S)) if (Math.hypot(a.x + .5 - S.x, a.y + .6 - S.y) < 1.2) {
    const M = st(S); M.trouves.push(a.id); g.bus.emit('sfx', 'collect');
    g.bus.emit('toast', M.trouves.length >= MYST_ANIMAUX.length ? MYST_TXT.tous : MYST_TXT.trouve.replace('{n}', M.trouves.length)); return a.id; }
  return null;
}
const pret = (S, M, e) => e.id === 'animaux' ? M.trouves.length >= MYST_ANIMAUX.length : !e.demande || Object.entries(e.demande).every(([k, n]) => (S.inv[k] || 0) >= n);
export function mystTalk(g, say, coeurs) {
  const S = g.S, M = st(S), e = MYST_ETAPES.find(x => coeurs >= x.h && !M.fait[x.id]); if (!e) return false;
  if (e.flash && !M.vu[e.id]) { M.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre, onEnd: () => flashDebut(g) }); return true; }
  if (e.flash && !M.flashFini) return false;
  if (!M.vu[e.id]) { M.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre }); if (!e.fin) M.fait[e.id] = 1; return true; }
  if (!pret(S, M, e)) return false;
  if (e.demande) for (const [k, n] of Object.entries(e.demande)) { S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; }
  M.fait[e.id] = 1; say(e.fin, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true;
}
export const mystAnimaux = S => !!(S.myst && S.myst.fait.adoption);

// ---- Le flash-back (8 cœurs) : on joue Myst enfant dans deux foyers ----
export const enFlash = S => !!(S.myst && S.myst.flash);
export function flashDebut(g) {
  const S = g.S, M = st(S); M.flash = { foyer: 'a', faits: [], retour: { scene: S.scene, x: S.x, y: S.y } };
  g.bus.emit('flashback', true); enterScene(g, 'foyer_a', { x: 19.5, y: 24.5 }); g.bus.emit('toast', FLASH_TXT.debutA);
}
export const flashIci = S => { const F = S.myst && S.myst.flash; if (!F || S.scene !== 'foyer_' + F.foyer) return [];
  const L = F.foyer === 'a' ? FLASH_CORVEES : FLASH_GENS; return L.map((p, i) => ({ ...p, i })).filter(p => !F.faits.includes(p.i)); };
export function flashTick(g) {
  const S = g.S, F = S.myst && S.myst.flash; if (!F) return null;
  for (const p of flashIci(S)) if (Math.hypot(p.x + .5 - S.x, p.y + .6 - S.y) < 1.3) {
    F.faits.push(p.i); g.bus.emit('sfx', F.foyer === 'a' ? 'collect' : 'denied');
    g.bus.emit('toast', F.foyer === 'a' ? FLASH_TXT.corvee[p.t] : FLASH_TXT.ignore[p.i % FLASH_TXT.ignore.length]);
    if (F.foyer === 'a' && F.faits.length >= FLASH_CORVEES.length) { g.bus.emit('toast', FLASH_TXT.finA); F.foyer = 'b'; F.faits = []; enterScene(g, 'foyer_b', { x: 19.5, y: 24.5 }); g.bus.emit('toast', FLASH_TXT.debutB); }
    else if (F.foyer === 'b' && F.faits.length >= FLASH_GENS.length) flashFin(g);
    return p.i; }
  return null;
}
export function flashFin(g) {
  const S = g.S, M = st(S), R = M.flash.retour; g.bus.emit('toast', FLASH_TXT.finB);
  delete M.flash; M.flashFini = 1; g.bus.emit('flashback', false); enterScene(g, R.scene, { x: R.x, y: R.y });
}
// pendant le souvenir, les portes ne mènent nulle part
export const flashPorte = (S, d) => enFlash(S) && d ? 'bloque' : d;
