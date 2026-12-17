// 17/12 (demande de l'utilisateur) : les quêtes secondaires attendent chez un habitant ; elles n'entrent dans le livre que si on
// les accepte. Ordre = ordre dans lequel l'habitant les propose (une à la fois). 🆕 Répliques écrites par Claude, à valider.
export const OFFRES = {
  lit: { npc: 'harry', lines: ['Dis donc, tu dors encore à la dure ? Il te faudrait un vrai lit.', 'Fabrique-le toi-même : un charpentier est toujours fier de son premier lit.'] },
  coffre: { npc: 'harry', lines: ['Ton sac déborde ? Moi, je range tout dans un bon coffre.', 'Construis-en un pour ta ferme, ça te changera la vie.'] },
  cabane2: { npc: 'harry', lines: ['Ta cabane tient debout, c’est bien. Mais elle est minuscule !', 'Si tu veux, on voit plus grand : prends ton marteau, du bois et des pierres.'] },
  maison: { npc: 'harry', lines: ['Elle a fière allure, ta cabane. Et si elle devenait une vraie maison ?', 'Un étage, une cave… On peut aller loin, tu sais.'] },
  premierpoisson: { npc: 'rouky', lines: ['Une canne, c’est fait pour servir. Montre-moi ton premier poisson !'] },
  collectionrouky: { npc: 'rouky', lines: ['Je rêve de voir tous les poissons de la région au moins une fois.', 'Tu m’aides à compléter ma collection ?'] },
  grosrocher: { npc: 'mineur', lines: ['Tu as lu ma lettre ? Ce gros rocher me bloque le passage.', 'À deux, on peut en venir à bout. Tu m’aides ?'] }
};
export const OFFRE_TXT = {
  oui: '⭐ D’accord, je m’en occupe !', non: 'Pas maintenant.',
  acceptee: '📜 Nouvelle quête dans ton livre : {quete}', plein: 'Tu as déjà {n} quêtes en cours, finis-en une d’abord. Je ne bouge pas !',
  rendre: '↩️ Rendre la quête', rendue: '📜 Quête rendue : elle t’attend chez {nom}.', place: 'Quêtes secondaires : {n} / {max}'
};
export const LIVRE_MAX = 5;   // 💡 quêtes secondaires en même temps
