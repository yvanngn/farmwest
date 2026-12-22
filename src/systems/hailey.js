// 19/12 : l'histoire de Hailey (data/hailey.js). État : S.hailey = { fait, vu, achil: jour, combat }.
import { HAILEY_ETAPES, HAILEY_TXT, ACHILLEE } from '../data/hailey.js';
import { startBattle } from './battle.js';
import { levelOf } from './level.js';
import { CFG } from '../config.js';
const jour = S => ((S.year || 1) - 1) * 4 * CFG.MONTH_DAYS + (S.season || 0) * CFG.MONTH_DAYS + (S.day || 1);
const st = S => (S.hailey ||= { fait: {}, vu: {} });
import { livre } from './histoire.js';   // 22/12 : livraisons en plusieurs fois
const prend = (S, d) => { for (const [k, n] of Object.entries(d)) { S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; } };
let ecoute = false;
export function haileyTalk(g, say, coeurs) {
  const S = g.S, E = st(S), e = HAILEY_ETAPES.find(x => coeurs >= x.h && !E.fait[x.id]); if (!e) return false;
  if (e.id === 'balade') {
    if (E.combat === 'gagne') { E.fait.balade = 1; S.hp = S.maxHp || S.hp; say(e.apres, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true; }
    if (E.vu.balade) return false;
    E.vu.balade = 1; say(e.lignes, { title: '💞 ' + e.titre, onEnd: () => balade(g) }); return true;
  }
  const ok = !e.demande || (E.vu[e.id] && livre(g, E, e));   // 22/12 : en plusieurs fois
  if (ok && (E.vu[e.id] || !e.demande)) { E.fait[e.id] = 1; if (e.cadeau) S.inv[e.cadeau[0]] = (S.inv[e.cadeau[0]] || 0) + e.cadeau[1];
    say(e.demande ? e.fin : e.lignes, { title: '💞 ' + e.titre }); g.bus.emit('sfx', 'levelup'); return true; }
  if (!E.vu[e.id]) { E.vu[e.id] = 1; say(e.lignes, { title: '💞 ' + e.titre }); return true; }
  return false;
}
// La balade : deux sangliers, plus solides selon le niveau (💡) ; gagné → blessé(e), on retourne voir Hailey
export function balade(g) {
  const S = g.S, E = st(S), k = 1 + .15 * levelOf(S.pxp || 0), f = () => ({ type: 'sanglier', hp: Math.round(130 * k), x: S.x + 1, y: S.y });
  if (!ecoute) { ecoute = true; g.bus.on('battle', w => { const H = g.S.hailey; if (w === 'win' && H && H.combat === 'en cours') { H.combat = 'gagne'; g.S.hp = Math.max(1, Math.round((g.S.maxHp || 100) * .2)); g.bus.emit('toast', HAILEY_TXT.blesse); }
    else if ((w === 'lose' || w === 'fled') && H && H.combat === 'en cours') { H.combat = null; H.vu.balade = 0; } }); }
  E.combat = 'en cours'; g.bus.emit('toast', HAILEY_TXT.attaque); startBattle(g, f(), [f()]);
}
export const achilleeIci = S => { const E = S.hailey; if (!E || !E.vu || !E.vu.plantes || E.fait.plantes || E.achil === jour(S)) return [];
  return ACHILLEE.filter(a => a.scene === S.scene).slice(0, 1); };
export function haileyTick(g) {
  const S = g.S; for (const a of achilleeIci(S)) if (Math.hypot(a.x + .5 - S.x, a.y + .6 - S.y) < 1.2) { st(S).achil = jour(S); S.inv.achillee = (S.inv.achillee || 0) + 1; g.bus.emit('sfx', 'collect'); g.bus.emit('toast', HAILEY_TXT.achillee); return 'achillee'; }
  return null;
}
