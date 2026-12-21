// 03/12 (patch 0.6.0, lot 2, demande de l'utilisateur) : à plusieurs, l'heure vient du serveur (server/clock.js), la même pour
// tous. On se couche (lit ou tente) : on attend que tous les joueurs soient au lit ; le serveur fait alors passer la nuit.
// En solo, rien ne change (g.netClock absent). Logique pure, testée dans tests/netclock.test.js.
import { CFG } from '../config.js';
import { newDay, endormiDehors } from './time.js';
import { NETCLOCK_TXT } from '../data/netclock.js';
export const absDay = S => ((S.year || 1) - 1) * CFG.MONTH_DAYS * 4 + (S.season || 0) * CFG.MONTH_DAYS + ((S.day || 1) - 1);
export const clockOut = S => ({ abs: absDay(S), min: S.minute, rate: CFG.MS_PER_MIN, start: CFG.DAY_START, bed: CFG.BED_LIMIT });
// Se coucher : night() fera la vraie nuit quand le serveur la donnera.
export function bedWait(g, night) {
  if (g.inBed) return true;
  g.inBed = { night, x: g.S.x, y: g.S.y, scene: g.S.scene };
  if (g.sendSleep) g.sendSleep(true);
  g.bus.emit('toast', NETCLOCK_TXT.attente); return true;
}
// Le joueur s'est relevé (il a bougé) : il n'est plus au lit.
export function bedCheck(g) {
  const b = g.inBed; if (!b) return false;
  if (b.scene === g.S.scene && Math.hypot(b.x - g.S.x, b.y - g.S.y) < .6) return false;
  g.inBed = null; if (g.sendSleep) g.sendSleep(false); g.bus.emit('toast', NETCLOCK_TXT.leve); return true;
}
// Message { abs, min, why } du serveur.
export function applyClock(g, m) {
  const S = g.S; if (!m || !Number.isFinite(m.abs)) return;
  let gap = m.abs - absDay(S);
  if (gap > 0) {
    const b = g.inBed; g.inBed = null; g.clockNight = true;
    try {
      if (b) { b.night(); gap--; }
      else { gap--; if (m.why === 'late') endormiDehors(g); else newDay(g, false); }   // 21/12 : même fondu qu'en solo
      for (let i = 0; i < Math.min(gap, 400); i++) newDay(g, true);   // arrivée dans une partie plus avancée
    } finally { g.clockNight = false; }
  }
  if (m.abs >= absDay(S) && Number.isFinite(m.min)) { S.minute = Math.min(CFG.BED_LIMIT - 1, Math.floor(m.min)); g.timeAcc = (m.min % 1) * CFG.MS_PER_MIN; }
}
