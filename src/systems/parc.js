// Parc d'attractions (caché) : manèges (on paie, on se détend, le temps passe, un peu d'énergie revient),
// stands (petit jeu d'adresse en 3 lancers, avec des lots) et labyrinthe de miroirs (un nouveau tracé à chaque visite).
// Logique pure : l'affichage est dans ui/parcPanel.js (stands) et ui/parcShow.js (grande roue, maison hantée, labyrinthe).
import { add, canAdd } from './inventory.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

// 💡 prix, effets et textes. show : ces attractions ont leur propre écran (ui/parcShow.js)
export const RIDES = {
  R: { n: 'Grande roue', price: 30, e: 15, min: 20, show: 'wheel', txt: 'Tout là-haut, on voit toute la région : la ferme, la ville, la mer… et la montagne au loin.' },
  I: { n: 'Carrousel', price: 15, e: 8, min: 10, txt: 'Les chevaux de bois tournent, la musique grince un peu. On a dix ans à nouveau.' },
  x: { n: 'Grand huit', price: 50, e: 20, min: 15, txt: 'Montée… descente vertigineuse… virage serré ! Le cœur bat encore en sortant.' },
  y: { n: 'Tamponneuses du Far West', price: 25, e: 10, min: 15, txt: 'Diligences et charrettes qui se tamponnent à fond… le shérif fait semblant de ne rien voir.' },
  j: { n: 'Maison hantée', price: 35, e: 12, min: 15, show: 'haunt', txt: 'Des grincements, un drap qui s’envole, un rire dans le noir…' }
};
export const GAMES = {
  z: { n: 'Chamboule-tout', price: 20, txt: 'Trois balles pour faire tomber la pyramide de boîtes.' },
  q: { n: 'Stand de tir', price: 20, txt: 'Trois tirs sur les canards qui défilent.' }
};
export const STALL = {
  u: { n: 'Barbe à papa', price: 15, item: 'barbe_papa' },
  v: { n: 'Chouchou', price: 12, item: 'chouchou' }
};
// Lots selon le nombre de réussites (sur 3)
export const PRIZES = [null, 'barbe_papa', 'peluche', 'peluche_geante'];
// Labyrinthe de miroirs : payant, un nouveau tracé à chaque visite ; la sortie rapporte de l'argent
export const MAZE = { l: { n: 'Labyrinthe de miroirs', price: 25, txt: 'Des miroirs partout : chaque couloir ressemble au précédent…' } };
export const MAZE_PRIZE = 40;
// Créatures de la maison hantée (tirées au hasard à chaque visite)
export const CREATURES = { fantome: 'un fantôme', fantome_citrouille: 'un fantôme citrouille', monstre_vert: 'un monstre vert', chauve_souris: 'une chauve-souris géante', squelette: 'un squelette', momie: 'une momie' };

export const AIM_ZONE = [.4, .6];   // la zone à viser dans la jauge de visée (0 → 1)
export const aimHit = p => p >= AIM_ZONE[0] && p <= AIM_ZONE[1];

// 4 à 6 créatures, un tirage différent à chaque visite
export function haunting(rng = Math.random) {
  const pool = Object.keys(CREATURES), n = 4 + (rng() * 3 | 0), out = [];
  while (out.length < n && pool.length) out.push(pool.splice(rng() * pool.length | 0, 1)[0]);
  return out;
}
// Labyrinthe parfait (parcours en profondeur) : pass[y][x] = { N, E, S, W } (vrai = passage ouvert)
export function makeMaze(cols = 13, rows = 9, rng = Math.random) {
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
  const pass = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ N: false, E: false, S: false, W: false })));
  const dirs = [['N', 0, -1, 'S'], ['S', 0, 1, 'N'], ['E', 1, 0, 'W'], ['W', -1, 0, 'E']];
  const stack = [[0, 0]]; seen[0][0] = true;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const free = dirs.filter(([, dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny][nx]; });
    if (!free.length) { stack.pop(); continue; }
    const [d, dx, dy, back] = free[rng() * free.length | 0], nx = x + dx, ny = y + dy;
    pass[y][x][d] = true; pass[ny][nx][back] = true; seen[ny][nx] = true; stack.push([nx, ny]);
  }
  return { cols, rows, pass };
}

function pay(g, price) {
  const S = g.S;
  if (S.money < price) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.parc.faut, { price })); return false; }
  S.money -= price; g.bus.emit('sfx', 'coin'); return true;
}
export function parcAt(tile) { return RIDES[tile] ? 'ride' : GAMES[tile] ? 'game' : STALL[tile] ? 'stall' : MAZE[tile] ? 'maze' : null; }

export function ride(g, tile) {
  const S = g.S, r = RIDES[tile];
  if (!r || !pay(g, r.price)) return false;
  S.energy = Math.min(S.maxE, S.energy + r.e); S.minute += r.min;
  ((S.parc ||= {}).rides ||= {})[tile] = ((S.parc.rides || {})[tile] || 0) + 1;
  g.bus.emit('ride', tile);
  g.bus.emit('say', { name: r.n, color: '#f2c832', lines: [r.txt, `+${r.e} ⚡ · ${r.min} minutes ont passé.`] });
  if (r.show) g.bus.emit('parcShow', { kind: r.show, tile, txt: r.txt, list: r.show === 'haunt' ? haunting() : null });
  return true;
}
export function buyStall(g, tile) {
  const S = g.S, st = STALL[tile];
  if (!canAdd(S, st.item, 1)) { g.bus.emit('toast', MSG.parc.sacPlein); return false; }
  if (!pay(g, st.price)) return false;
  add(g, st.item, 1); g.bus.emit('toast', fill(MSG.parc.miam, { st: st.n })); return true;
}
export function startMaze(g, tile) {
  const M = MAZE[tile];
  if (!M || !pay(g, M.price)) return false;
  g.bus.emit('parcShow', { kind: 'maze', tile, txt: M.txt, maze: makeMaze(13, 9) });
  return true;
}
export function mazeWon(g) {
  g.S.money += MAZE_PRIZE; g.bus.emit('sfx', 'coin'); g.bus.emit('toast', fill(MSG.parc.sortieTrouvee, { MAZE_PRIZE }));
}
// Stand : on paie, puis 3 essais (jauge de visée, voir ui/parcPanel.js) ; lot selon les réussites.
export function startGame(g, tile) {
  if (!GAMES[tile] || !pay(g, GAMES[tile].price)) return false;
  g.parcGame = { tile, tries: 0, hits: 0 };
  g.bus.emit('parcGame', g.parcGame);
  return true;
}
export function shoot(g, p) {
  const G = g.parcGame; if (!G) return null;
  G.tries++; const hit = aimHit(p); if (hit) G.hits++;
  g.bus.emit('sfx', hit ? 'collect' : 'denied');
  if (G.tries < 3) return hit ? 'hit' : 'miss';
  g.parcGame = null;
  const prize = PRIZES[G.hits];
  if (prize && canAdd(g.S, prize, 1)) add(g, prize, 1);
  g.bus.emit('toast', prize ? `🎉 ${G.hits}/3 ! Tu gagnes : ${prize === 'barbe_papa' ? 'une barbe à papa' : prize === 'peluche' ? 'une peluche' : 'une PELUCHE GÉANTE'} !` : '0/3… Retente ta chance !');
  g.bus.emit('parcGameEnd', G);
  return 'end';
}
