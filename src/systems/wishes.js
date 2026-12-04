import { MSG } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)
// 27/11 (lot 12, [28]) : la fontaine du rond-point. On y jette 1 $ et elle murmure une prédiction au hasard.
// Les quatre premières viennent de l'utilisateur ; les autres sont 💡 (à valider dans DIALOGUES_NOUVELLES.md). Logique pure.
export const WISH_PRICE = 1;
export const WISHES = [
  'Il existerait un zoo, quelque part au-delà du musée…',
  'Un jour, tu sauras fabriquer des armes.',
  'Il paraît qu’il y a une licorne boss…',
  'Un fantôme rôde…',
  'Au fond de la caverne, plus tu descends, plus les trésors brillent.',
  'Un troll passe parfois dans la grande forêt. Garde quelques pièces sur toi.',
  'Quelqu’un dans ce village cache un coffre en or.',
  'Les champignons les plus rares poussent quand les saisons changent.',
  'Un poisson légendaire n’attend que ta canne.',
  'Ta maison sera bientôt trop petite pour tous tes rêves.'
];
export function throwCoin(g) {
  const S = g.S;
  if (S.money < WISH_PRICE) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', MSG.wishes.fautMoinsPour); return false; }
  S.money -= WISH_PRICE; const t = WISHES[Math.floor(g.rnd() * WISHES.length) % WISHES.length];
  (S.wishes ||= { n: 0 }).n++;
  g.bus.emit('sfx', 'pick'); g.bus.emit('say', { name: '⛲ La fontaine', color: '#7ac8e8', lines: ['🪙 Plouf ! La pièce scintille au fond de l’eau…', '« ' + t + ' »'] });
  return true;
}
