// Pêche : mélange Zelda (on lance, on voit l'ombre du poisson tourner autour du bouchon puis mordre)
// et Stardew Valley (combat : garder le poisson dans la zone verte qui monte quand on appuie). Logique pure.
import { FISH } from '../data/fish.js';
import { isPond } from '../world/map.js';
import { LAYOUTS } from '../world/scenes.js';
import { add, canAdd } from './inventory.js';
// (18/12 : la pêche ne coûte plus d'énergie)
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

// 04/12 (demande de l'utilisateur) : pêche façon World of Warcraft. On lance, on attend (5 à 15 s en moyenne) ; le bouchon
// frémit parfois (fausse touche : ne pas ferrer !), puis il plonge : il faut toucher dans la seconde. Plus on est rapide,
// plus le poisson est gros. Trop tôt (pendant l'attente ou une fausse touche) ou trop tard : le poisson est perdu.
export const BITE_WINDOW = 1000;         // ms pour ferrer après la plongée du bouchon (1 s de marge)
export const WAIT = [4000, 13000];       // attente avant la vraie touche
export const NIBBLE_MS = 450;            // durée d'une fausse touche (le bouchon frémit)

export function zoneAt(S, x, y) {
  const sc = S.scene || 'farm';
  if (sc === 'farm' || /^farm:\d$/.test(sc)) return isPond(x, y) ? 'etang' : null;
  const t = LAYOUTS[sc] && LAYOUTS[sc][y] && LAYOUTS[sc][y][x];
  if (t !== 'w') return null;
  return sc === 'plage' ? 'mer' : sc === 'port' ? 'port' : sc === 'montagne' ? (x >= 56 ? 'riviere' : 'lac')   /* 05/12 : montagne agrandie, rivière à l'est */ : ['town', 'rondpoint', 'voyage', 'musee', 'zoo'].includes(sc) ? 'riviere' : null;   // 04/12 : + la rivière de l'est (montagne, musée, zoo)   // 04/12 : + rivière et port
}
export const canBite = (f, S, zone) => f.zones.includes(zone) && f.seasons.includes(S.season) && S.minute >= f.from && S.minute < f.to;
// 04/12 : plus de limite pour la canne de Rouky : les poissons rares le sont par leur rareté.
export function pickFish(S, zone, r) {
  const ok = FISH.filter(f => canBite(f, S, zone));
  if (!ok.length) return null;
  let t = r * ok.reduce((a, f) => a + f.w, 0);
  for (const f of ok) if ((t -= f.w) < 0) return f;
  return ok[ok.length - 1];
}

// Lancer : la ligne part vers l'eau visée ; un poisson est choisi selon le lieu, la saison et l'heure.
export function cast(g, x, y) {
  const S = g.S, zone = zoneAt(S, x, y);
  if (!zone) { g.bus.emit('toast', MSG.fishing.viseEauPour); return false; }
  // 18/12 (règle de l’utilisateur) : une activité nouvelle (la pêche) ne coûte pas d’énergie
  const fish = pickFish(S, zone, g.rnd());
  const now = g.now(), bite = now + WAIT[0] + g.rnd() * (WAIT[1] - WAIT[0]);
  const nibbles = []; for (let k = 0, n = (g.rnd() * 3) | 0; k < n; k++) nibbles.push(now + 1500 + g.rnd() * Math.max(0, bite - now - 2500));   // 0 à 2 fausses touches
  g.fishing = { phase: 'wait', x, y, zone, fish, t0: now, bite, nibbles: nibbles.sort((a, b) => a - b) };
  g.bus.emit('sfx', 'pick'); g.bus.emit('swing', 'rod');
  if (!fish) g.fishing.bite = Infinity;   // rien ne mord à cet endroit, à cette heure-ci
  return true;
}

// Le bouchon frémit-il en ce moment (fausse touche) ?
export const nibbling = (F, now) => !!F && F.phase === 'wait' && (F.nibbles || []).some(t => now >= t && now < t + NIBBLE_MS);
// Toucher pendant la pêche : ferrer. Pendant la plongée (1 s) : attrapé, d'autant plus gros qu'on est rapide.
// Avant (attente, fausse touche) : trop tôt, le poisson file. Sans poisson ici : on remonte la ligne.
export function hook(g) {
  const F = g.fishing; if (!F) return false;
  const now = g.now();
  if (F.phase === 'bite') { const d = now - F.biteAt; if (d > BITE_WINDOW) { g.fishing = null; g.bus.emit('toast', MSG.fishing.tropTard); return 'late'; } return land(g, 1 - d / BITE_WINDOW); }
  if (F.phase === 'wait') { g.fishing = null; g.bus.emit('sfx', 'denied'); g.bus.emit('toast', !F.fish ? MSG.fishing.rienNeMord : nibbling(F, now) ? MSG.fishing.fausseTouche : MSG.fishing.tropTot); return 'early'; }
  return false;
}

export function fishTick(g) {
  const F = g.fishing; if (!F) return null;
  const now = g.now();
  if (F.phase === 'wait' && now >= F.bite) { F.phase = 'bite'; F.biteAt = now; g.bus.emit('sfx', 'splash'); return 'bite'; }
  if (F.phase === 'bite' && now - F.biteAt > BITE_WINDOW) { g.fishing = null; g.bus.emit('toast', MSG.fishing.tropTard); return 'miss'; }
  return F.phase;
}

// Poisson attrapé : dans le sac, et noté dans le carnet de pêche (taille, lieu, date).
// q ∈ [0, 1] : la précision (1 = ferré à l'instant où le bouchon plonge) → la taille.
export function land(g, q = g.rnd()) {
  const S = g.S, F = g.fishing, f = F.fish;
  g.fishing = null; g.bus.emit('fishEnd', true);
  const size = Math.round(f.size[0] + Math.max(0, Math.min(1, q)) * (f.size[1] - f.size[0]));
  ((S.quests ||= {}).peche ||= {}).premier = true;   // 04/12 : quête « Mon premier poisson »
  if (canAdd(S, f.id, 1)) add(g, f.id, 1); else g.bus.emit('toast', MSG.fishing.sacPleinRelaches);
  const when = { day: S.day, season: S.season, year: S.year, minute: S.minute, zone: F.zone };
  const e = (S.fishLog ||= {})[f.id] ||= { n: 0, best: 0, first: when };
  e.n++; e.last = when; const record = size > e.best; e.best = Math.max(e.best, size);
  g.bus.emit('sfx', 'levelup');
  g.bus.emit('toast', fill(MSG.fishing.prise, { poisson: f.n, size, record: record && e.n > 1 ? MSG.fishing.record : '' }));
  return 'win';
}
