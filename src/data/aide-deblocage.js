// 04/12 (demande de l'utilisateur) : l'onglet ❓ Aide se débloque petit à petit, au fil de la découverte du jeu (sinon il
// dévoile tout et noie le joueur d'informations). Chaque rubrique du manuel (titre de docs/MANUEL.md) s'ouvre quand le joueur
// a vu le lieu, eu l'outil ou atteint le niveau correspondant. Une rubrique sans règle est visible dès le début.
import { levelOf } from '../systems/level.js';
const vu = (S, ...z) => !!S.vus && (S.vus['*'] || z.some(x => S.vus[x]));
const niv = S => levelOf(S.pxp || 0);
const outil = (S, t) => !!(S.tools && S.tools[t] > 0);
const RUBRIQUES = [   // [début du titre, condition]
  ['Équipement', S => Object.values(S.equip || {}).some(Boolean)],
  ['À plusieurs', S => !!(S.game && S.game.mode === 'multi')],
  ['Ressources', S => !!(S.stats && (S.stats.wood || S.stats.stone))],
  ['Petits tas', S => outil(S, 'shovel')],
  ['La carrière', S => vu(S, 'carriere', 'carriere_haut')],
  ['Le dédale profond', S => vu(S, 'dedale')],
  ['La forêt', S => vu(S, 'foret')],
  ['La caverne', S => vu(S, 'wild')],
  ['Combat', S => outil(S, 'sword') || !!(S.stats && S.stats.monsters)],
  ['Le poulailler', S => niv(S) >= 3],
  ['Sara', S => vu(S, 'shop_animals')],
  ['Vendre', S => vu(S, 'place')],
  ['Fabriquer et cuisiner', S => (S.recipes || []).length > 0 || vu(S, 'resto')],
  ['L’alchimie', S => niv(S) >= 9],
  ['Pêche', S => outil(S, 'rod')],
  ['Niveaux et expérience', S => niv(S) >= 2],
  ['Niveaux 11 et 12', S => niv(S) >= 10],
  ['Habitants et amitié', S => Object.values(S.social || {}).some(r => r && r.talks)],
  ['La région', S => Object.keys(S.vus || {}).length >= 4 || vu(S, '*')],
  ['Le centre-ville', S => vu(S, 'town')],
  ['Le village', S => vu(S, 'rondpoint', 'quartier')],
  ['La fête d', S => vu(S, 'ranch')],
  ['Jade et Bynou', S => vu(S, 'quartier')],
  ['Golgolas', S => vu(S, 'golgolas')],
  ['Le musée', S => vu(S, 'musee', 'musee_int')],
  ['Le zoo', S => vu(S, 'zoo')],
  ['Raoul', S => vu(S, 'shop_market')],
  ['Borne d’arcade', S => vu(S, 'bar')],
  ['Les fêtes de l', S => !!S.fetes && Object.keys(S.fetes).length > 0],   // 04/12 : après la première fête
  ['Le sentier du nord', S => vu(S, 'sentier', 'cimetiere')],
  ['L\'année 2', S => (S.year || 1) >= 2],
  ['Duel entre joueurs', S => !!(S.game && S.game.mode === 'multi')],
];
export function aideVisible(S, titre) { const r = RUBRIQUES.find(([d]) => String(titre).startsWith(d)); return !r || !S || !!r[1](S); }
export const RUBRIQUES_AIDE = RUBRIQUES.map(([d]) => d);
