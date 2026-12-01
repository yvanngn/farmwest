// 01/12 (demande de l'utilisateur) : fiche des quêtes pour le mode god — à quel niveau elles apparaissent et ce qui les déclenche.
// (Aide pour Yvan, pas un texte du jeu.) niv = niveau du héros requis (null : pas de niveau, seulement le déclencheur).
export const QUEST_INFO = {
  debut: { niv: null, quand: 'Dès le début de la partie (« Premiers pas »).' },
  semaine: { niv: null, quand: 'Jours 1 à 7 : une lettre du Maire chaque matin dans la boîte aux lettres ; la quête du jour apparaît quand on la lit.' },
  fete: { niv: null, quand: 'Invitation à la fête d’accueil (aller à la fête : fete.js).' },
  champ: { niv: 3, quand: 'Courrier des graines au niveau 3, lu dans la boîte aux lettres.' },
  etal: { niv: null, quand: 'Rencontrer Suzie à l’étal de la place (scène de la vente).' },
  ghost: { niv: null, quand: 'Premier hululement du fantôme, la nuit (ghost).' },
  golgolas: { niv: null, quand: 'Lire la lettre de Golgolas dans la boîte aux lettres.' },
  grosrocher: { niv: null, quand: 'Lire la lettre de Simplet (le rocher du centre).' },
  escalier: { niv: null, quand: 'Un habitant parle de l’escalier de la carrière (stair.js).' },
  pages: { niv: null, quand: 'Ouvrir le vieux livre de la cabane.' },
  rouky: { niv: 4, quand: 'Courrier de Rouky au niveau 4, puis le rencontrer.' },
  monstres: { niv: 5, quand: 'Lettre du shérif au niveau 5, lue dans la boîte aux lettres.' },
  forge: { niv: 7, quand: 'Lettre d’Igor au niveau 7 (après celle du shérif), lue.' },
  poulailler: { niv: null, quand: 'Parler à l’habitant du chantier du poulailler, une fois la maison réparée.' },
  maison: { niv: null, quand: 'La maison agrandie (réparation « house2 »).' },
  veto: { niv: null, quand: 'Myst demande de l’aide, ou 5 cœurs avec Myst.' },
  cabane2: { niv: null, quand: 'Quête secondaire : visible une fois la maison réparée.' },
  lit: { niv: null, quand: 'Quête secondaire : visible une fois la maison réparée.' },
  coffre: { niv: null, quand: 'Quête secondaire : visible une fois la maison réparée.' },
  cuisine: { niv: null, quand: 'Retirée de la liste (25/11) : Remy donne toujours le plan du chaudron.' }
};
