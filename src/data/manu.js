// 19/12 (histoire de l'utilisateur) : Manu, le Maire. Antipathique, pas un bon fond : il rêve d'un ranch plus grand et de racheter
// tous les bâtiments de la ville. Il n'y arrivera pas : il reste maire et riche (sa destitution, plus tard peut-être).
// 3 cœurs 💡 ses plans du grand ranch (matériaux pour ses enclos) · 5 cœurs 💡 ses offres de rachat portées à Ed et Michou, qui refusent
// · 8 cœurs 💡 la banque, et les dettes de Franck dedans · 10 cœurs (l'utilisateur) : il recule, et efface les dettes de Franck contre une somme énorme.
// 🆕 textes de Claude, 💡 valeurs.
export const MANU_ETAPES = [
  { id: 'ranch', h: 3, titre: 'Le grand ranch du Maire', demande: { wood: 200, stone: 120 },
    lignes: ['Regarde ces plans. Mon ranch, trois fois plus grand. Des enclos jusqu’à la rivière.', 'Il me faut 200 bois et 120 pierres pour les enclos. Tu seras payé… en considération.'],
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
  pasAssez: 'Il te manque de l’argent : il en faut {n} $.'
};
