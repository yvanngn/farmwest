// 20/12 (histoire de l'utilisateur, à la voix) : Ed, ancien cow-boy chasseur de primes. Il risquait sa vie ; il rencontre Suzie, tombe
// amoureux et raccroche. Ils ont Jade. Barman au saloon, il entend chaque soir des histoires de cow-boys et regrette un peu sa vie d'avant.
// 3 : l'aider pendant un rush au saloon (servir les clients) · 5 : une bagarre au saloon, des combats ; on découvre qu'il manie le revolver
// · 8 : il offre un verre et raconte son passé · 10 : il cherche un remplaçant à mi-temps pour redevenir cow-boy la moitié du temps. 🆕 textes de Claude.
export const ED2_ETAPES = [
  { id: 'rush', h: 3, titre: 'Le coup de feu du soir',
    lignes: ['Ce soir, c’est la folie ! Tout le ranch est venu boire.', 'Tu peux me donner un coup de main ? Sers les clients, je m’occupe du bar.'],
    fin: ['Ouf ! On s’en est sortis. Tu as l’étoffe d’un vrai barman.', 'Tiens, ta part des pourboires.'] },
  { id: 'bagarre', h: 5, titre: 'La bagarre du saloon',
    lignes: ['Des bandits de passage cherchent la bagarre. Ils cassent tout !', 'Aide-moi à les mettre dehors. Je te couvre.'],
    fin: ['…', 'Quoi ? Tu n’as jamais vu un barman tirer ?', 'Disons que… j’ai eu une autre vie. Une autre fois, je te raconterai.'] },
  { id: 'passe', h: 8, titre: 'Un verre avec Ed',
    lignes: ['Assieds-toi. C’est moi qui offre.', 'Avant, j’étais chasseur de primes. J’en ai ramené, des bandits, morts ou vifs.', 'Je risquais ma peau tous les jours. Et puis j’ai rencontré Suzie.', 'Pour elle, j’ai rangé mon revolver. On a eu Jade. C’était le bonheur.', 'Mais la routine s’est installée. Et chaque soir, derrière ce bar, j’entends les cow-boys raconter leurs aventures…', 'Je crois que mon ancienne vie me manque. Ne le dis pas à Suzie.'] },
  { id: 'equilibre', h: 10, titre: 'Moitié barman, moitié cow-boy',
    lignes: ['J’ai réfléchi. Je ne veux pas choisir entre le saloon et les pistes.', 'Il me faudrait quelqu’un pour tenir le bar à mi-temps. Quelqu’un de confiance.', 'Mets une annonce au panneau d’affichage de la place pour moi ?'],
    fin: ['Quelqu’un a répondu à l’annonce ! Un apprenti. Il commence demain.', 'Le matin, je pars aux mines, et lui tient le bar. L’après-midi et le soir, je reviens servir.', 'Merci. Grâce à toi, je n’ai plus besoin de regretter.'] }
];
export const ED2_RUSH = 6;   // 💡 clients à servir
export const ED2_BANDITS = 3;   // 💡 bandits à mettre dehors (combats)
export const ED2_TXT = {
  servi: '🍺 Client servi ({n}/{t}).', rushFini: '🍺 Tous les clients sont servis ! Va voir Ed.', clients: '🤠',
  banditsVaincus: '💥 Les bandits sont dehors ! Ed range un revolver sous le comptoir…',
  annonce: '📌 Tu as affiché l’annonce d’Ed : « Cherche barman à mi-temps. »', annonceFaite: 'Reviens voir Ed demain pour savoir si quelqu’un a répondu.',
  pasAnnonce: 'Il faut afficher l’annonce au panneau de la place.'
};
