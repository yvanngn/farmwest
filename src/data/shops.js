// Commerces du village : ils ne vendent que les patrons (data/patterns.js) et les ingrédients de base.
// sells = objets vendus (prix d'achat = ITEMS[id].buy).
export const SHOPS = {
  bakery: { n: 'Boulangerie', i: '🥖', sells: ['flour'] },
  butcher: { n: 'Boucherie', i: '🥩', sells: ['beef', 'ham', 'sausage'] },
  fishmonger: { n: 'Poissonnerie', i: '🐟', sells: ['fish', 'shrimp', 'salmon'] },
  stall: { n: 'Magasin général de Michou',   // 27/11 (lot 4, [6]) : tenu par Michou ; bois, pierres, fleurs communes, graines de blé et de maïs, légumes de saison
    i: '🌱', sells: ['wood', 'stone', 'paquerette', 'coquelicot', 'bleuet', 'wheat_seed', 'corn_seed', 'hay_seed', 'manteau', 'ticket_gratter', 'pommier_jeune'], seasonal: true },
  forge: { n: 'Forge d’Igor', i: '⚒️', sells: ['iron_ore'] },   // 22/12 : minerai de fer en vente   // 20/11 : plus besoin de louche
  feed: { n: 'Marchand d\'animaux', i: '🐾', sells: ['hay'] },
  saloon: { n: 'Saloon Baloon', i: '🍹', sells: ['limonade', 'jus', 'coca'] },
  troll: { n: 'Troll des bois', i: '🧌', sells: ['cuir_sanglier', 'defense_sanglier', 'tissu', 'chapeau_fourrure', 'manteau_fourrure', 'massue_troll', 'casque_cuir', 'armure_cuir', 'brassieres_cuir', 'jambieres_cuir', 'potion_force', 'coca'] }   // 27/11 (lot 9) : composants, vêtements, une arme, potion de force, coca   // 25/11 : les boissons d'Ed
};

// 20/11 (demande de l'utilisateur) : se débarrasser de ses objets.
// - (25/11 : plus de décharge) ;
// - chaque marchand rachète ce qui correspond à ce qu'il vend, à 20 % du prix, payé tout de suite (avant : 75 %).
// (l'étal reste le meilleur prix : jusqu'au double.)
export const SELL_RATE = { shop: 0.2 };
// 04/12 (demande de l'utilisateur) : la boulangerie rachète le blé et le maïs « un peu plus cher » que le prix plein (payé tout de suite). 💡 × 1,25
export const SHOP_RATE_ITEM = { bakery: { wheat: 1.25, corn: 1.25 } };   // 25/11 (l'utilisateur) : les marchands rachètent à 20 % (payé tout de suite) ; plus de décharge
const MUSH = /^(mousseron|morille|girolle|oronge|cepe|truffe_blanche|pied_mouton|trompette)_[sml]$/;
const FLOWERS = ['paquerette', 'violette', 'muguet', 'coquelicot', 'bleuet', 'lavande', 'bruyere', 'souci', 'colchique', 'perce_neige', 'hellebore', 'edelweiss'];
export const SHOP_BUYS = {
  bakery: id => ['wheat', 'flour', 'bread', 'croissant', 'corn'].includes(id),                                   // grains et pains
  butcher: id => ['beef', 'ham', 'sausage', 'bone', 'ragout'].includes(id),                                     // viandes
  fishmonger: (id, it) => !!it.fishItem || ['fish', 'shrimp', 'salmon', 'soupe_poisson'].includes(id),         // poissons
  stall: (id, it) => !!it.cloth || !!it.seed || !!it.veg || id === 'wood' || id === 'stone' || MUSH.test(id) || FLOWERS.includes(id) || ['carrot', 'corn', 'berry', 'berry_cooked', 'mure', 'mure_grillee', 'confiture_mures', 'confiture_baies', 'tisane', 'truffle', 'barbe_papa', 'bonnet'].includes(id),   // magasin général : graines et produits de la terre
  forge: id => id === 'stone' || /_ore$/.test(id) || ['ruby', 'emerald', 'bague_cuivre'].includes(id),         // pierre, minerais, pierres précieuses
  feed: id => ['straw', 'wool', 'rabbit_wool', 'egg', 'slime'].includes(id),                                    // marchand d'animaux : produits des bêtes
  carpenter: id => ['wood', 'fence'].includes(id),                                                              // charpentier : bois
};
export const SHOP_NAMES = { bakery: 'la boulangerie', butcher: 'la boucherie', fishmonger: 'la poissonnerie', stall: 'le magasin général', forge: 'la forge', feed: 'le marchand d’animaux', carpenter: 'le charpentier' };
