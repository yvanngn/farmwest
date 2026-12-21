// 22/12 (l'utilisateur) : la grande quête de fin de la v1.0 : RÉPARER LE TRAIN saboté par Red Rhum. C'est Igor qui la donne.
// Beaucoup d'argent, de bois, de pierres, des lingots rares, et des pièces : dans la montagne (le Vieux Grizzly des cimes),
// dans la caverne (le Mille-pattes de cristal) et dans les dédales. Une fois réparé, le train mènera à la zone des Indiens (v1.1).
// Quantités, chances et textes : propositions de Claude (💡 / 🆕).
export const TRAIN_BESOIN = { money: 20000, wood: 1000, stone: 1000, lingot_fer: 10, lingot_cobalt: 10, lingot_nickel: 10, lingot_argent: 5,
  chaudiere: 1, sifflet_vapeur: 1, piston: 1, bielles: 1, roue_motrice: 1, manometre: 1 };   // 💡
export const PIECES_DEDALE = { carriere: 'roue_motrice', dedale: 'manometre' }, PIECE_DEDALE_CHANCE = .02;   // 💡 par caillou cassé, une fois la quête lancée
export const GRIZZLY = { scene: 'mont_cache', x: 15, y: 12, r: 2.2 };   // 💡 au milieu de la zone cachée de la montagne
export const TRAIN_TXT = {
  lance: ['Le train… J’ai regardé ce qu’il a, à la gare. Quelqu’un s’en est donné à cœur joie.', 'Je peux le réparer. Mais ça va être un sacré chantier, le plus gros de ma vie.', 'Il me faut de l’argent, du bois, des pierres, des lingots de fer, de cobalt, de nickel et d’argent. Je t’apprends à fondre ces métaux au gros four.', 'Et des pièces que je ne sais pas forger : la chaudière et le sifflet d’un vieux wagon tombé dans un ravin de la montagne, gardé par un ours énorme ; le piston et les bielles, au fond de la caverne, là où vit une bête de cristal ; une roue motrice et un manomètre, perdus dans les dédales de la carrière.', 'Apporte-moi tout ça, petit à petit. Je garde le compte.'],
  depot: '🚂 Tu donnes à Igor : {liste}',
  reste: 'Il me manque encore : {liste}',
  rien: 'Tu n’as rien de ce qu’il me faut sur toi. Reviens avec du bois, des pierres, des lingots ou des pièces.',
  fini: ['C’est tout ! Il ne me reste plus qu’à tout monter.', '…', 'Écoute ! Le sifflet ! Le train est réparé !', 'La diligence repart de la gare. Et le train… il pourra bientôt t’emmener vers l’ouest, plus loin que tout ce que tu connais.'],
  finToast: '🚂 Le train est réparé ! La diligence repart de la gare.',
  quai: '🚂 Le train est prêt. La voie vers l’ouest s’ouvrira bientôt…',
  pieceDedale: '⚙️ Une pièce de train enfouie sous le caillou : {objet} !',
  grizzly: '🐻 Un grognement énorme… Le Vieux Grizzly des cimes garde l’épave du wagon !',
  grizzlyRepos: 'L’épave du wagon, au fond du ravin. Le grizzly est parti… pour aujourd’hui.',
  titre: '🚂 Réparer le train'
};
