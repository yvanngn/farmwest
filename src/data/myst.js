// 20/12 (histoire de l'utilisateur) : Myst, abandonné petit, ballotté de centre en centre jusqu'à atterrir à Farmwest ; il aime les animaux.
// 3 cœurs : retrouver un écureuil et un lapin blessés, qu'il soigne (💡 où) · 5 cœurs : il les adopte tous les deux, ils reviennent le voir · 8 cœurs : il raconte d'où lui vient
// son amour des bêtes, en flash-back jouable · 10 cœurs : il devient le vétérinaire de la ville : le cabinet vétérinaire (systems/veto.js). Plus tard : il craquera pour Sara (carnet). 🆕 textes de Claude.
export const MYST_ETAPES = [
  { id: 'animaux', h: 3, titre: 'Les bêtes perdues',
    lignes: ['… J’ai vu un écureuil et un lapin traîner la patte, ces jours-ci. Ils sont blessés, je crois.', 'Moi, ils me fuient. Toi, ils te laisseront peut-être approcher.', 'Si tu les trouves… ramène-les-moi. Je vais les soigner.'],
    fin: ['Montre… Une patte foulée, et une griffure. Ce n’est pas grave.', 'Là… un bandage, un peu d’onguent. Doucement.', 'Ils vont guérir. Merci de les avoir trouvés.'] },
  { id: 'adoption', h: 5, titre: 'Un compagnon pour Myst',
    lignes: ['L’écureuil et le lapin sont guéris. Je les ai relâchés…', '… mais ils reviennent tous les jours. Ils m’attendent devant chez moi.', 'Je crois que je les ai adoptés. Ou que c’est eux qui m’ont adopté.', 'Ils viennent me remercier, à leur façon.'] },
  // 8 cœurs (l'utilisateur, 20/12) : un flash-back jouable ; on joue Myst enfant dans deux foyers où il n'a pas été heureux
  { id: 'enfance', h: 8, titre: 'D’où vient Myst', flash: true,
    lignes: ['Tu te demandes pourquoi j’aime tant les bêtes ?', 'On m’a laissé devant un centre quand j’étais tout petit. Puis on m’a placé dans un foyer, puis dans un autre.', 'Ferme les yeux. Je vais te montrer.'],
    fin: ['… Voilà. Chaque fois, c’était pareil.', 'Les animaux, eux, ne m’ont jamais ignoré. Un chat de gouttière, un vieux chien de ferme… c’étaient mes seuls amis.', 'Quand j’ai été assez grand, j’ai pris la diligence au hasard. Elle s’est arrêtée ici.', 'Je crois que je suis resté parce que les bêtes, à Farmwest, avaient besoin de quelqu’un. Comme moi.'] }
];
// Les animaux perdus (3 cœurs) 💡 : zone et point de départ (posés sur la case libre la plus proche)
export const MYST_ANIMAUX = [{ id: 'ecureuil', e: '🐿️', sc: 'sentier', x: 20, y: 12 }, { id: 'lapin', e: '🐇', sc: 'ranch', x: 8, y: 14 }];   // l'utilisateur : un écureuil et un lapin, retrouvés blessés
export const MYST_TXT = { trouve: '🐾 Tu as trouvé un animal blessé ({n}/2). Il se laisse prendre dans tes bras.', tous: '🐾 L’écureuil et le lapin sont avec toi. Ramène-les à Myst pour qu’il les soigne.' };
// Le flash-back (8 cœurs) 💡 places : premier foyer, les corvées ; second foyer, personne ne lui parle
export const FLASH_CORVEES = [{ x: 14, y: 3, e: '🧹', t: 'balayer' }, { x: 6, y: 12, e: '🧺', t: 'linge' }, { x: 21, y: 16, e: '🍽️', t: 'vaisselle' }, { x: 33, y: 12, e: '🪵', t: 'bois' }, { x: 12, y: 24, e: '🪣', t: 'seau' }];
export const FLASH_GENS = [{ x: 15, y: 9, e: '🧔' }, { x: 33, y: 17, e: '👩' }, { x: 5, y: 15, e: '👦' }];
export const FLASH_TXT = {
  debutA: '🕰️ Souvenir… Myst a 8 ans. « Toi, le nouveau : le ménage, le linge, la vaisselle, le bois et l’eau. Et que je ne t’entende pas. »',
  corvee: { balayer: 'Tu balaies la poussière. Personne ne regarde.', linge: 'Tu étends le linge, trop haut pour toi.', vaisselle: 'Tu fais la vaisselle. L’eau est froide.', bois: 'Tu rentres le bois. Tes mains sont pleines d’échardes.', seau: 'Tu remplis le seau au puits. Il est lourd.' },
  finA: '« C’est tout ? Bon. Demain, tu recommences. » … Quelques mois plus tard, on t’envoie ailleurs.',
  debutB: '🕰️ Souvenir… Un autre foyer. Myst a 10 ans. Il essaie de dire bonjour.',
  ignore: ['… (Il ne lève même pas les yeux.)', '… (Elle passe à côté de toi comme si tu n’existais pas.)', '… (Il se retourne et parle à quelqu’un d’autre.)'],
  finB: 'Personne ne t’a répondu. Le soir, un chat errant vient se frotter contre tes jambes à la fenêtre. Lui, il t’a vu.',
  porte: 'Ce n’est qu’un souvenir : tu ne peux pas partir.'
};
