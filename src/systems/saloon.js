// 23/11 (demande de l'utilisateur) : le saloon d'Ed — bar, scène, table de jeu, cuisine (on y entrera plus tard).
// Franck, un peu accro, joue souvent le soir à la table de jeu. On peut faire avec lui des parties de black jack :
// 5 $ la partie, en 5 manches ; si on gagne plus de manches que lui, on remporte 10 $ (la mise doublée). Logique pure (g.rnd).
import { FRANCK_JEU } from '../data/npcs.js';

export const SALOON_NAME = 'BALOON';   // 25/11 (l'utilisateur) : le saloon d'Ed s'appelle « Baloon » (le saloon Baloon)
export const BJ_BET = 5, BJ_WIN = 10, BJ_ROUNDS = 5;
export const GAME_SEAT = { x: 26, y: 18.8, dir: 1 };          // Franck, assis au sud de la table de jeu (tuiles J)
export const FRANCK_FROM = 1200, FRANCK_TO = 1410;          // 💡 20 h → 23 h 30, presque tous les soirs
// 17/12 (l'utilisateur) : des danseuses de cancan sur la scène, le soir 💡 de 18 h à 23 h
export const CANCAN = { de: 1080, a: 1380, x: [28.5, 31.5, 35.5, 38.5], y: 6.2 };
export const cancan = S => S.scene === 'bar' && S.minute >= CANCAN.de && S.minute < CANCAN.a;

// Franck au saloon : le soir, sauf le dimanche (💡) et sauf s'il fait sa petite sortie de la quête « Aider Franck à sortir ».
export function franckAtSaloon(g) {
  const S = g.S, n = g.npcs && g.npcs.franck; if (!n) return false;
  const d = ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1), sunday = (d - 1) % 7 === 6;
  if (S.minute < FRANCK_FROM || S.minute >= FRANCK_TO || sunday || n.justOut || (n.scene && n.scene !== 'none' && n.scene !== n.home)) return false;
  n.scene = 'bar'; n.x = GAME_SEAT.x; n.y = GAME_SEAT.y; n.dir = GAME_SEAT.dir; n.walking = false;
  return true;
}

// Cartes : 2 à 10, valet / dame / roi = 10, as = 11 ou 1.
const NAMES = ['As', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Valet', 'Dame', 'Roi'];
export const draw = g => (g.rnd() * 13) | 0;
export const cardName = c => NAMES[c];
export function handValue(h) {
  let v = 0, aces = 0;
  for (const c of h) { if (c === 0) { aces++; v += 11; } else v += Math.min(10, c + 1); }
  while (v > 21 && aces) { v -= 10; aces--; }
  return v;
}
// Franck tire jusqu'à 17.
export function dealerPlay(g, h) { while (handValue(h) < 17) h.push(draw(g)); return h; }
// Qui gagne la manche : 1 le joueur, -1 Franck, 0 égalité.
export function roundResult(me, him) {
  const a = handValue(me), b = handValue(him);
  if (a > 21) return -1; if (b > 21) return 1;
  return a > b ? 1 : a < b ? -1 : 0;
}

const show = h => h.map(cardName).join(' + ') + ` (${handValue(h)})`;
// Une partie : say(lines, extra) affiche une bulle de Franck (avec choix).
export const BJ_PER_DAY = 5;   // 25/11 (l'utilisateur) : 5 parties par jour au plus avec Franck
const dayIndex = S => (S.year || 1) * 1000 + (S.season || 0) * 100 + (S.day || 1);   // (pas d'import de time.js : boucle d'imports)
export const bjLeft = S => { const d = dayIndex(S), b = S.blackjack; return BJ_PER_DAY - (b && b.day === d ? b.n : 0); };
export function startBlackjack(g, say) {
  const S = g.S;
  if (bjLeft(S) <= 0) { say([FRANCK_JEU.assez]); return 'assez'; }
  if ((S.money || 0) < BJ_BET) { say([FRANCK_JEU.pauvre]); return 'pauvre'; }
  { const d = dayIndex(S); S.blackjack = S.blackjack && S.blackjack.day === d ? { day: d, n: S.blackjack.n + 1 } : { day: d, n: 1 }; }
  S.money -= BJ_BET; g.bus.emit('sfx', 'coin');
  const P = { round: 0, me: 0, him: 0 };
  const next = () => {
    if (P.round >= BJ_ROUNDS) return finish();
    P.round++; const me = [draw(g), draw(g)], him = [draw(g), draw(g)];
    const turn = () => {
      const v = handValue(me);
      if (v > 21) return end(-1, `Tu as ${show(me)} : tu dépasses 21 !`);
      say([`Manche ${P.round} / ${BJ_ROUNDS} — toi ${P.me}, Franck ${P.him}. Tes cartes : ${show(me)}. Franck montre : ${cardName(him[0])}.`],
        { choices: ['🃏 Carte', '✋ Je reste'], onChoose: i => { if (i === 0) { me.push(draw(g)); turn(); } else { dealerPlay(g, him); const r = roundResult(me, him); end(r, `Toi : ${show(me)} · Franck : ${show(him)}.`); } } });
    };
    const end = (r, head) => {
      if (r > 0) P.me++; else if (r < 0) P.him++;
      say([head, r > 0 ? FRANCK_JEU.manchePerdue : r < 0 ? FRANCK_JEU.mancheGagnee : FRANCK_JEU.egalite], { onEnd: next });
    };
    turn();
  };
  const finish = () => {
    let res = 'perdu';
    if (P.me > P.him) { S.money += BJ_WIN; res = 'gagne'; g.bus.emit('sfx', 'coin'); say([`${P.me} manches à ${P.him}.`, FRANCK_JEU.gagne]); }
    else if (P.me === P.him) { S.money += BJ_BET; res = 'nul'; say([`${P.me} manches partout.`, FRANCK_JEU.nul]); }
    else say([`${P.him} manches à ${P.me} pour Franck.`, FRANCK_JEU.perdu]);
    P.res = res; g.lastBlackjack = P; g.bus.emit('hud');
  };
  next();
  return P;
}

// Parler à Franck au saloon : sa réplique, puis la proposition de partie.
export function franckSaloonTalk(g, n, say, line) {
  say([line || FRANCK_JEU.salut], { choices: [`🃏 Une partie de black jack ? (${BJ_BET} $)`, 'Rien.'], onChoose: i => { if (i === 0) startBlackjack(g, say); } });
  return 'saloon';
}
