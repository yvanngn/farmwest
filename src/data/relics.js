// 25/11 (demande de l'utilisateur) — niveau 8 : le musée. Tout a été volé ; les objets sont uniques et se trouvent
// dans les petits tas (1 % 💡), jamais avant le niveau 8, jamais deux fois. Quatre collections. Récompenses : plus tard.
export const COLLECTIONS = [
  { id: 'trex', n: 'Le squelette de T-rex', i: '🦖', items: [
    ['rx_crane', 'Crâne de T-rex', '🦴'], ['rx_cotes', 'Côtes de T-rex', '🦴'], ['rx_patte', 'Patte de T-rex', '🦴'], ['rx_queue', 'Queue de T-rex', '🦴']] },
  { id: 'tableaux', n: 'Les tableaux', i: '🖼️', items: [
    ['tb_joconde', 'La Joconde qui louche', '🖼️'], ['tb_nuit', 'La Nuit étoilée… en plein jour', '🖼️'], ['tb_cri', 'Le Cri… qui rit', '🖼️'], ['tb_perle', 'La Jeune Fille au cornichon', '🖼️']] },
  { id: 'statues', n: 'Les statues', i: '🗿', items: [
    ['st_penseur', 'Le Penseur qui bâille', '🗿'], ['st_venus', 'Vénus avec ses bras', '🗿'], ['st_david', 'David en chapeau de cowboy', '🗿'], ['st_cactus', 'Le Cactus d’or', '🌵']] },
  { id: 'plantes', n: 'Les plantes rares', i: '🌿', items: [
    ['pl_rose', 'Rose de cristal', '🌹'], ['pl_cactus', 'Cactus lune', '🌵'], ['pl_orchidee', 'Orchidée fantôme', '🌸'], ['pl_fougere', 'Fougère millénaire', '🌿']] }
];
export const RELICS = Object.fromEntries(COLLECTIONS.flatMap(c => c.items.map(([id, n, i]) => [id, { n, i, col: c.id }])));
