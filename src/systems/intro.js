// Farmwest, lot 3 : nouveau début de partie. Logique pure (pas de DOM).
// train (la locomotive entre en gare, pensées du héros) → myst (accueil sur le quai) → diligence (traversée du
// centre-ville, le Maire raconte la légende puis présente les bâtiments ; la diligence s'arrête le temps de chaque explication)
// → choix (au rond-point, on choisit une des 4 fermes) → done (dépôt devant la ferme).
import { INTRO_LINES, INTRO_MYST, CHEF } from '../data/npcs.js';   // 23/11 : le Maire accueille (plus Myst)
import { FARM_LOTS } from '../data/buildings.js';
import { isSolid } from '../world/map.js';
import { VOY_P, VOY_RAIL, LAYOUTS } from '../world/scenes.js';

export const TRAIN_MS = 3200, GARE_PAUSE = 1500;   // GARE_PAUSE : le train reste à quai un moment avant que le héros descende (💡)            // la locomotive entre en gare et s'arrête
export const LOCO_LEAVE_S = 2.5;         // lot 8 : la locomotive repart une fois le héros dans la diligence
export const COACH_SPEED = 7;   // 20/11 : plus rapide (avant 3,2)          // cases par seconde
export const GARE_QUAI = { x: 4.5, y: 7.6 }, MYST_QUAI = { x: 4.5, y: 5.8 };
export const TRAIN_DOOR = { x: 2.9, y: 4.6 };   // porte du wagon, une fois le train à quai (le héros est assis dedans)
export const STEP_SPEED = 2.4;                    // cases par seconde quand il descend sur le quai
export const RIDE = {
  gare: { y: 8.6, from: 8.4, to: 23.6 },   // 21/11 : la diligence attend à droite du train (elle ne le chevauche plus)   // lot 8 : le héros monte dans la diligence au bout du quai ; la locomotive repart
  town: { y: 10.6, from: -.5, to: 33.6 },
  route_ville: { y: 4.9, from: -.5, to: 39.6 },   // 20/11 : la route du centre-ville
  rondpoint: { y: 9, from: -.5, to: 8.5 },
  place: { y: 8.9, from: -.5, to: 24.6 }
};
export const FARM_DROP = { x: 16.5, y: 51.6 };   // devant l'entrée sud de la ferme (27/11 : ferme 72 × 54)

// 27/11 (soir, demande de l'utilisateur) : d'abord le voyage — le train traverse la campagne (vu du dessus) pendant les pensées
// du héros ; quand elles sont finies, il arrive en gare et le Maire l'accueille.
export const TRAIN_CARS = [3, 148, 290, 430, 648];   // 27/11 (nuit) : bords des wagons dans train_est.png (pixels de l'image, 650 de large)
export const TRAIN_CARS_SUD = [0, 152, 305, 458, 713];   // 28/11 : bords des 5 morceaux dans train_sud.png (vu du dessus, 713 de haut, locomotive en bas)
export const FADE_S = 0.7;   // 28/11 : fondu au noir entre le virage et la gare (💡 durée)
export const VOY_SPEED = 5, VOY_END = 1.5, VOY_DOWN = 15, TRAIN_W = 230;   // TRAIN_W : longueur du train dessiné (pixels du monde)   // VOY_DOWN : cases parcourues vers le bas avant d'arriver en gare
// Une colonne sans arbre ni rivière sous la voie, pour y faire descendre le train.
export const turnColumn = x0 => { const L = LAYOUTS.voyage; for (let x = x0; x < x0 + 60; x++) { let ok = true; for (let y = VOY_RAIL + 1; y < L.length; y++) for (const d of [-1, 0, 1]) if ('Tw='.includes((L[y] || '')[x + d] || 'T')) ok = false; if (ok) return x; } return x0; };   // cases par seconde ; secondes de trajet après la dernière pensée (💡)
export const introActive = S => !!(S.intro && S.intro.step && S.intro.step !== 'done');
// 26/11 : une bulle encore ouverte quand on passe l'intro ne doit plus relancer la suite (diligence…) : jeton g.introTok.
const myst = (g, lines, onEnd, extra = {}) => { const tok = g.introTok || 0; g.introWait = true; g.bus.emit('say', { name: CHEF.name, title: CHEF.title, color: CHEF.color, voice: CHEF.voice, lines, ...extra, ...(extra.onChoose ? { onChoose: i => { if ((g.introTok || 0) === tok) extra.onChoose(i); } } : {}), onEnd: () => { if ((g.introTok || 0) !== tok) return; g.introWait = false; onEnd && onEnd(); } }); };

function startRide(g, scene) {
  const S = g.S, R = RIDE[scene];
  S.scene = scene; S.x = R.from; S.y = R.y; S.dir = 3;
  g.ride = { scene, x: R.from, y: R.y, said: {}, t: 0 };
  g.bus.emit('scene', scene);
}

export function introTick(g, dt) {
  const S = g.S;
  if (!introActive(S)) { g.fadeA = 0; return null; }
  const I = S.intro;
  if (I.step === 'voyage') {
    if (S.scene !== 'voyage') { S.scene = 'voyage'; g.bus.emit('scene', 'voyage'); g.voyX = 8; }
    g.introHidden = true; g.voyX = (g.voyX || 8) + VOY_SPEED * dt; if (!g.voyTurn && g.voyX > VOY_P * 3) g.voyX -= VOY_P * 2;   // le paysage se répète : on boucle sans couture
    if (!g.voyTurn) { S.x = g.voyX; S.y = VOY_RAIL + .5; }   // la caméra suit le train
    if (!g.voyLines) { g.voyLines = true; const tok = g.introTok || 0; g.introWait = true; g.bus.emit('sfx', 'whistle');
      g.bus.emit('say', { name: S.name, color: '#ffdf8a', lines: INTRO_LINES, onEnd: () => { if ((g.introTok || 0) !== tok) return; g.introWait = false; g.voyTurn = { tx: turnColumn(Math.floor(g.voyX) + Math.ceil(TRAIN_W / 32) + 2), down: 0 }; } }); }
    // 27/11 (soir, demande de l'utilisateur) : après les pensées, le train tourne vers le bas (il arrivera en gare par le haut)
    if (g.voyTurn) { const T = g.voyTurn, turnAt = (T.tx * 16 + 16 - (TRAIN_W / 2 - 8)) / 16;   // le centre du train quand la locomotive arrive au virage
      T.down = Math.max(0, g.voyX - turnAt);
      // 27/11 (nuit, demande de l'utilisateur) : la caméra suit le milieu du train le long du virage (plus de saut, les wagons restent à l'écran)
      const c = g.voyX - (T.tx + 1); S.x = c < 0 ? g.voyX : T.tx + 1; S.y = VOY_RAIL + .5 + Math.max(0, c);
      if (T.down > VOY_DOWN) { g.fadeA = Math.min(1, (g.fadeA || 0) + dt / FADE_S); if (g.fadeA >= 1) { g.voyTurn = null; I.step = 'train'; I.thought = true; g.introT = 0; } }   // 28/11 : fondu au noir, puis la gare
    }
    return 'voyage';
  }
  if (g.introWait) return null;
  g.parkedCoach = ['train', 'descente', 'myst'].includes(I.step) ? { scene: 'gare', x: RIDE.gare.from, y: RIDE.gare.y } : null;   // 21/11 : la diligence attend déjà, à l'arrêt
  if (I.step === 'train') {
    if (g.fadeA > 0) g.fadeA = Math.max(0, g.fadeA - dt / FADE_S);   // 28/11 : la gare apparaît en fondu
    if (S.scene !== 'gare') { S.scene = 'gare'; g.bus.emit('scene', 'gare'); }
    Object.assign(S, TRAIN_DOOR); g.introHidden = true;   // le héros arrive DANS le train
    g.introT = (g.introT || 0) + dt * 1000;
    if (!g.whistled && g.introT > 500) { g.whistled = true; g.bus.emit('sfx', 'whistle'); }
    if (g.introT < TRAIN_MS) return 'train';
    if (I.thought) { if (g.introT < TRAIN_MS + GARE_PAUSE) return 'train'; I.step = 'descente'; return 'train'; }   // 27/11 (nuit) : un temps d'arrêt en gare avant de descendre   // 27/11 (soir) : les pensées ont déjà eu lieu pendant le voyage
    g.introWait = true;
    { const tok = g.introTok || 0; g.bus.emit('say', { name: S.name, color: '#ffdf8a', lines: INTRO_LINES, onEnd: () => { if ((g.introTok || 0) !== tok) return; g.introWait = false; I.step = 'descente'; } }); }
    return 'thoughts';
  }
  if (I.step === 'descente') {   // il descend du wagon et marche jusqu'au quai, où le Maire l'attend (23/11)
    g.introHidden = false; Object.assign(S, S.scene === 'gare' && S.x >= TRAIN_DOOR.x - .01 ? {} : TRAIN_DOOR); S.scene = 'gare';
    const dx = GARE_QUAI.x - S.x, dy = GARE_QUAI.y - S.y, d = Math.hypot(dx, dy), st = STEP_SPEED * dt;
    const P = g.player || (g.player = {}); P.walkT = (P.walkT || 0) + dt;
    if (d > st) { S.x += dx / d * st; S.y += dy / d * st; S.dir = Math.abs(dx) > Math.abs(dy) ? 3 : 0; P.walkFrame = 1 + ((P.walkT * 1000 / 85 | 0) % 8); return 'descente'; }
    Object.assign(S, GARE_QUAI); S.dir = 2; P.walkFrame = 0; I.step = 'myst'; return 'quai';
  }
  if (I.step === 'myst') {
    myst(g, INTRO_MYST.gare, () => { I.step = 'diligence'; startRide(g, 'gare'); g.bus.emit('sfx', 'spurs'); });
    return 'myst';
  }
  if (I.step === 'diligence') {
    if (!g.ride || g.ride.scene !== S.scene) startRide(g, RIDE[S.scene] ? S.scene : 'town');
    const r = g.ride, R = RIDE[r.scene];
    if (r.scene === 'town' && !r.said.legende && r.x > 1) { r.said.legende = true; myst(g, INTRO_MYST.legende); return 'legende'; }
    if (r.scene === 'town' && r.said.legende && !r.said.ville && r.x > 6) { r.said.ville = true; myst(g, INTRO_MYST.ville); return 'ville'; }   // 20/11 : une seule présentation du centre-ville
    if (r.scene === 'route_ville' && !r.said.route && r.x > 3) { r.said.route = true; myst(g, INTRO_MYST.route, () => { r.x = RIDE.route_ville.to; g.bus.emit('fade'); }); return 'histoire'; }   // 20/11 : après l'histoire, fondu jusqu'au rond-point
    if (r.scene === 'place' && !r.said.place && r.x > 14) { r.said.place = true; myst(g, INTRO_MYST.place); return 'place'; }
    r.t += dt;
    if (r.scene === 'gare' && r.t < LOCO_LEAVE_S) return 'locomotive';   // la locomotive repart d'abord, sous les yeux du héros
    r.x = Math.min(R.to, r.x + COACH_SPEED * dt); S.x = r.x; S.y = r.y;
    if (r.x < R.to) return 'roule';
    if (r.scene === 'gare') { startRide(g, 'town'); return 'route'; }
    if (r.scene === 'town') { startRide(g, 'route_ville'); return 'pont'; }
    if (r.scene === 'route_ville') { startRide(g, 'rondpoint'); return 'route'; }
    if (r.scene === 'rondpoint') { startRide(g, 'place'); return 'place'; }
    I.step = 'choix'; return 'arrivee';
  }
  if (I.step === 'choix' || I.step === 'choisit') { askFarm(g); return 'choix'; }   // (« choisit » : partie rechargée pendant le choix)
  if (I.step === 'fin') { finishIntro(g); return 'fin'; }
  return null;
}

// Fermes déjà prises (multijoueur) : par un autre joueur de la partie.
export function takenLots(g) { const t = {}; for (const id in g.others || {}) { const o = g.others[id]; if (o && o.farmLot != null) t[o.farmLot] = o.name || 'un autre joueur'; } return t; }

// 19/11 : plus de choix de ferme : la ferme principale (0) si elle est libre, sinon la première libre.
export const firstFreeLot = g => { const taken = takenLots(g), lot = FARM_LOTS.find(l => taken[l.id] == null); return lot ? lot.id : 0; };
// 25/11 (demande de l'utilisateur) : en multijoueur, chaque nouveau joueur est affecté AU HASARD à une des fermes libres ;
// en solo, on garde la ferme principale (0).
export function homeLot(g) {
  if (!(g.S.game && g.S.game.mode === 'multi')) return firstFreeLot(g);
  const taken = takenLots(g), free = FARM_LOTS.filter(l => taken[l.id] == null);
  return free.length ? free[(g.rnd() * free.length) | 0].id : 0;
}
// 25/11 (demande de l'utilisateur) : en partie à plusieurs, on CHOISIT sa ferme ; le serveur nous l'attribue (g.lotApi,
// branché dans main.js) et personne d'autre ne peut plus la prendre. En solo (ou sans serveur) : la ferme principale.
export const choosing = g => !!(g.S.game && g.S.game.mode === 'multi' && g.lotApi && g.S.farmLot == null);
export function lotChoices(taken) {
  const by = {}; for (const t of taken || []) by[t.lot] = t.name;
  return FARM_LOTS.map(l => ({ id: l.id, n: l.n, owner: by[l.id] ?? null }));
}
function askFarm(g, again = false) {
  const S = g.S;
  if (!choosing(g)) { if (S.farmLot == null) S.farmLot = homeLot(g); S.intro.step = 'fin'; myst(g, [...INTRO_MYST.rond, ...INTRO_MYST.fin], () => finishIntro(g)); return; }
  if (g.lotAsking) return; g.lotAsking = true; g.introWait = true;
  g.lotApi.list().then(taken => {
    const all = lotChoices(taken), free = all.filter(l => l.owner == null);
    if (!free.length) { g.lotAsking = false; g.bus.emit('toast', 'Toutes les fermes sont prises.'); return; }
    const lines = [...(again ? INTRO_MYST.prise : INTRO_MYST.choix), ...all.filter(l => l.owner != null).map(l => `${l.n} : c'est celle de ${l.owner}.`)];
    myst(g, lines, null, { choices: free.map(l => '🏡 ' + l.n), onChoose: i => claimFarm(g, free[i].id) });
  }).catch(() => { g.lotAsking = false; g.S.farmLot = homeLot(g); askFarm(g); });   // serveur injoignable : comme en solo
}
export function claimFarm(g, lot) {
  const S = g.S;
  return g.lotApi.claim(lot).then(r => {
    g.lotAsking = false; S.farmLot = r.lot; S.intro.step = 'fin';
    g.bus.emit('lot', r.lot);   // la présence annonce ma ferme aux autres
    myst(g, INTRO_MYST.fin, () => finishIntro(g));
    return r.lot;
  }).catch(e => { g.lotAsking = false; g.bus.emit('toast', '⚠️ ' + (e && e.message || 'Ferme indisponible')); askFarm(g, true); return null; });
}
// (gardé pour les anciennes sauvegardes / tests : choisir une ferme libre)
export function chooseFarm(g, i) {
  const S = g.S, I = S.intro, taken = takenLots(g);
  if (!FARM_LOTS[i] || taken[i] != null) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', 'Cette ferme est déjà prise.'); return false; }
  S.farmLot = i; I.step = 'fin';
  myst(g, INTRO_MYST.fin, () => finishIntro(g));
  return true;
}
// Passer toute l'intro : on arrive directement devant sa ferme (la première libre si on n'a pas encore choisi).
export function skipIntro(g) {
  const S = g.S;
  if (!introActive(S)) return false;
  g.introTok = (g.introTok || 0) + 1; g.bus.emit('sayClose');   // les bulles de l'intro encore ouvertes ne relancent plus rien
  g.introWait = false; g.introHidden = false; g.ride = null; g.lotAsking = false; g.cutscene = null;
  if (choosing(g)) { S.intro.step = 'choix'; askFarm(g); return true; }   // 25/11 : on passe l'intro, mais on choisit quand même sa ferme
  if (S.farmLot == null || S.intro.step !== 'fin') S.farmLot = homeLot(g);
  return finishIntro(g);
}
// 03/12 (l'utilisateur) : le marteau est posé sur le chemin de la cabane : 4 pas avant la porte (porte de la cabane en 5,4).
export function hammerTile(S) {
  const S0 = { ...S, scene: 'farm' }, W = 72, H = 54, K = (x, y) => x + ',' + y, from = { x: Math.floor(FARM_DROP.x), y: Math.floor(FARM_DROP.y) - 1 };
  const goal = K(5, 5), prev = new Map([[K(from.x, from.y), null]]), q = [from];
  while (q.length) { const c = q.shift(); if (K(c.x, c.y) === goal) { const path = []; for (let k = goal; k; k = prev.get(k)) path.unshift(k); const [x, y] = path[Math.max(0, path.length - 5)].split(',').map(Number); return { x, y }; }
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const nx = c.x + dx, ny = c.y + dy, k = K(nx, ny); if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(k) || isSolid(S0, nx, ny)) continue; prev.set(k, K(c.x, c.y)); q.push({ x: nx, y: ny }); } }
  return { x: 5, y: 6 };
}
export function finishIntro(g) {
  const S = g.S, I = S.intro;
  I.step = 'done'; I.arrived = true; I.myst = 'done';
  g.ride = null;
  S.scene = 'farm'; Object.assign(S, FARM_DROP); S.dir = 1;
  // 03/12 (l'utilisateur) : le marteau n'est plus dans le sac au départ : il est posé juste devant le héros, on le ramasse (tuto de l'outil)
  if (S.tools && S.tools.hammer && !S.hammerPlaced) { delete S.tools.hammer; S.hammerPlaced = true; const t = hammerTile(S); (S.drops ||= []).push({ scene: 'farm', x: t.x, y: t.y, id: 'hammer', n: 1, owner: S.farmLot != null ? S.farmLot : null }); }
  g.bus.emit('scene', 'farm'); g.bus.emit('sfx', 'door');   // 20/11 : la carte ne s'ouvre plus toute seule
  return true;
}
