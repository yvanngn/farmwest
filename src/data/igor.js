// 19/12 (histoire de l'utilisateur, décidée à l'oral) : l'histoire d'Igor, le forgeron. Quatre temps, aux paliers de cœurs.
// 3 : beaucoup de fer, sans dire pourquoi · 5 : c'était pour des fers à cheval ; défi au lancer de fer à cheval (recette : une belle épée)
// · 8 : on lui a tiré dans la cheville, c'était Jessie Jade (son avis paraît ensuite dans la Gazette)
// · 10 (secret) : sa cheville est en bois ; 2 lingots d'or (le métal le plus rare de la carrière) pour s'en forger une en métal.
// 🆕 textes de Claude, à valider ; 💡 quantités.
export const IGOR_ETAPES = [
  { id: 'fer', h: 3, titre: 'Du fer, beaucoup de fer', demande: { iron_ore: 30 },
    lignes: ['Dis-moi… tu pourrais me trouver du minerai de fer ? Beaucoup. Une trentaine.', 'Pourquoi ? Ça, c’est mon affaire. Rapporte-le-moi, c’est tout.'],
    fin: ['Trente minerais de fer. Parfait.', 'Ne me regarde pas comme ça. Tu sauras bientôt à quoi ils servent.'] },
  { id: 'fers', h: 5, titre: 'Les fers à cheval', jeu: true,
    lignes: ['Tu te demandais pour le fer ? Regarde : des fers à cheval. Des dizaines.', 'Et un fer à cheval, ça se ferre… ou ça se lance ! Un piquet planté dans le sable, trois lancers chacun.', 'Je te défie. Si tu me bats, je te forge une belle épée.'],
    revanche: ['Alors, on remet ça ? Trois lancers chacun, et cette fois je ne te ferai pas de cadeau.'],
    fin: ['Tu m’as battu… Personne ne m’avait battu depuis des années !', 'Promis, c’est promis : voilà le plan de mon épée. Fonds du fer en lingots au gros four, et forge-la.'],
    perdu: ['Ha ! Pas encore assez fort. Reviens quand tu veux ta revanche.'],
    recettes: ['epee_igor', 'lingot_fer'] },
  { id: 'jessie', h: 8, titre: 'La cheville',
    lignes: ['Tu as remarqué que je boite un peu ? Ce n’est pas un accident.', 'On m’a tiré dans la cheville, il y a longtemps. Je connais le visage de celle qui a tiré : Jessie Jade.', 'Elle se cache quelque part au fond de la caverne. Le jour où son avis de recherche paraîtra dans la Gazette… attrape-la. Livre-la à Jojo.'],
    dejaPrise: ['Elle se cache… non. Elle est en prison, maintenant. C’est toi qui l’as livrée à Jojo, sans même savoir. Merci.'] },
  { id: 'cheville', h: 10, titre: 'La cheville de bois', demande: { lingot_or: 2 },
    lignes: ['Je vais te dire un secret. Personne ne le sait.', 'Ma cheville, celle où Jessie m’a tiré dessus… elle est en bois. Cachée dans ma botte.', 'Je rêve d’une vraie cheville en métal. Il me faudrait 2 lingots d’or, le métal le plus rare de la carrière.', 'Fonds 5 minerais d’or au gros four pour un lingot. Je t’apprends.'],
    fin: ['Deux lingots d’or… Tu les as trouvés.', 'Laisse-moi faire. Le marteau, l’enclume, et voilà.', 'Regarde : je marche ! Sans boiter ! Merci. Tu es {le seul|la seule} à savoir. Garde-le pour toi.'],
    recettes: ['lingot_or'] }
];
export const IGOR_TXT = {
  relever: '🧲 Relever le défi', lancer: '🧲 Lancer', plusTard: 'Plus tard.',
  titreJeu: 'Lancer de fer à cheval',
  aide: 'Touche une fois pour la direction, une fois pour la force. Fais mieux qu’Igor !',
  lui: 'Igor : {n}', toi: 'Toi : {n}', battu: 'Igor gagne… On recommence !',
  fondre: 'Igor t’apprend à fondre le fer en lingots au gros four.'
};
// Recettes du gros four (systems/forge.js) apprises auprès d'Igor 💡
export const IGOR_FORGE_RECETTES = {
  lingot_fer: { in: { iron_ore: 5 } },
  lingot_or: { in: { gold_ore: 5 } },
  lanterne_fer: { in: { lingot_fer: 1, tissu: 1 } },   // 26/12 (validé par l'utilisateur) 💡
  // 22/12 (demande de l'utilisateur) : 3 armes chères (patrons à la forge) 💡
  sabre_cuivre: { in: { copper_ore: 40, zinc_ore: 20, wood: 30 } },
  epee_cobalt: { in: { lingot_cobalt: 6, lingot_fer: 6, wood: 30 } },
  hache_guerre: { in: { lingot_argent: 6, lingot_nickel: 6, lingot_or: 4, wood: 50 } },
  lingot_cobalt: { in: { cobalt_ore: 5 } }, lingot_nickel: { in: { nickel_ore: 5 } }, lingot_argent: { in: { silver_ore: 5 } },   // 22/12 : quête du train 💡
  epee_igor: { in: { lingot_fer: 4, wood: 5 } },
  // 24/12 (demande de l'utilisateur) : armures forgées, plus elles protègent, plus les composants sont rares 💡
  armure_fer: { in: { lingot_fer: 6, cuir_sanglier: 4 } },
  armure_nickel: { in: { lingot_nickel: 8, lingot_fer: 4, cuir_sanglier: 4 } },
  armure_cobalt: { in: { lingot_cobalt: 10, lingot_argent: 3, cuir_sanglier: 6 } }
};
// Igor au lancer de fer à cheval : chance de chaque résultat par lancer (0, 1, 2 ou 3 points) 💡
export const IGOR_LANCER = [.2, .35, .3, .15];
