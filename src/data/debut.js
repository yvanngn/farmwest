// 18/12 (décisions de l'utilisateur) : début au rythme du joueur : courriers qui suivent ses progrès (systems/debut.js)
// et objets perdus des chariots spéciaux (systems/chariots.js). Textes 🆕 écrits par Claude (registre, groupe AUTRES).
export const DEBUT_TXT = {
  faucilleTitre: 'Courrier de l’étal du marché',
  faucille: ['« Ton blé est mûr, bravo ! Pour la récolte, voici une faucille : avec elle, tout le champ se fauche d’un coup. — L’étal du marché »', '📎 Pièce jointe : une faucille 🔪'],
  haileyTitre: 'Lettre de Hailey',
  hailey: ['« Bonjour, c’est Hailey. On m’a dit que tu travaillais dur sur ta ferme : n’oublie pas de souffler un peu !', 'Et si les sous manquent, ton étal est là pour ça : pose quelques bûches ou des baies, les passants achètent volontiers. — Hailey »'],
  remyTitre: 'Lettre du Maire',
  remy: ['« Remy, au restaurant, a un souci avec son four. Va le voir, il a sûrement besoin d’un coup de main ! — Manu »'],
};
// 💡 Objets perdus (simples) et leur propriétaire (habitants existants), réplique de remerciement 🆕.
export const PERDUS = {
  perdu_pince: { to: 'igor', nom: 'Igor', merci: 'Ma vieille pince de forge ! Je la cherchais partout. Merci, vraiment.' },
  perdu_hamecons: { to: 'rouky', nom: 'Rouky', merci: 'Ma boîte d’hameçons ! Rox et moi, on te doit une belle prise.' },
  perdu_louche: { to: 'cuistot', nom: 'Remy', merci: 'Ma louche préférée ! Sans elle, ma soupe n’a plus le même goût. Merci !' },
  perdu_montre: { to: 'chef', nom: 'Manu', merci: 'Ma montre à gousset ! Je croyais bien l’avoir perdue pour de bon. Merci !' },
  perdu_rabot: { to: 'harry', nom: 'Harry', merci: 'Mon rabot ! Il était tombé de la charrette, sûrement. Merci, c’est gentil.' },
};
export const PERDU_POINTS = 60;   // 💡 amitié pour un objet rendu (une discussion = 20)
