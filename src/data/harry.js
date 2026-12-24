// 25/12 (histoire validée par l'utilisateur) : l'histoire de Harry, charpentier de père en fils.
// Sa maladie reste sans remède : elle l'affaiblit sans le condamner (remèdes à chercher plus tard, décision de l'utilisateur).
// Il aime la maîtresse, Mme Lilly (choix de l'utilisateur). 2 : le carnet de son père · 4 : la maladie (tisanes) ·
// 6 : les dettes envers le Maire · 9 : la figurine pour Mme Lilly · 10 : le rabot de son père.
// 🆕 textes de Claude, à valider ; 💡 lieux, quantités.
export const HARRY_ETAPES = [
  { id: 'carnet', h: 2, titre: 'Le carnet de mon père', demande: { carnet_fordson: 1 },
    lignes: ['Mon père notait tous ses plans dans un vieux carnet. Je l’ai rangé quelque part dans l’atelier… et impossible de remettre la main dessus.', 'Tu veux bien fouiller un peu ? Moi, je n’ai jamais le temps.'],
    fin: ['Le carnet ! Regarde ces dessins… il avait une sacrée main, le paternel.', 'Un jour, je te montrerai ce qu’on peut construire avec.'] },
  { id: 'maladie', h: 4, titre: 'Les mauvais jours', demande: { tisane: 3 },
    lignes: ['Ces temps-ci, j’ai des vertiges. Les jambes qui lâchent, le souffle court. Ça passe, mais ça revient.', 'Hailey dit qu’une tisane fleurie me soulagerait les mauvais jours. Tu m’en apporterais 3 ?'],
    fin: ['Ça fait du bien. Ça ne guérit rien, mais ça aide à tenir debout.', 'Je fais avec, tu sais. Tant que mes mains peuvent travailler le bois, ça va.'] },
  { id: 'dettes', h: 6, titre: 'Les dettes', demande: { wood: 60, oak_wood: 10 },
    lignes: ['Le Maire est passé ce matin. Il veut que je rembourse plus vite, sinon il saisit l’atelier.', 'J’ai une grosse commande, mais tout seul je n’y arriverai pas. 60 bois et 10 bois de chêne : avec ça, je règle une bonne partie.'],
    fin: ['Commande livrée, et le Maire est payé pour un moment. Il a même failli sourire.', 'Je ne sais pas comment te remercier.'] },
  { id: 'coeur', h: 9, titre: 'Pour la maîtresse', demande: null,
    lignes: ['Je peux te confier un secret ? La maîtresse, Mme Lilly… chaque fois que je la vois, je n’arrive plus à aligner deux mots.', 'Je lui ai sculpté une petite figurine. Tu voudrais bien la lui donner de ma part ? Moi, je n’oserai jamais.'],
    fin: ['Elle l’a gardée ? Elle a souri ? … Alors j’irai lui dire bonjour moi-même, un de ces jours.'] },
  { id: 'rabot', h: 10, titre: 'Le rabot de mon père', demande: null,
    lignes: ['Grâce à toi, j’ai le cœur plus léger. Les dettes, le mal des Fordson, la maîtresse… tout paraît moins lourd.', 'Tiens, c’est le rabot de mon père. Il a fait toutes les maisons de Farmwest avec. Je veux qu’il soit à toi.'],
    cadeau: ['rabot_fordson', 1] }
];
export const HARRY_TXT = {
  carnet: '📒 Sous une pile de planches : un vieux carnet couvert de plans.',
  figurine: '🪆 Harry te confie une petite figurine sculptée pour Mme Lilly.',
  lilly: ['Une figurine… c’est Harry qui l’a sculptée ? Elle est magnifique.', 'Dis-lui… dis-lui que je la poserai sur mon bureau. Et qu’il peut passer à l’école quand il veut.'],
  attente: 'Tu lui as donné ? Oh là là, je n’ose même pas demander…'
};
export const CARNET = { scene: 'shop_carpenter', x: 34, y: 19 };   // 💡 au fond de l'atelier
