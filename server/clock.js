// 03/12 (patch 0.6.0, lot 2, demande de l'utilisateur) : en partie à plusieurs, le serveur donne l'heure du jeu, la même pour tous.
// Une horloge par partie : jour absolu (abs), minute, vitesse (ms par minute de jeu). La nuit passe quand tous les joueurs
// présents sont au lit ; à l'heure limite (bed), le jour change pour tout le monde (ceux qui ne dorment pas vont à la clinique).
// Logique pure (now fourni) : testée dans server/test/clock.test.js.
const num = (v, d, lo, hi) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);
export function makeClock(c, now) {
  return { abs: num(c && c.abs, 0, 0, 1e6) | 0, min: num(c && c.min, 360, 0, 1500), at: now, rate: num(c && c.rate, 780, 100, 10000),
    start: num(c && c.start, 360, 0, 1440), bed: num(c && c.bed, 1500, 600, 1600), sleep: new Set() };
}
export const minuteOf = (k, now) => k.min + (now - k.at) / k.rate;
export const clockMsg = (k, now, why) => ({ t: 'clock', abs: k.abs, min: +minuteOf(k, now).toFixed(2), rate: k.rate, ...(why ? { why } : {}) });
function nextDay(k, now) { k.abs++; k.min = k.start; k.at = now; k.sleep.clear(); }
// Un joueur arrive avec sa propre date : si elle est plus avancée, la partie la rattrape.
export function joinClock(k, c, now) {
  const a = num(c && c.abs, 0, 0, 1e6) | 0;
  if (a > k.abs) { k.abs = a; k.min = k.start; k.at = now; k.sleep.clear(); return true; }
  return false;
}
// Tous au lit (uids : joueurs présents) → la nuit passe. Renvoie 'sleep', 'late' (heure limite) ou null.
export function stepClock(k, uids, now) {
  if (uids.length && uids.every(u => k.sleep.has(u))) { nextDay(k, now); return 'sleep'; }
  if (minuteOf(k, now) >= k.bed) { nextDay(k, now); return 'late'; }
  return null;
}
export function setSleep(k, uid, on) { if (on) k.sleep.add(uid); else k.sleep.delete(uid); }
