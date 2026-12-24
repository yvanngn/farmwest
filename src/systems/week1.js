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
// 18/12 (décision de l'utilisateur) : début au rythme du joueur : chaque lettre arrive le matin qui suit la réussite de la précédente
// (plus une par jour). Pioche contre la grange le lendemain de la première vente ; marteau d'Igor quand on a de quoi retaper la cabane ;
// Remy, le couteau et le chaudron sortent de la semaine (debut.js).
const sold = S => (S.stand && S.stand.log ? S.stand.log.length : 0);
export const CABANE_NEED = { wood: 40, stone: 15 };   // = REPAIRS.house.need (vérifié par les tests)
export const WEEK1 = [
  { lines: ['« Bienvenue à Farmwest ! Enfin quelqu’un pour reprendre cette ferme ! Personne n’en voulait, je me demande bien pourquoi… J’espère que la cabane ne t’a pas trop effrayé(e).', 'Pour ta première journée, installe-toi : la tente d’abord, puis trouve la hache : elle est au pied du grand arbre, au nord-ouest de ta ferme. Ce soir, je t’attends au ranch ! — Manu, le Maire »'],
    goals: [{ t: 'Déployer la tente à côté de la cabane', done: S => !!S.tent || isRepaired(S, 'house') }, { t: 'Trouver la hache', done: S => !!(S.tools && S.tools.axe) }, { t: 'Aller à la fête du Maire, ce soir au ranch', done: S => !!(S.quests && S.quests.fete && S.quests.fete.attended) }],
    reward: { money: 30, items: { bread: 2 } } },
  { lines: ['« Bien dormi ? Aujourd’hui, du bois : il en faudra beaucoup pour retaper ta cabane.', 'Passe dire bonjour à quelques voisins, ils sont curieux de te connaître. Et pose quelque chose à vendre sur ton étal : c’est comme ça qu’on gagne ses premiers sous ! — Manu »'],
    goals: [{ t: 'Ramasser 20 bois', done: S => tot(S, 'wood') >= 20 }, { t: 'Discuter avec 3 habitants', done: S => talks(S) >= 3 }, { t: 'Faire une première vente à l’étal', done: S => sold(S) >= 1 }],
    reward: { money: 40, items: { wood: 15 } } },
  { lines: ['« Ta première vente ! Pour fêter ça, regarde contre le mur de la grange : il paraît qu’une vieille pioche y attend quelqu’un.', 'Avec elle, casse quelques cailloux : la cabane aura besoin de pierres. — Manu »'],
    goals: [{ t: 'Trouver la pioche contre la grange', done: S => !!(S.tools && S.tools.pick) }, { t: 'Ramasser 10 pierres', done: S => tot(S, 'stone') >= 10 }],
    reward: { money: 40, items: { stone: 5 } } },
  // 03/12 (l'utilisateur) : semaine allégée, une chose à la fois ; un objectif déjà fait avant la lettre est coché d'office.
  // 24/12 (accord de l'utilisateur) : le panneau d'affichage est fermé pour l'instant → les baies de la ferme 💡
  { lines: ['« Sur ta ferme poussent des buissons de baies : elles repoussent tous les deux jours.', 'Cueilles-en, ça nourrit et ça se vend bien au début. — Manu »'],
    goals: [{ t: 'Cueillir 5 baies sur la ferme', done: S => tot(S, 'baies') >= 5 }],
    reward: { money: 50, items: { stone: 10 } } },
  { lines: ['« Tu commences à connaître du monde ! Va donc saluer ceux que tu n’as pas encore croisés, chacun a son histoire. — Manu »'],
    goals: [{ t: 'Faire connaissance avec 6 habitants', done: S => Object.values(S.social || {}).filter(r => r.talks > 0).length >= 6 }],
    reward: { money: 60, items: { wood: 20 } } },
  { lines: ['« Il est temps de retaper ta cabane ! Réunis 40 bois et 15 pierres : Igor, le forgeron, passera t’apporter un marteau dès que tu auras tout ce qu’il faut. — Manu »'],
    goals: [{ t: 'Réunir 40 bois et 15 pierres : Igor t’apporte le marteau', done: S => !!(S.tools && S.tools.hammer) || isRepaired(S, 'house') }, { t: 'Retaper la cabane', done: S => isRepaired(S, 'house') }],
    reward: { money: 60, items: { stone: 15 } } },
  { lines: ['« Une semaine déjà ! Tout le village parle de toi.', 'Il reste ta grange : rafistole-la, il paraît qu’une pelle traîne encore dedans. Bienvenue chez toi. — Manu »'],
    goals: [{ t: 'Rafistoler la grange (la pelle est dedans)', done: S => isRepaired(S, 'grange') || !!(S.tools && S.tools.shovel) }],
    reward: { money: 150, items: { potion: 1 } } }
];
export const W = S => (S.week1 ||= { v: 2, start: null, got: 0, read: 0, base: {}, done: [], doneDay: {}, readDay: {} });
import { debut2 } from './rythme.js';
export { debut2 };   // 18/12 : partie au rythme du joueur (rythme.js)
export const week1Fini = S => !!S.week1 && S.week1.done.length >= WEEK1.length;

// Au début (fin de l'intro) : la première lettre ; puis chacune le matin qui suit la réussite de la précédente (18/12).
// Vieilles parties (sans v: 2) : une par jour, jusqu'au 7e jour.
export function week1Tick(g) {
  const S = g.S, w = W(S); if (w.start == null) w.start = dayNo(S);
  const p = w.got - 1, dd = w.doneDay || {};
  const due = !debut2(S) ? Math.min(WEEK1.length, dayNo(S) - w.start + 1) : w.got === 0 ? 1 : w.got < WEEK1.length && dd[p] != null && dayNo(S) > dd[p] ? w.got + 1 : w.got;
  if (due > w.got) { w.got = due; return true; }   // la boîte aux lettres a du courrier
  return false;
}
export const week1Unread = S => !!S.week1 && S.week1.read < S.week1.got;
export function readWeek1(g) {   // appelé par la boîte aux lettres
  const S = g.S, w = W(S); if (w.read >= w.got) return false;
  const i = w.read++, L = WEEK1[i]; w.base[i] = snap(S); (w.readDay ||= {})[i] = dayNo(S);
  g.bus.emit('say', { name: `Lettre du Maire — n° ${i + 1}`, color: '#e6c34a', lines: [...L.lines, '📜 Objectifs : ' + L.goals.map(x => x.t).join(' · ')] });
  g.bus.emit('sfx', 'ui'); g.bus.emit('toast', fill(MSG.week1.nouvelleQueteSemaine, { valeur: i + 1 }));
  return true;
}
export const goalsOf = (S, i) => WEEK1[i].goals.map(x => ({ t: x.t, ok: !!(S.week1 && i < S.week1.read && x.done(S, S.week1.base[i])) }));
// Récompense quand tous les objectifs d'un jour sont faits (vérifié régulièrement)
export function week1Rewards(g) {
  const S = g.S; if (!S.week1) return 0; let n = 0;
  for (let i = 0; i < S.week1.read; i++) {
    if (S.week1.done.includes(i) || !goalsOf(S, i).every(x => x.ok)) continue;
    S.week1.done.push(i); (S.week1.doneDay ||= {})[i] = dayNo(S); n++; const R = WEEK1[i].reward;
    S.money += R.money || 0; for (const [k, q] of Object.entries(R.items || {})) add(g, k, q);
    gainPxp(g, 10, 'quest'); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.week1.jourReussiPetit, { valeur: i + 1, money: R.money })); g.bus.emit('inv');
  }
  return n;
}
