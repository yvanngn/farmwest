// 27/11 (soir, chantier « début du jeu », choix de l'utilisateur) : la première semaine. Chaque matin, du jour 1 au jour 7,
// une lettre du Maire arrive dans la boîte aux lettres avec 2 ou 3 objectifs du jour (suivis dans ⭐ Quêtes) ; quand ils sont
// tous faits, une petite récompense. Textes 🆕 (écrits par Claude, à valider dans l'éditeur). Valeurs 💡. Logique pure.
import { isRepaired } from './repair.js';
import { stats } from './stats.js';
import { add } from './inventory.js';
import { gainPxp, level } from './level.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const dayNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
const talks = S => Object.values(S.social || {}).reduce((a, r) => a + (r.talks || 0), 0);
const tot = (S, k) => { const v = stats(S)[k]; return typeof v === 'object' ? sum(v) : (v || 0); };   // 03/12 : depuis le début de la partie (déjà fait = coché)
const sum = o => Object.values(o || {}).reduce((a, n) => a + n, 0);
// Compteurs relevés quand on lit la lettre (les objectifs comptent ce qu'on fait APRÈS l'avoir lue)
export const snap = S => { const T = stats(S); return { wood: T.wood || 0, stone: T.stone || 0, talks: talks(S), crafted: sum(T.crafted), harvest: sum(T.harvest), sold: (S.stand && S.stand.log ? S.stand.log.length : 0) }; };
const d = (S, b, k) => (k === 'talks' ? talks(S) : k === 'sold' ? (S.stand && S.stand.log ? S.stand.log.length : 0) : k === 'crafted' || k === 'harvest' ? sum(stats(S)[k]) : (stats(S)[k] || 0)) - ((b && b[k]) || 0);

// Les 7 lettres (🆕) : lignes, objectifs { t, done(S, base) }, récompense
export const WEEK1 = [
  { lines: ['« Bienvenue à Farmwest ! Enfin quelqu’un pour reprendre cette ferme ! Personne n’en voulait, je me demande bien pourquoi… J’espère que la cabane ne t’a pas trop effrayé(e).', 'Pour ta première journée, installe-toi : la tente d’abord, puis trouve la pioche et la hache, quelque part sur ta ferme : la pioche n’est pas loin de la grange, la hache est au pied du grand arbre, au nord-ouest. Ce soir, je t’attends au ranch ! — Manu, le Maire »'],
    goals: [{ t: 'Déployer la tente à côté de la cabane', done: S => !!S.tent || isRepaired(S, 'house') }, { t: 'Trouver la pioche et la hache', done: S => !!(S.tools && S.tools.pick && S.tools.axe) }, { t: 'Aller à la fête du Maire, ce soir au ranch', done: S => !!(S.quests && S.quests.fete && S.quests.fete.attended) }],
    reward: { money: 30, items: { bread: 2 } } },
  { lines: ['« Bien dormi ? Aujourd’hui, du bois et des pierres : il en faudra beaucoup pour retaper ta cabane.', 'Et passe dire bonjour à quelques voisins, ils sont curieux de te connaître ! — Manu »'],
    goals: [{ t: 'Ramasser 20 bois', done: S => tot(S, 'wood') >= 20 }, { t: 'Ramasser 10 pierres', done: S => tot(S, 'stone') >= 10 }, { t: 'Discuter avec 3 habitants', done: S => talks(S) >= 3 }],
    reward: { money: 40, items: { wood: 15 } } },
  // 03/12 (l'utilisateur) : semaine allégée, une chose à la fois ; un objectif déjà fait avant la lettre est coché d'office.
  { lines: ['« Sur la place, le panneau d’affichage : les habitants y laissent leurs demandes.', 'Réponds à l’une d’elles, c’est la meilleure façon de te faire connaître. — Manu »'],
    goals: [{ t: 'Répondre à une demande du panneau d’affichage', done: S => tot(S, 'demandes') >= 1 }],
    reward: { money: 50, items: { stone: 10 } } },
  { lines: ['« Remy, au restaurant, a un souci avec son four. Va le voir, il a sûrement besoin d’un coup de main ! — Manu »'],
    goals: [{ t: 'Passer voir Remy au restaurant', done: S => (S.recipes || []).includes('chaudron') || !!(S.social && S.social.cuistot && S.social.cuistot.talks) || !!S.resto?.knife }, { t: 'Aider Remy à réparer son four', done: S => !!S.resto?.knife || !!S.tools?.knife }],
    reward: { money: 60, items: { carrot_seed: 5 } } },
  { lines: ['« Tu commences à connaître du monde ! Va donc saluer ceux que tu n’as pas encore croisés, chacun a son histoire. — Manu »'],
    goals: [{ t: 'Faire connaissance avec 6 habitants', done: S => Object.values(S.social || {}).filter(r => r.talks > 0).length >= 6 }],
    reward: { money: 60, items: { wood: 20 } } },
  { lines: ['« Remy t’a parlé du chaudron ? Fabrique-le, cueille quelques baies et fais-les cuire : rien de tel qu’une bonne confiture ! — Manu »'],
    goals: [{ t: 'Récupérer le chaudron', done: S => (S.pots || []).length > 0 || ((S.inv || {}).chaudron || 0) > 0 }, { t: 'Faire cuire des baies au chaudron', done: S => (S.recipes || []).some(r => /^confiture/.test(r)) }],
    reward: { money: 30, items: { wood: 20, stone: 15 } } },   // 13/12 (l'utilisateur) : plus de graines de blé ; un peu de bois, de pierre et de sous
  { lines: ['« Une semaine déjà ! Tout le village parle de toi.', 'Il est temps de retaper ta cabane et ta grange pour de bon. Bienvenue chez toi. — Manu »'],
    goals: [{ t: 'Retaper la cabane', done: S => isRepaired(S, 'house') }, { t: 'Rafistoler la grange (la pelle est dedans)', done: S => !!(S.tools && S.tools.shovel) }],
    reward: { money: 150, items: { potion: 1 } } }
];
export const W = S => (S.week1 ||= { start: null, got: 0, read: 0, base: {}, done: [] });

// Au début (fin de l'intro) et chaque matin : la lettre du jour arrive (une par jour, jusqu'au 7e jour).
export function week1Tick(g) {
  const S = g.S, w = W(S); if (w.start == null) w.start = dayNo(S);
  const due = Math.min(WEEK1.length, dayNo(S) - w.start + 1);
  if (due > w.got) { w.got = due; return true; }   // la boîte aux lettres a du courrier
  return false;
}
export const week1Unread = S => !!S.week1 && S.week1.read < S.week1.got;
export function readWeek1(g) {   // appelé par la boîte aux lettres
  const S = g.S, w = W(S); if (w.read >= w.got) return false;
  const i = w.read++, L = WEEK1[i]; w.base[i] = snap(S);
  g.bus.emit('say', { name: `Lettre du Maire — jour ${i + 1}`, color: '#e6c34a', lines: [...L.lines, '📜 Objectifs du jour : ' + L.goals.map(x => x.t).join(' · ')] });
  g.bus.emit('sfx', 'ui'); g.bus.emit('toast', fill(MSG.week1.nouvelleQueteSemaine, { valeur: i + 1 }));
  return true;
}
export const goalsOf = (S, i) => WEEK1[i].goals.map(x => ({ t: x.t, ok: !!(S.week1 && i < S.week1.read && x.done(S, S.week1.base[i])) }));
// Récompense quand tous les objectifs d'un jour sont faits (vérifié régulièrement)
export function week1Rewards(g) {
  const S = g.S; if (!S.week1) return 0; let n = 0;
  for (let i = 0; i < S.week1.read; i++) {
    if (S.week1.done.includes(i) || !goalsOf(S, i).every(x => x.ok)) continue;
    S.week1.done.push(i); n++; const R = WEEK1[i].reward;
    S.money += R.money || 0; for (const [k, q] of Object.entries(R.items || {})) add(g, k, q);
    gainPxp(g, 10, 'quest'); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.week1.jourReussiPetit, { valeur: i + 1, money: R.money })); g.bus.emit('inv');
  }
  return n;
}
