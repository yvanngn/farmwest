// 22/12 (l'utilisateur) : les fossiles, activité de tous les jours. Chaque jour, quelques sites de fouille marqués dans la
// carrière, la montagne et les routes ; on dégage au pinceau, doucement (trop vite, l'os se fend). Le squelette de T-rex du musée
// se reconstitue avec ces fouilles ; il ne fait plus partie du musée (22/12, pas de doublon). Sites, lieux, chances, petits fossiles : propositions (💡). Textes 🆕.
export const SITES_PAR_JOUR = 2, FOSSILE_ZONES = ['carriere', 'carriere_haut', 'mont_grottes', 'mont_sentier', 'route_est', 'sentier'], PIECE_TREX = .25;   // 💡
export const PETITS_FOSSILES = [['ammonite', 'Ammonite', 60, '🐚'], ['trilobite', 'Trilobite', 70, '🪲'], ['dent_requin', 'Dent de requin fossile', 80, '🦷'], ['feuille_fossile', 'Feuille fossile', 45, '🍂'], ['oeuf_fossile', 'Œuf de dinosaure fossile', 150, '🥚']];
export const FOUILLE_TXT = {
  titre: '🦴 La fouille',
  aide: 'Touche la terre pour la brosser, doucement : trop vite, l’os se fend !',
  bien: 'Doucement… ça vient.',
  vite: 'Attention, trop vite ! L’os se fend…',
  site: '🦴 Un site de fouille : la terre a l’air de cacher quelque chose.',
  rate: '💥 L’os s’est brisé… Il n’en reste que des miettes.',
  trouve: '🦴 Tu as dégagé : {objet} !',
  piece: '🦖 Une pièce du squelette de T-rex : {objet} ! ({n} / {total})',
  complet: '🦖 Le squelette de T-rex est complet ! Une copie t’attend dans ton sac, à poser sur ta ferme.',
  brosse: 'Brosser'
};
