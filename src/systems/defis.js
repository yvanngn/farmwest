// 25/12 : défis de la semaine. Trois défis par semaine (S.defis), comptés à partir des statistiques (S.stats) relevées le lundi.
// Logique pure.
import { DEFIS, DEFI_TXT } from '../data/agenda.js';
import { fill } from '../data/messages.js';
const jour = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const tot = v => typeof v === 'object' && v ? Object.values(v).reduce((s, x) => s + (+x || 0), 0) : (+v || 0);
export function defis(S) {
  const sem = Math.floor((jour(S) - 1) / 7);
  if (!S.defis || S.defis.sem !== sem) { const k0 = (sem * 3) % DEFIS.length, ids = [0, 1, 2].map(i => DEFIS[(k0 + i * 3) % DEFIS.length].id);
    S.defis = { sem, ids, base: Object.fromEntries(DEFIS.map(d => [d.k, tot((S.stats || {})[d.k])])), fini: {} }; }
  return S.defis.ids.map(id => { const d = DEFIS.find(x => x.id === id), fait = Math.min(d.but, Math.max(0, tot((S.stats || {})[d.k]) - (S.defis.base[d.k] || 0)));
    return { ...d, t: fill(d.t, { but: d.but }), fait, fini: !!S.defis.fini[id] }; });
}
export const defiSemaine = S => defis(S).find(d => !d.fini) || null;
export function defisTick(g) {
  const S = g.S; for (const d of defis(S)) if (!d.fini && d.fait >= d.but) { S.defis.fini[d.id] = 1; S.money = (S.money || 0) + d.prix;
    g.bus.emit('toast', fill(DEFI_TXT.fini, { quoi: d.t, prix: d.prix })); g.bus.emit('sfx', 'etape'); return d.id; }
  return null;
}
