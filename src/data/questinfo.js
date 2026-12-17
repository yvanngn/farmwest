// 01/12 (demande de l'utilisateur) : fiche des quêtes pour le mode god — à quel niveau elles apparaissent et ce qui les déclenche.
// (Aide pour Yvan, pas un texte du jeu.) niv = niveau du héros requis (null : pas de niveau, seulement le déclencheur).
export const QUEST_INFO = {
  debut: { niv: null, quand: 'Dès le début de la partie (« Premiers pas »).' },
  semaine: { niv: null, quand: 'Jours 1 à 7 : une lettre du Maire chaque matin dans la boîte aux lettres ; la quête du jour apparaît quand on la lit.' },
  fete: { niv: null, quand: 'Invitation à la fête d’accueil (aller à la fête : fete.js).' },
  champ: { niv: 3, quand: 'Courrier des graines au niveau 3, lu dans la boîte aux lettres.' },
  etal: { niv: null, quand: 'Rencontrer Suzie à l’étal de la place (scène de la vente).' },
  cabane: { niv: 1, quand: 'Fil rouge, chapitre 1 : dès la fin de l’intro.' }, fil2: { niv: 2, quand: 'Chapitre 1 fini.' }, fil3: { niv: 4, quand: 'Chapitre 2 fini.' }, fil4: { niv: 6, quand: 'Chapitre 3 fini.' },
  fil5: { niv: 7, quand: 'Chapitre 4 fini.' }, fil6: { niv: 9, quand: 'Chapitre 5 fini.' }, fil7: { niv: 10, quand: 'Chapitre 6 fini.' },
  golgolas: { niv: null, quand: 'Lire la lettre de Golgolas dans la boîte aux lettres.' },
  grosrocher: { niv: null, quand: 'Lire la lettre de Simplet (le rocher du centre).' },
  pages: { niv: null, quand: 'Regarder la pile de journaux sur la table de la cabane.' },
  prime_balton: { niv: 5, quand: 'Avis de recherche : 22e coupure de la gazette au plus tôt, une fois les trois autres hors-la-loi livrés.' }, prime_billy: { niv: 5, quand: 'Avis de recherche : 2e coupure de la gazette.' }, prime_rosa: { niv: 5, quand: 'Avis de recherche : 8e coupure de la gazette.' }, prime_vautour: { niv: 5, quand: 'Avis de recherche : 15e coupure de la gazette.' },
  rouky: { niv: 4, quand: 'Courrier de Rouky au niveau 4, puis le rencontrer.' },
  monstres: { niv: 5, quand: 'Lettre du shérif au niveau 5, lue dans la boîte aux lettres.' },
  forge: { niv: 7, quand: 'Lettre d’Igor au niveau 7 (après celle du shérif), lue.' },
  poulailler: { niv: null, quand: 'Parler à l’habitant du chantier du poulailler, une fois la maison réparée.' },
  maison: { niv: null, quand: 'La maison agrandie (réparation « house2 »).' },
  veto: { niv: null, quand: 'Myst demande de l’aide, ou 5 cœurs avec Myst.' },
  cabane2: { niv: null, quand: 'Proposée par Harry une fois la cabane réparée, après le lit et le coffre.' },
  lit: { niv: null, quand: 'Quête secondaire : visible une fois la maison réparée.' },
  coffre: { niv: null, quand: 'Quête secondaire : visible une fois la maison réparée.' },
  cuisine: { niv: null, quand: 'Retirée de la liste (25/11) : Remy donne toujours le plan du chaudron.' }
};
