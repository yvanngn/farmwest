// 18/12 (décision de l'utilisateur) : coup parfait. Avec l'appui maintenu sur un arbre ou un caillou, juste avant le dernier coup
// une étincelle brille ; relâcher à ce moment donne un bois ou une pierre en plus, avec un son à part, sans XP en plus. Rester appuyé
// casse normalement. L'étincelle est éphémère (g.spark, hors de S). Logique pure.
import { CFG } from '../config.js';
import { hitFactor } from './level.js';

export const PARFAIT = { debut: 0.4, fin: 1 };   // 💡 fenêtre : de 40 % à 100 % du délai entre deux coups (≈ 0,26 s à 0,65 s)
const delai = g => CFG.HIT_MS * hitFactor(g.S || {});
// Après un coup qui laisse l'objet à un coup de casser, si le bouton est maintenu : l'étincelle.
export function sparkAfterHit(g, o, x, y, tier, nature = false) {
  g.spark = null;
  if (o.hp > 0 && o.hp <= tier && g.actDown != null) g.spark = { x, y, scene: g.S.scene || 'farm', t: g.now(), nature };
}
// L'étincelle brille-t-elle maintenant ? (rendu et relâcher)
export function sparkOn(g) {
  const s = g.spark; if (!s || s.scene !== (g.S.scene || 'farm')) return false;
  const dt = g.now() - s.t, ms = delai(g);
  return dt >= PARFAIT.debut * ms && dt <= PARFAIT.fin * ms;
}
// Relâcher le bouton : pendant l'étincelle, le dernier coup part tout de suite, avec le bonus. Renvoie true si c'est un coup parfait.
export function releaseHit(g, hit) {
  const s = g.spark, ok = sparkOn(g); g.spark = null;
  if (!ok) return false;
  g.parfait = true; g.lastHit = null;
  try { return hit(s) === true && g.parfaitFait === true; } finally { g.parfait = false; g.parfaitFait = false; }
}
