// 18/12 (décisions de l'utilisateur) : début au rythme du joueur : courriers qui suivent ses progrès (systems/debut.js)
// et objets perdus des chariots spéciaux (systems/chariots.js). Textes 🆕 écrits par Claude (registre, groupe AUTRES).
export const DEBUT_TXT = {
  faucilleTitre: 'Courrier de l’étal du marché',
  faucille: ['« Ton blé est mûr, bravo ! Pour la récolte, voici une faucille : avec elle, tout le champ se fauche d’un coup. — L’étal du marché »', '📎 Pièce jointe : une faucille 🔪'],
  haileyTitre: 'Lettre de Hailey',
  hailey: ['« Bonjour, c’est Hailey. On m’a dit que tu travaillais dur sur ta ferme : n’oublie pas de souffler un peu ! — Hailey »'],
  // 18/12 (13 h 41, décision de l'utilisateur) : après 2 jours sans progrès, Hailey rappelle ce qui manque pour l'étape en cours (une lettre par étape du Maire).
  haileyEtapes: [
    ['« Bonjour, c’est Hailey ! Tu t’installes doucement ? Pour bien commencer : déploie ta tente à côté de la cabane, et va chercher la hache au pied du grand arbre, au nord.', 'Et ne manque pas la fête du Maire, le soir au ranch : tout le village sera là. — Hailey »'],
    ['« Bonjour, c’est Hailey ! Manu m’a parlé de sa lettre : il te faut du bois, une petite discussion avec trois voisins, et une première vente.', 'Pour ça, pose quelques bûches ou des baies sur ton étal : les passants achètent volontiers. — Hailey »'],
    ['« Bonjour, c’est Hailey ! As-tu regardé contre le mur de la grange ? La vieille pioche t’y attend.', 'Avec elle, casse quelques cailloux : il te faut des pierres pour la cabane. — Hailey »'],
    ['« Bonjour, c’est Hailey ! Le panneau d’affichage, sur la place, est couvert de demandes des habitants.', 'Réponds à l’une d’elles : c’est la meilleure façon de te faire connaître. — Hailey »'],
    ['« Bonjour, c’est Hailey ! Il reste des habitants que tu n’as pas encore salués.', 'Fais un tour en ville et dis bonjour à six d’entre eux : chacun a son histoire. — Hailey »'],
    ['« Bonjour, c’est Hailey ! Igor attend que tu aies 40 bois et 15 pierres pour t’apporter son marteau.', 'Encore quelques arbres et quelques cailloux, et ta cabane sera retapée ! — Hailey »'],
    ['« Bonjour, c’est Hailey ! Ta grange a bien besoin d’être rafistolée.', 'Prends ton marteau : il paraît qu’une pelle traîne encore dedans. — Hailey »'],
  ],
  remyTitre: 'Lettre du Maire',
  remy: ['« Ta première récolte de blé, bravo ! Remy, au restaurant, a justement besoin de farine, et son four lui donne du souci.', 'Va le voir, il a sûrement besoin d’un coup de main ! — Manu »'],
  faucilleShop: 'Faucille', faucilleInfo: 'fauche tout le champ mûr d’un coup', acheter: 'Acheter',
};
// 💡 Objets perdus (simples) et leur propriétaire (habitants existants), réplique de remerciement 🆕.
export const PERDUS = {
  perdu_pince: { to: 'igor', nom: 'Igor', merci: 'Ma vieille pince de forge ! Je la cherchais partout. Merci, vraiment.' },
  perdu_hamecons: { to: 'rouky', nom: 'Rouky', merci: 'Ma boîte d’hameçons ! Rox et moi, on te doit une belle prise.' },
  perdu_louche: { to: 'cuistot', nom: 'Remy', merci: 'Ma louche préférée ! Sans elle, ma soupe n’a plus le même goût. Merci !' },
  perdu_montre: { to: 'chef', nom: 'Manu', merci: 'Ma montre à gousset ! Je croyais bien l’avoir perdue pour de bon. Merci !' },
  perdu_rabot: { to: 'harry', nom: 'Harry', merci: 'Mon rabot ! Il était tombé de la charrette, sûrement. Merci, c’est gentil.' },
};
export const PERDU_ARGENT = 75;   // 18/12 (13 h 41, décision de l'utilisateur) : l'habitant donne 75 $ (plus d'amitié)
