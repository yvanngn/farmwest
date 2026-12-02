// 02/12 (patch 0.5.0, lots 3, 5 et 6) : la mairie — registre de la ville, concours de saison (salle des fêtes), grands
// projets. Logique pure : pas de DOM, hasard par g.rnd(). État dans S.mairie (defaultState).
import { ITEMS } from '../data/items.js';
import { MAIRIE_TEXTS as TX } from '../data/mairietexts.js';
import { add, has } from './inventory.js';
import { catOf, collectionCount } from './collection.js';
import { weekday } from './time.js';
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
export const MAIRIE_HOURS = [8, 18];   // 💡 ouverte de 8 h à 18 h, fermée le dimanche
export const CONCOURS_CAT = ['recoltes', 'poissons', 'cuisine', 'cueillette'];   // 💡 par saison (printemps, été, automne, hiver)
export const CONCOURS_PRIZE = 3;   // 💡 prix = 3 × la valeur de l'objet gagnant
export const PROJETS = [   // 💡 grands projets (récompense en argent ; effets visibles à venir)
  { id: 'lampes', need: { wood: 40, stone: 30 }, reward: 600 },
  { id: 'kiosque', need: { wood: 150, stone: 80 }, reward: 1500 },
  { id: 'puits', need: { stone: 200, wood: 60 }, reward: 2000 },
  { id: 'marche', need: { wood: 300, stone: 150, wheat: 50 }, reward: 3500 }
];
const M = S => (S.mairie ||= { concours: null, rubans: [], projets: {}, faits: [] });
export const mairie = M;
export const mairieOpen = S => { const h = Math.floor((S.minute || 0) / 60), wd = weekday(S); return wd !== 6 && h >= MAIRIE_HOURS[0] && h < MAIRIE_HOURS[1]; };
// ── Concours de saison ──
const key = S => `${S.year}-${S.season}`;
const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
export function concours(g) {
  const S = g.S, m = M(S), k = key(S);
  if (!m.concours || m.concours.key !== k) {
    if (m.concours && !m.concours.judged) judge(g, m.concours);
    const cat = CONCOURS_CAT[S.season % 4], pool = Object.keys(ITEMS).filter(id => catOf(id) === cat && ITEMS[id].p > 0).sort((a, b) => ITEMS[a].p - ITEMS[b].p);
    const rid = pool.length ? pool[Math.min(pool.length - 1, Math.floor(pool.length * (0.45 + 0.4 * hash(k))))] : null;
    const who = ['Ed', 'Hailey', 'Luna', 'Harry', 'Remy', 'Suzie', 'Michou'][Math.floor(hash(k + 'w') * 7)];
    m.concours = { key: k, cat, rival: rid, rivalWho: who, rivalScore: rid ? ITEMS[rid].p : 0, mine: null, score: 0, judged: false };
  }
  return m.concours;
}
export function deposit(g, id) {
  const C = concours(g); if (!ITEMS[id] || catOf(id) !== C.cat) { g.bus.emit('toast', TX.concoursPasCat); return false; }
  if (!has(g.S, id, 1)) return false;
  add(g, id, -1); const sc = ITEMS[id].p;
  if (sc > C.score) { if (C.mine) add(g, C.mine, 1); C.mine = id; C.score = sc; } else add(g, id, 1);   // on garde le meilleur, l'autre revient
  g.bus.emit('sfx', 'ui'); g.bus.emit('toast', fill(TX.concoursDepose, { objet: ITEMS[C.mine].n })); g.bus.emit('inv');
  return true;
}
function judge(g, C) {
  const S = g.S, m = M(S), nom = TX.concours[C.cat]; C.judged = true;
  if (!C.mine) return null;
  if (C.score > C.rivalScore) { const v = C.score * CONCOURS_PRIZE; S.money += v; S.stats && (S.stats.earned += v); m.rubans.push({ key: C.key, cat: C.cat, id: C.mine }); g.bus.emit('toast', fill(TX.concoursGagne, { nom, v })); g.bus.emit('money'); return true; }
  g.bus.emit('toast', fill(TX.concoursPerdu, { nom, who: C.rivalWho })); return false;
}
export const mairieNewDay = g => { concours(g); };   // le jury se réunit au changement de saison
// ── Grands projets ──
export const projetLeft = (S, p) => { const got = M(S).projets[p.id] || {}; return Object.fromEntries(Object.entries(p.need).map(([id, n]) => [id, Math.max(0, n - (got[id] || 0))])); };
export const projetDone = (S, id) => M(S).faits.includes(id);
export function giveProjet(g, pid, id, n) {
  const S = g.S, m = M(S), p = PROJETS.find(x => x.id === pid); if (!p || projetDone(S, pid)) return 0;
  const left = projetLeft(S, p)[id] || 0; n = Math.min(n | 0, left, S.inv[id] || 0); if (n <= 0) return 0;
  add(g, id, -n); const got = (m.projets[pid] ||= {}); got[id] = (got[id] || 0) + n;
  g.bus.emit('toast', fill(TX.projetMerci, { n, objet: ITEMS[id].n, nom: TX.projets[pid] })); g.bus.emit('inv');
  if (Object.values(projetLeft(S, p)).every(v => v === 0)) { m.faits.push(pid); S.money += p.reward; S.stats && (S.stats.earned += p.reward); g.bus.emit('sfx', 'coin'); g.bus.emit('toast', fill(TX.projetFini, { nom: TX.projets[pid], v: p.reward })); g.bus.emit('money'); }
  return n;
}
// ── Registre ──
export function records(S) {
  const st = S.stats || {}, log = (S.stand && S.stand.log) || [];
  return { vente: Math.max(0, ...log.map(x => x.v || 0)), collection: collectionCount(S), recolte: Object.values(st.harvest || {}).reduce((a, b) => a + b, 0), monstres: st.monsters || 0, gagne: st.earned || 0, rubans: M(S).rubans.length, projets: M(S).faits.length };
}
