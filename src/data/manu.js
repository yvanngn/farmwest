// 19/12 (histoire de l'utilisateur) : Manu, le Maire. Antipathique, pas un bon fond : il rêve d'un ranch plus grand et de racheter
// tous les bâtiments de la ville. Il n'y arrivera pas : il reste maire et riche (sa destitution, plus tard peut-être).
// 3 cœurs 💡 ses plans du grand ranch (matériaux pour ses enclos) · 5 cœurs 💡 ses offres de rachat portées à Ed et Michou, qui refusent
// · 8 cœurs 💡 la banque, et les dettes de Franck dedans · 10 cœurs (l'utilisateur) : il recule, et efface les dettes de Franck contre une somme énorme.
// 🆕 textes de Claude, 💡 valeurs.
export const MANU_ETAPES = [
  { id: 'ranch', h: 3, titre: 'Le grand ranch du Maire',
    lignes: ['Regarde ces plans. Mon ranch, trois fois plus grand. Des enclos jusqu’à la rivière.', 'Commence par le nouvel enclos, sur la pelouse du ranch : 200 bois et 120 pierres, et du marteau. Tu seras payé… en considération.'],
    fin: ['Parfait. Les enclos avancent.', 'Un jour, tout ce que tu vois d’ici m’appartiendra. Souviens-toi que tu étais de mon côté.'] },
  { id: 'offres', h: 5, titre: 'Les offres du Maire',
    lignes: ['J’ai deux lettres à faire porter. Une pour Ed, au saloon, une pour Michou, au magasin.', 'Des offres de rachat. Généreuses. Ils seraient fous de refuser.'],
    fin: ['Ils ont refusé ? Tous les deux ?', 'Peu importe. Tout le monde finit par avoir besoin d’argent. Harry l’a bien compris, lui.'] },
  { id: 'banque', h: 8, titre: 'Ce que vise le Maire',
    lignes: ['Tu veux savoir ? La banque. Si je la rachète, je tiens toutes les dettes de la ville.', 'Celles de Harry. Celles de Franck. Celles de tous ceux qui ont eu un jour besoin d’un coup de main.', 'Et quand on tient les dettes, on tient les gens.'] },
  { id: 'dettes', h: 10, titre: 'Le prix de Franck', argent: 50000,
    lignes: ['Tu viens me parler de Franck ? Tu as du culot.', 'Très bien. Ses dettes, je les efface… contre 50 000 $. Pas un sou de moins.'],
    fin: ['50 000 $… Tu es plus têtu que je ne pensais.', 'Les dettes de Franck sont effacées. Et la banque… attendra.', 'Mais je reste le Maire. Ne l’oublie pas.'] }
];
export const MANU_TXT = {
  lettres: '✉️ Les deux offres du Maire, pour Ed et pour Michou.',
  ed: ['Une offre du Maire pour mon saloon ?', 'Dis-lui qu’il peut se la garder. Ce saloon, c’est toute ma vie.'],
  michou: ['Racheter mon magasin ? Manu ?', 'Jamais. Je préfère fermer plutôt que de travailler pour lui.'],
  chantier: '🔨 Le nouvel enclos du Maire',
  manque: 'Pour l’enclos, il faut 200 bois et 120 pierres dans ton sac.',
  fini: '🐎 Le nouvel enclos du Maire est bâti ! Va le lui dire.',
  plusDeLettre: 'Tu n’as plus la lettre du Maire.',
  pasAssez: 'Il te manque de l’argent : il en faut {n} $.'
};
// Le nouvel enclos (3 cœurs) : sur la pelouse au nord du ranch, bâti au marteau avec les matériaux dans le sac (💡 place, coups, chevaux)
export const ENCLOS_MANU = { x0: 20, y0: 3, x1: 32, y1: 9, coups: 30, besoin: { wood: 200, stone: 120 }, chevaux: ['#5a3a22', '#e8e0d0', '#3a2a20'] };
