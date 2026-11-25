// 25/11 — niveau 12 : les enclos du zoo (données pures).
import { FISH } from './fish.js';
// Enclos : rectangle de clôture (x, y, l, h) et animal.
export const ENCLOS = [
  { id: 'lion', n: 'Le lion', i: '🦁', x: 2, y: 3, w: 7, h: 6, eats: ['viande_marmotte'], food: 'de la viande' },
  { id: 'girafe', n: 'La girafe', i: '🦒', x: 10, y: 3, w: 7, h: 6, eats: ['carrot'], food: 'des carottes' },
  { id: 'elephant', n: 'L’éléphant', i: '🐘', x: 19, y: 3, w: 7, h: 6, eats: ['hay'], food: 'du foin' },
  { id: 'singe', n: 'Le singe', i: '🐒', x: 27, y: 3, w: 6, h: 6, eats: ['corn'], food: 'du maïs' },
  { id: 'zebre', n: 'Le zèbre', i: '🦓', x: 2, y: 14, w: 7, h: 6, eats: ['wheat'], food: 'du blé' },
  { id: 'ours', n: 'L’ours', i: '🐻', x: 19, y: 14, w: 7, h: 6, eats: ['berry'], food: 'des baies' },
  { id: 'pingouin', n: 'Les manchots', i: '🐧', x: 27, y: 14, w: 6, h: 6, eats: ['fish', ...FISH.map(f => f.id)], food: 'du poisson' }
];
