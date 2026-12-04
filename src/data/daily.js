// Quête journalière du panneau d'affichage (dès le 2e jour). Le 1er jour de quête est toujours simple.
// 💡 objets, quantités et récompenses proposés par Claude.
export const DAILY_FROM = 2;      // jour de la partie où le panneau propose sa première quête
// (CHEST_QUEST_FROM supprimé le 17/11 : plus de quête du bijou ; le coffre est une quête principale)
export const DAILY_FIRST = { item: 'wood', qty: 10, reward: 50 };   // 04/12 (proposition G, accord de l'utilisateur : « légèrement ») : récompenses × 0,8
export const DAILY_POOL = [
  { item: 'wood', qty: 15, reward: 65 },
  { item: 'stone', qty: 10, reward: 65 },
  { item: 'berry', qty: 6, reward: 40 },
  { item: 'wheat', qty: 6, reward: 75 }   // 23/11 : plus de feu de camp demandé (on ne peut plus en fabriquer)
];
