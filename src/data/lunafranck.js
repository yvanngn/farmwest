// 19/12 (histoires de l'utilisateur) : Luna, l'ancienne télégraphiste, et Franck, le coursier endetté. 🆕 textes de Claude, 💡 valeurs.
// Luna : 3 cœurs son vieux télégraphe · 5 cœurs on le répare (cuivre) → commandes par télégraphe · 8 cœurs un télégramme
// mystérieux (indice en avance sur le rendez-vous de Franck, jamais obligatoire) · 10 cœurs elle s'installe sur son terrain du quartier.
// Franck : 3 cœurs 💡 ses dettes de jeu · 5 cœurs il laisse échapper un « rendez-vous » (le soir, derrière la banque, chaque semaine)
// → on y trouve un papier de sa main · 8 cœurs Manu le tient par ses dettes · 10 cœurs il renonce, avoue à Jojo, devient notre allié.
export const LUNA_ETAPES = [
  { id: 'telegraphe', h: 3, titre: 'Le vieux télégraphe',
    lignes: ['Tu veux voir un secret ? Sous mon lit, j’ai gardé mon vieux poste de télégraphe.', 'Il ne marche plus. Mais certaines nuits, j’ai l’impression d’entendre encore les messages passer…'] },
  { id: 'repare', h: 5, titre: 'Réparer le télégraphe', demande: { copper_ore: 6 },
    lignes: ['Si je remplaçais les fils, il pourrait remarcher. Il me faudrait 6 minerais de cuivre.'],
    fin: ['Écoute… tac, tac-tac. Il remarche !', 'Si tu veux, je t’envoie des commandes en ville. Ce qu’on ne trouve pas ici arrive le lendemain par la poste. Contre paiement, bien sûr.'] },
  { id: 'message', h: 8, titre: 'Le télégramme mystérieux',
    lignes: ['Cette nuit, j’ai capté un drôle de message. Pas pour moi. Écoute :', '« LE COUP SUR LA BANQUE. LE {jour}, APRÈS LA DERNIÈRE PARTIE. DERRIÈRE LA BANQUE. »', 'Quelqu’un prépare un mauvais coup. Je n’ose pas en parler au shérif sans preuve…'] },
  { id: 'terrain', h: 10, titre: 'Le terrain de Luna',
    lignes: ['Ça y est ! J’ai assez économisé : le Maire m’a vendu un terrain vacant, dans le quartier.', 'Il y a déjà un potager… mais pas encore de maison. Tu m’aiderais à la construire ?'] },
  // 19/12 (l'utilisateur) : quête secondaire : l'aider à bâtir sa maison sur son terrain (💡 quantités)
  { id: 'maison', h: 10, titre: 'La maison de Luna', demande: { wood: 120, stone: 60, iron_ore: 10, tissu: 6 },
    lignes: ['Pour ma maison, il me faudrait 120 bois, 60 pierres, 10 minerais de fer et 6 tissus pour les rideaux.', 'Prends ton temps, je ne bouge pas d’ici !'],
    fin: ['Une vraie maison, à moi… Je n’arrive pas à y croire.', 'Merci. Sans toi, je serais encore derrière mon guichet à rêver.'] }
];
// Ce qu'on peut commander par télégraphe (💡 prix), livré le lendemain
export const TELEGRAPHE = [['ruby', 350], ['emerald', 350], ['gold_ore', 120], ['copper_ore', 30], ['corn_seed', 20]];
export const FRANCK_ETAPES = [
  { id: 'dettes', h: 3, titre: 'Les dettes de Franck',
    lignes: ['Le black jack… J’ai encore perdu ma paie de la semaine.', 'Je dois de l’argent à des gens. Beaucoup. Mais ça va s’arranger, t’en fais pas.'] },
  { id: 'rendezvous', h: 5, titre: 'Un rendez-vous important',
    lignes: ['Pas ce soir, j’ai… un rendez-vous important. Le {jour}, après la dernière partie.', 'Oublie ce que j’ai dit.'] },
  { id: 'manu', h: 8, titre: 'Celui qui tient Franck',
    lignes: ['Tu as trouvé mon papier… Oui. C’est moi qui voulais faire le coup sur la banque.', 'Tout l’argent que je dois, c’est à Manu. Il m’a dit : « Tu paies avant la fin du mois, ou tu dis adieu à ton travail. »', 'Je n’ai jamais volé de ma vie. Je ne sais plus quoi faire.'] },
  { id: 'allie', h: 10, titre: 'Franck renonce',
    lignes: ['J’ai réfléchi à ce que tu m’as dit. Je ne ferai pas ce coup.', 'Je suis allé tout raconter à Jojo. Il m’a laissé une chance.', 'Alors maintenant, c’est moi qui te dois quelque chose. Si tu te bats contre une grosse bête, je serai là. Je cogne fort, tu sais.'] }
];
export const LF_TXT = {
  commande: 'Le télégraphe',
  quoi: 'Qu’est-ce que je commande ?',
  pasAssez: 'Tu n’as pas assez d’argent.',
  envoye: 'C’est envoyé ! Ça arrivera demain matin par la poste.',
  arrive: '📦 Ta commande par télégraphe est arrivée : {objet}.',
  papier: '📄 Un papier tombé derrière la banque… le plan d’un coup, de la main de Franck !',
  vide: 'La maison est vide. Luna a déménagé dans sa maison neuve, sur son terrain.',
  rate: 'Il n’y a personne. Le rendez-vous, c’était le {jour}, le soir.'
};
// Le rendez-vous : derrière la banque, le soir (💡 jour de la semaine et heure), chaque semaine
// Terrains vacants du quartier (pour Luna, puis pour les futurs habitants) : panneau planté, potager une fois Luna installée (💡 places)
export const LOTS = [{ x: 34, y: 4, qui: 'luna' }, { x: 34, y: 12 }];
// 19/12 (soir) : Luna déménage dans sa maison neuve (porte, place de jour 💡)
export const LUNA_NEUVE = { porte: { x: 33, y: 3 }, devant: { x: 33.5, y: 4.4 }, jour: { x: 31.5, y: 4.4 } };
export const RDV = { jour: 4, de: 21 * 60, a: 23 * 60 };   // vendredi (0 = lundi), de 21 h à 23 h
