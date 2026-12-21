// 25/11 (demande de l'utilisateur) — niveau 8 : le musée. Tout a été volé ; les objets sont uniques et se trouvent
// dans les petits tas (1 %, validé), jamais avant le niveau 8, jamais deux fois. Quatre collections. Récompenses : plus tard.
export const COLLECTIONS = [
  { id: 'tableaux', n: 'Les tableaux', i: '🖼️', items: [   // 03/12 (l'utilisateur) : 10 tableaux célèbres, version western
    ['tb_joconde', 'La Joconde en cowgirl', '🖼️'], ['tb_nuit', 'La Nuit étoilée sur le désert', '🖼️'], ['tb_cri', 'Le Cri du coyote', '🖼️'], ['tb_perle', 'La Jeune Fille à l’étoile de shérif', '🖼️'],
    ['tb_venus', 'La Naissance de Vénus dans l’abreuvoir', '🖼️'], ['tb_tournesols', 'Les Tournesols en pot de cactus', '🖼️'], ['tb_vague', 'La Grande Vague de sable', '🖼️'], ['tb_adam', 'La Création du lasso', '🖼️'],
    ['tb_ronde', 'La Ronde de nuit du shérif', '🖼️'], ['tb_napoleon', 'Bonaparte franchissant le canyon', '🖼️']] },
  { id: 'statues', n: 'Les sculptures', i: '🗿', items: [   // 03/12 (l'utilisateur) : 10 sculptures célèbres, version western
    ['st_penseur', 'Le Penseur sur sa selle', '🗿'], ['st_venus', 'La Vénus de Milo en poncho', '🗿'], ['st_david', 'David en chapeau de cowboy', '🗿'], ['st_victoire', 'La Victoire de Samothrace aux ailes de vautour', '🗿'],
    ['st_moai', 'Le Moaï à moustache', '🗿'], ['st_liberte', 'La Statue de la Liberté au lasso', '🗽'], ['st_sphinx', 'Le Sphinx de Gizeh en sombrero', '🗿'], ['st_discobole', 'Le Discobole au fer à cheval', '🗿'],
    ['st_pieta', 'Le Cheval de bronze de Marc Aurèle', '🗿'], ['st_nefertiti', 'Le Buste de Néfertiti au bandana', '🗿']] },
  { id: 'plantes', n: 'Les plantes rares', i: '🌿', items: [
    ['pl_rose', 'Rose de cristal', '🌹'], ['pl_cactus', 'Cactus lune', '🌵'], ['pl_orchidee', 'Orchidée fantôme', '🌸'], ['pl_fougere', 'Fougère millénaire', '🌿'],
    ['pl_lotus', 'Lotus d’or', '🪷'], ['pl_tournesol', 'Tournesol de nuit', '🌻'], ['pl_bonsai', 'Bonsaï de mille ans', '🌳'], ['pl_trefle', 'Trèfle à sept feuilles', '🍀'],
    ['pl_dionee', 'Dionée géante', '🌱'], ['pl_champi', 'Champignon lumineux', '🍄']] },   // 03/12 : 10 pièces
  { id: 'egypte', n: 'L’Égypte ancienne', i: '🏺', items: [
    ['eg_masque', 'Masque d’or du pharaon', '👑'], ['eg_scarabee', 'Scarabée de jade', '🪲'], ['eg_canope', 'Vase canope', '🏺'], ['eg_ankh', 'Croix ânkh', '☥'],
    ['eg_papyrus', 'Papyrus du Livre des morts', '📜'], ['eg_chat', 'Statuette de chat Bastet', '🐈'], ['eg_sphinx', 'Petit sphinx avec son nez', '🗿'], ['eg_momie', 'Momie de crocodile', '🐊'], ['eg_obelisque', 'Obélisque miniature', '🗿'], ['eg_oeil', 'Œil d’Horus en lapis-lazuli', '🧿']] }
];
// 03/12 (l'utilisateur) : sixième collection, les métaux uniques et rares
COLLECTIONS.push({ id: 'metaux', n: 'Les métaux rares', i: '⚙️', items: [   // 03/12 : spécimens bruts, métaux inventés (les lingots seront ceux du jeu)
  ['mt_meteorite', 'Météorite d’étoile filante', '☄️'], ['mt_pepite', 'Pépite d’or géante', '🪙'], ['mt_argent', 'Arbre d’argent natif', '🥈'], ['mt_cuivre', 'Fougère de cuivre natif', '🟠'],
  ['mt_bismuth', 'Cristal de bismuth', '🌈'], ['mt_lunargent', 'Lunargent', '🌙'], ['mt_braisium', 'Braisium', '🔥'], ['mt_givrite', 'Givrite', '❄️'],
  ['mt_verdacier', 'Verdacier', '🟢'], ['mt_orichalque', 'Orichalque des sables', '🟤']] });
// 22/12 (l'utilisateur) : les lettres du Golden Richard, rejetées par la mer dans des bouteilles (data/golden.js), au mur du musée
import { LETTRES } from './golden.js';
COLLECTIONS.push({ id: 'golden', n: 'Les lettres du Golden Richard', i: '⚓', mur: true, items: LETTRES.map(L => [L.id, L.n, '📜']) });
// 22/12 (l'utilisateur) : le squelette de T-rex ne fait plus partie du musée (pas de doublon) : il se reconstitue avec les fouilles
// de fossiles (systems/fossiles.js) ; complet, il devient un décor pour la ferme.
export const TREX_COL = { id: 'trex', n: 'Le squelette de T-rex', i: '🦖', items: [
    ['rx_crane', 'Crâne de T-rex', '🦴'], ['rx_machoire', 'Mâchoire de T-rex', '🦴'], ['rx_dent', 'Dent de T-rex', '🦷'], ['rx_cotes', 'Côtes de T-rex', '🦴'],
    ['rx_bras', 'Petit bras de T-rex', '🦴'], ['rx_patte', 'Patte de T-rex', '🦴'], ['rx_bassin', 'Bassin de T-rex', '🦴'], ['rx_queue', 'Queue de T-rex', '🦴'],
    ['rx_cou', 'Vertèbres du cou de T-rex', '🦴'], ['rx_griffe', 'Griffe de T-rex', '🦴']] };   // 03/12 (l'utilisateur) : 10 pièces
export const RELICS = Object.fromEntries(COLLECTIONS.flatMap(c => c.items.map(([id, n, i]) => [id, { n, i, col: c.id }])));
