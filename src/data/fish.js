// Poissons. 04/12 (demande de l'utilisateur) : chaque eau a ses poissons, et chaque saison les siens ; eau douce (étang de la
// ferme, rivière de la ville, lac gelé de la montagne) et mer (plage, port). Dans chaque coin, un poisson cher et très rare.
// zones, saisons (0-3), heures (minutes), w = rareté (poids du tirage), size = taille (cm) : plus on ferre vite, plus il est gros.
// serie : 1 = la première série (la quête de Rouky « un poisson de chaque sorte » ; une prochaine série aura sa propre quête).
// 💡 espèces, prix et chances proposés par Claude (à valider). Tous les poissons se mangent (énergie et vie) et se cuisent.
const P = (id, n, i, p, zones, seasons, w, size, from = 360, to = 1560) => ({ id, n, i, p, zones, seasons, w, size, from, to, serie: 1 });
const TOUTES = [0, 1, 2, 3];
export const FISH = [
  // ── étang de la ferme (eau douce)
  P('gardon', 'Gardon', '🐟', 20, ['etang'], [0, 1, 2], 10, [10, 25], 360, 1320),
  P('carpe', 'Carpe', '🐟', 45, ['etang'], TOUTES, 6, [25, 70]),
  P('tanche', 'Tanche', '🐟', 35, ['etang'], [1, 2], 7, [20, 45]),
  P('perche', 'Perche', '🐠', 30, ['etang'], [0, 3], 8, [15, 35]),
  P('brochet', 'Brochet', '🐊', 110, ['etang'], [2, 3], 2, [50, 110], 1080, 1560),
  P('carpe_koi', 'Carpe koï dorée', '🐠', 320, ['etang'], TOUTES, .35, [30, 60]),   // rare
  // ── rivière de la ville (eau douce)
  P('goujon', 'Goujon', '🐟', 15, ['riviere'], TOUTES, 10, [8, 15]),
  P('truite', 'Truite', '🐟', 50, ['riviere'], [0, 1, 2], 7, [20, 50]),
  P('ablette', 'Ablette', '🐟', 18, ['riviere'], [1, 2], 9, [8, 18]),
  P('chevesne', 'Chevesne', '🐟', 32, ['riviere'], [3, 0], 7, [20, 50]),
  P('anguille', 'Anguille', '🐍', 90, ['riviere', 'etang'], TOUTES, 2, [40, 100], 1260, 1560),
  P('saumon', 'Saumon sauvage', '🐟', 240, ['riviere'], [2], .5, [50, 100]),   // rare
  P('esturgeon', 'Esturgeon', '🐟', 420, ['riviere'], [3, 1], .25, [90, 200]),   // très rare
  // ── lac gelé de la montagne (eau douce)
  P('omble', 'Omble des glaces', '🐟', 80, ['lac'], TOUTES, 6, [20, 50]),
  P('coregone', 'Corégone', '🐟', 45, ['lac'], [0, 1, 2], 8, [20, 45]),
  P('ombre', 'Ombre arctique', '🐟', 65, ['lac'], [0, 1], 5, [25, 45]),
  P('truite_givre', 'Truite givrée', '🐟', 120, ['lac'], [3], 2, [30, 70], 360, 1080),
  P('cristivomer', 'Cristivomer géant', '🐟', 300, ['lac'], [1, 2], .4, [60, 120]),   // rare
  P('lotte_bleue', 'Lotte bleue', '🐡', 220, ['lac'], [3], .6, [40, 90], 1200, 1560),   // rare
  // ── la mer, depuis la plage
  P('sardine', 'Sardine', '🐟', 18, ['mer'], TOUTES, 12, [10, 20], 360, 1140),
  P('maquereau', 'Maquereau', '🐟', 35, ['mer'], [0, 1], 8, [20, 40]),
  P('dorade', 'Dorade', '🐠', 60, ['mer'], [1, 2], 5, [25, 50], 480, 1080),
  P('bar', 'Bar', '🐟', 55, ['mer'], [2, 3], 6, [30, 70]),
  P('sole', 'Sole', '🐟', 50, ['mer'], [3, 0], 5, [25, 45]),
  P('pieuvre', 'Pieuvre', '🐙', 140, ['mer'], [2, 3], 1.5, [40, 120], 1140, 1560),
  P('hippocampe', 'Hippocampe doré', '🐠', 350, ['mer'], TOUTES, .3, [10, 20]),   // très rare
  // ── la mer, depuis les quais du port (eaux profondes)
  P('merlu', 'Merlu', '🐟', 30, ['port'], TOUTES, 9, [25, 60]),
  P('cabillaud', 'Cabillaud', '🐟', 40, ['port'], [2, 3, 0], 7, [30, 80]),
  P('raie', 'Raie', '🐟', 70, ['port'], [0, 1], 4, [40, 100]),
  P('thon', 'Thon', '🐟', 160, ['port'], [1], 1.5, [80, 200], 600, 960),
  P('homard', 'Homard', '🦞', 260, ['port'], [3, 0], .5, [25, 50]),   // rare
  P('espadon', 'Espadon', '🐟', 380, ['port'], [1, 2], .3, [120, 300])   // très rare
];
export const ZONE_NAMES = { etang: "l'étang de la ferme", riviere: 'la rivière de la ville', lac: 'le lac gelé (montagne)', mer: 'la mer (plage)', port: 'le port' };
export const EAU_DOUCE = ['etang', 'riviere', 'lac'];
