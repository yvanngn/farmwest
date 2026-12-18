// 18/12 (histoire de l'utilisateur) : l'histoire de Remy Gusto, fils abandonné d'un grand chef. Quatre temps, aux paliers de cœurs.
// 3 : une vraie tenue de chef et des ustensiles · 5 : la raiponce, au sommet de la montagne · 8 : le dodo du Far West, plat refaisable
// · 10 : la lettre jamais ouverte de son père (son plat le plus célèbre vient des spaghettis que Remy lui avait faits, petit).
// 🆕 textes de Claude, à valider ; 💡 quantités et lieux.
export const REMY_ETAPES = [
  { id: 'tenue', h: 3, titre: 'Une vraie tenue de chef', demande: { tissu: 5, iron_ore: 5 },
    lignes: ['Regarde mon tablier : plus de trous que de tissu. Et mes casseroles sont cabossées.', 'Si tu me trouvais 5 tissus et 5 minerais de fer, je me ferais une vraie tenue de chef. Et Igor me forgerait des ustensiles dignes de ce nom.'],
    fin: ['Une tenue neuve, des casseroles qui brillent… Je me sens enfin cuisinier.', 'Merci. Tu verras, mes plats vont changer.'] },
  { id: 'raiponce', h: 5, titre: 'La raiponce', demande: { raiponce: 1 },
    lignes: ['Ça fait des années que je cherche un plat. Il lui manque une herbe : la raiponce.', 'On dit qu’elle pousse tout en haut de la montagne, sur le sentier de la grotte gelée. Tu me la rapporterais ?'],
    fin: ['La raiponce… elle sent exactement comme dans mes souvenirs.', 'Goûte. Ce velouté, je le rate depuis dix ans. Le voilà enfin.'], cadeau: ['veloute_raiponce', 1] },
  { id: 'dodo', h: 8, titre: 'Le dodo du Far West', demande: { viande_dodo: 1 },
    lignes: ['Tu as déjà entendu parler du dodo du Far West ? Un gros oiseau qui ne vole pas, près du lac gelé de la montagne.', 'Personne n’en a jamais cuisiné. Rapporte-m’en, et je te ferai un plat que personne n’a goûté.'],
    fin: ['Le dodo du Far West… Laisse-moi faire.', 'Voilà : dodo rôti à la façon Gusto. Rapporte-m’en quand tu veux, je t’en referai.'], cadeau: ['plat_dodo', 1] },
  { id: 'lettre', h: 10, titre: 'La lettre', demande: null,
    lignes: ['Il faut que je te montre quelque chose. Cette lettre de mon père… je ne l’ai jamais ouverte.', 'Tu veux bien la lire avec moi ?',
      '« Mon fils. Tout le monde croit que mes spaghettis m’ont rendu célèbre. Ils viennent de toi. »',
      '« Le jour de mon anniversaire, tu m’as préparé des spaghettis, avec une sauce un peu brûlée. Je n’ai jamais rien mangé de meilleur. »',
      '« Je les ai refaits toute ma vie en pensant à toi. Pardonne-moi d’être parti. »',
      'Il… il pensait à moi. Pendant tout ce temps.',
      'Viens. On va les refaire, ses spaghettis. Avec ma sauce à moi. Et je t’apprends la recette.'],
    cadeau: ['spaghetti_gusto', 2] }
];
export const REMY_TXT = {
  refaire: 'Du dodo ? Je t’en fais un rôti, comme la dernière fois.',
  raiponce: '🌿 De la raiponce ! Remy sera content.',
  dodo: '🦤 Tu attrapes le dodo du Far West !',
  plusTard: 'Reviens me voir avec ce qu’il faut.'
};
// Où les trouver (montagne) : la raiponce sur le sentier de la grotte gelée, le dodo au bord du lac gelé (💡)
export const RAIPONCE = { scene: 'montagne', x: 40, y: 8 }, DODO = { scene: 'montagne', x: 19, y: 30, tousLes: 3 };
