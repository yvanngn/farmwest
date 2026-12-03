// 03/12 (patch 0.6.0, lot 6, demande de l'utilisateur) : onglet Outils du sac et tuto de chaque outil (registre, groupe AUTRES).
export const OUTILS_TXT = {
  pasATtoi: 'Ce n’est pas ton outil : il appartient à un autre joueur.',
  rappelHache: ['Tu n’as pas encore trouvé la hache ? Le Maire a dit : au pied du grand arbre, à l’ouest de la ferme. Cherche ce qui brille !'],
  onglet: 'Tes outils. L’outil se prend tout seul selon ce qu’il y a devant toi.',
  aide: {
    axe: 'Hache : place-toi devant un arbre et appuie sur ✋ pour le couper. Il donne du bois.',
    pick: 'Pioche : place-toi devant un caillou et appuie sur ✋ pour le casser. Il donne des pierres, parfois du minerai.',
    shovel: 'Pelle : place-toi sur l’herbe libre de ta ferme et appuie sur ✋ pour bêcher un carré. Elle creuse aussi les petits tas.',
    sickle: 'Faucille : place-toi devant ton champ mûr et appuie sur ✋ : tout ce qui est mûr se récolte d’un coup.',
    hammer: 'Marteau : place-toi devant ce qui est abîmé (cabane, grange…) et appuie sur ✋ pour réparer.',
    knife: 'Couteau : place-toi devant une fleur ou un champignon et reste appuyé(e) sur ✋ pour le cueillir.',
    rod: 'Canne à pêche : place-toi au bord de l’eau et appuie sur ✋ pour lancer la ligne.',
    sword: 'Épée : touche un monstre pour lancer le combat ; elle sert dans les combats.',
  },
  tuto: [
    'Tu as un nouvel outil ! Il est rangé dans ton sac, onglet 🛠️ Outils.',
    '{aide}',
  ],
};
