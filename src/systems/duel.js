// 25/11 (demande de l'utilisateur) : duel entre deux joueurs, pour le fun, avec le combat simple de la caverne.
// On propose un duel depuis la roue d'émojis ; l'autre accepte ou refuse. Chacun garde son propre combat :
// mes coups partent par le réseau, l'autre les encaisse et renvoie ses PV. Le duel se fait avec des PV « de duel »
// (pleins au départ) : les vrais PV reviennent ensuite, personne ne finit à la clinique. Pas de butin. Logique pure.
import { TECHS, TECH_CD, CRIT_P, CRIT_MULT, ATB_RATE } from './battle.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
// 25/11 (anti-triche) : celui qui ENCAISSE calcule les dégâts (même base pour tous, l'équipement ne compte pas),
// vérifie le rythme des coups (pas plus vite que la jauge) et la recharge des techniques.
export const DUEL_HP = 100, DUEL_ATK = 12;   // 💡
const minGap = () => 0.85 * 1000 / ATB_RATE;   // un coup au plus toutes les ~2,1 s
export const DUEL_NEAR = 8;
const sceneMatch = (a, b) => (a || 'farm') === (b || 'farm');
const send = (g, payload) => g.bus.emit('net', { event: 'duel', payload: { ...payload, from: g.uid || 'moi' } });
const log = (B, t) => { B.log.push(t); if (B.log.length > 4) B.log.shift(); };
export const nearestPlayer = g => {
  let best = null, bd = DUEL_NEAR;
  for (const [id, o] of Object.entries(g.others || {})) { if ((o.scene || 'farm') !== (g.S.scene || 'farm')) continue; const d = Math.hypot(o.x - g.S.x, o.y - g.S.y); if (d < bd) { bd = d; best = id; } }
  return best;
};
export function askDuel(g, to = nearestPlayer(g)) {
  if (!to || g.battle) return false;
  g.duelAsked = to; send(g, { act: 'ask', to, name: g.S.name });
  g.bus.emit('toast', fill(MSG.duel.proposesDuel, { name: (g.others[to] && g.others[to].name) || 'ce joueur' }));
  return true;
}
export function startDuel(g, peer, name) {
  const S = g.S;
  g.battle = { id: 'duel:' + peer, duel: { peer, hp0: S.hp, maxHp0: S.maxHp, lastHit: -1e9, cd: {} }, foes: [{ type: 'duel', n: name || 'Adversaire', hp: DUEL_HP, max: DUEL_HP, atb: 0, look: g.others && g.others[peer] && g.others[peer].look }],
    hero: { atb: 0.5, defend: false }, turn: false, log: [], over: null, scene: S.scene, allies: {} };
  S.maxHp = DUEL_HP; S.hp = DUEL_HP; log(g.battle, `⚔️ Duel contre ${name || 'ton adversaire'} !`);
  g.bus.emit('battle', 'start'); g.bus.emit('sfx', 'hurt');
  return g.battle;
}
// Ce que je fais pendant un duel (appelé par heroAct).
export function duelAct(g, a) {
  const B = g.battle, S = g.S, f = B.foes[0], peer = B.duel.peer;
  if (a.act === 'attack' || a.act === 'tech') {
    const T = a.act === 'tech' && TECHS[a.tech];
    send(g, { act: 'hit', to: peer, tech: T ? a.tech : null }); log(B, `${T ? T.i : '⚔️'} Tu frappes ${f.n} !`); f.hurt = 1; g.bus.emit('battleFx', { kind: 'heroHit', foe: 0, icon: T ? T.i : '⚔️' });
  } else if (a.act === 'defend') send(g, { act: 'hp', to: peer, hp: S.hp });
  else if (a.act === 'flee') { send(g, { act: 'flee', to: peer }); log(B, '🏳️ Tu abandonnes le duel.'); B.over = 'fled'; g.bus.emit('battle', 'fled'); }
  else send(g, { act: 'hp', to: peer, hp: S.hp });
  return true;
}
// Messages reçus.
export function onDuel(g, p) {
  if (!p || p.to !== (g.uid || 'moi')) return false;
  const B = g.battle, S = g.S;
  if (p.act === 'ask') {
    if (B) { send(g, { act: 'no', to: p.from }); return true; }
    g.bus.emit('say', { name: '⚔️ Duel', color: '#d8b04a', lines: [`${String(p.name || 'Un joueur').slice(0, 20)} te propose un duel, pour le fun !`], choices: ['⚔️ J’accepte !', 'Non merci.'],
      onChoose: i => { if (i === 0 && !g.battle) { send(g, { act: 'go', to: p.from, name: S.name }); startDuel(g, p.from, p.name); } else send(g, { act: 'no', to: p.from }); } });
    return true;
  }
  if (p.act === 'go' && g.duelAsked === p.from && !B) { g.duelAsked = null; startDuel(g, p.from, p.name); return true; }
  if (p.act === 'no') { g.duelAsked = null; g.bus.emit('toast', MSG.duel.duelRefuse); return true; }
  if (!B || !B.duel || B.duel.peer !== p.from || B.over) return false;
  B.duel.goneSince = null;   // il est bien là
  const f = B.foes[0];
  if (p.act === 'hit') {
    const now = g.now(), D = B.duel, T = p.tech && TECHS[p.tech];
    if (now - D.lastHit < minGap()) return false;   // trop rapide : ignoré
    for (const k in D.cd) if (D.cd[k] > 0) D.cd[k]--;
    if (p.tech && (!T || D.cd[p.tech] > 0)) return false;   // technique inconnue ou pas rechargée : ignorée
    if (T) D.cd[p.tech] = TECH_CD; D.lastHit = now;
    const crit = g.rnd() < CRIT_P, dmg = Math.max(1, Math.round(DUEL_ATK * (T ? T.mult : 1) * (0.85 + g.rnd() * 0.3) * (crit ? CRIT_MULT : 1) * (B.hero.defend ? 0.5 : 1)));
    S.hp = Math.max(0, S.hp - dmg); f.anim = 1; g.bus.emit('battleFx', { kind: 'foeHit', foe: 0, dmg, crit, parry: !!B.hero.defend }); log(B, `${f.n} frappe : −${dmg} ❤️${crit ? ' 💥 Critique !' : ''}${B.hero.defend ? ' (paré)' : ''}`);
    g.bus.emit('sfx', 'hurt'); g.bus.emit('battle', 'hit');
    send(g, { act: 'hp', to: p.from, hp: S.hp });
    if (S.hp <= 0) { log(B, '💫 Tu as perdu le duel !'); B.over = 'lose'; send(g, { act: 'ko', to: p.from }); g.bus.emit('battle', 'lose'); }
  } else if (p.act === 'hp') f.hp = Math.max(0, Math.min(f.max, +p.hp || 0));
  else if (p.act === 'ko' || p.act === 'flee') { f.hp = p.act === 'ko' ? 0 : f.hp; log(B, p.act === 'ko' ? `🏆 Tu as gagné le duel contre ${f.n} !` : `🏳️ ${f.n} abandonne : tu gagnes !`); B.over = 'win'; g.bus.emit('sfx', 'levelup'); g.bus.emit('battle', 'win'); }
  return true;
}
// Fin du duel : les vrais PV reviennent.
export function closeDuel(g) { const B = g.battle; g.S.maxHp = B.duel.maxHp0; g.S.hp = Math.min(g.S.maxHp, B.duel.hp0); g.battle = null; g.bus.emit('battle', 'close'); return B.over; }
// 25/11 : sûreté — si l'adversaire se déconnecte ou quitte la zone, le duel s'annule (plus d'écran bloqué).
// 26/11 : pas d'annulation sur une absence passagère (message en retard, reconnexion) : l'adversaire doit être parti
// depuis DUEL_GONE_MS. Avant, un duel s'annulait dès qu'il manquait un instant (et on était « sorti » du duel).
export const DUEL_GONE_MS = 8000;
export function duelTick(g) {
  const B = g.battle; if (!B || !B.duel || B.over) return false;
  const o = (g.others || {})[B.duel.peer], D = B.duel, now = g.now();
  if (o && (o.scene == null || sceneMatch(o.scene, B.scene))) { D.goneSince = null; return false; }
  if (D.goneSince == null) { D.goneSince = now; return false; }
  if (now - D.goneSince < DUEL_GONE_MS) return false;
  log(B, '🏳️ Ton adversaire est parti : duel annulé.'); B.over = 'fled'; g.bus.emit('battle', 'fled');
  return true;
}
