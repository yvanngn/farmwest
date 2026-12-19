// 19/12 (histoire de l'utilisateur) : Hailey, l'infirmière débordée. 🆕 textes de Claude, 💡 valeurs.
// 3 cœurs : agrandir la clinique (matériaux) · 5 cœurs : des plantes rares pour ses remèdes (l'achillée des crêtes, prairie de la montagne)
// · 8 cœurs : une balade en forêt, attaqués par des bêtes (combat calé sur le niveau) : on gagne, mais blessé(e) ; elle nous soigne et
// retrouve le sens de son métier · 10 cœurs : son secret (infirmière pour sa mère) et elle prend une aide à la clinique. Recette : la tisane d'énergie.
export const HAILEY_ETAPES = [
  { id: 'clinique', h: 3, titre: 'Une clinique plus grande', demande: { wood: 150, stone: 80, iron_ore: 15 },
    lignes: ['Regarde-moi cette clinique : deux lits, et la file d’attente jusque dans la rue.', 'Si on l’agrandissait… Il me faudrait 150 bois, 80 pierres et 15 minerais de fer. Tu m’aiderais ?'],
    fin: ['Une vraie salle de soins, et des lits en plus… Je vais enfin pouvoir respirer.', 'Merci. Vraiment.'] },
  { id: 'plantes', h: 5, titre: 'L’achillée des crêtes', demande: { achillee: 3 },
    lignes: ['Mes remèdes me prennent des heures. Avec l’achillée des crêtes, ils iraient deux fois plus vite.', 'Elle pousse dans la prairie de la montagne, au-delà de la rivière. Il m’en faudrait 3.'],
    fin: ['De l’achillée bien fraîche ! Tiens, goûte cette tisane : elle redonne de l’énergie.', 'Je t’en apprendrai la recette… enfin, je t’en garderai toujours un peu.'], cadeau: ['tisane_hailey', 3] },
  { id: 'balade', h: 8, titre: 'Une journée de repos',
    lignes: ['Je n’en peux plus. Je n’ai pas pris un jour de repos depuis des mois.', 'Tu viens marcher avec moi en forêt ? Juste une heure…'],
    apres: ['Tu saignes ! Ne bouge pas, laisse-moi faire.', '… Voilà. Tu vois, je sais encore pourquoi je fais ce métier.'] },
  { id: 'secret', h: 10, titre: 'Le secret de Hailey',
    lignes: ['Je peux te dire un secret ? Je n’ai jamais voulu être infirmière. C’était le rêve de ma mère.', 'Elle est morte de maladie quand j’étais petite. J’ai fait ce métier pour elle.', 'Mais l’autre jour, en te soignant… j’ai compris que c’était devenu mon choix à moi.', 'Alors j’ai pris une aide à la clinique. Je vais enfin pouvoir souffler un peu.'] }
];
export const HAILEY_TXT = { achillee: '🌼 De l’achillée des crêtes !', attaque: 'Des bêtes surgissent des fourrés !', blesse: 'Tu as gagné… mais tu es blessé(e).' };
// L'achillée : trois touffes dans la prairie de la montagne, une par jour (💡 places)
export const ACHILLEE = [{ scene: 'mont_prairie', x: 31, y: 8 }, { scene: 'mont_prairie', x: 30, y: 32 }, { scene: 'mont_prairie', x: 20, y: 21 }];   // au bout des sentiers de la prairie
