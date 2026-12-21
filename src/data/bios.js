// 27/11 (lot 3 du patch 0.3.0, [27], demande de l'utilisateur) : la bio de chaque habitant, dévoilée morceau par morceau :
// un morceau par cœur gagné (case 0 = 1er cœur … case 9 = 10e cœur). Textes laissés vides pour ce patch : l'utilisateur les
// écrira au patch suivant. Un cœur sans texte n'affiche rien. Accord au genre du héros possible (src/core/genre.js : {a|b}).
export const BIOS = {
  sara: ['', '', '', '', '', '', '', '', '', ''],   // Sara
  luna: ['', '', '', '', '', '', '', '', '', ''],   // Luna
  chef: ['', '', '', '', '', '', '', '', '', ''],   // Manu, le Maire
  franck: ['', '', '', '', '', '', '', '', '', ''],   // Franck
  myst: ['', '', '', '', '', '', '', '', '', ''],   // Myst
  hailey: ['', '', '', '', '', '', '', '', '', ''],   // Hailey
  igor: ['', '', '', '', '', '', '', '', '', ''],   // Igor
  ed: ['', '', '', '', '', '', '', '', '', ''],   // Ed
  suzie: ['', '', '', '', '', '', '', '', '', ''],   // Suzie
  jade: ['', '', '', '', '', '', '', '', '', ''],   // Jade
  ackbar: ['', '', '', '', '', '', '', '', '', ''],   // Ackbar, le vieux trappeur (22/12)
  apprenti: ['', '', '', '', '', '', '', '', '', ''],   // Junior, l'apprenti d'Ed (21/12)
  cuistot: ['', '', '', '', '', '', '', '', '', ''],   // Remy
  harry: ['', '', '', '', '', '', '', '', '', ''],   // Harry
  jojo: ['', '', '', '', '', '', '', '', '', ''],   // Jojo
  rouky: ['', '', '', '', '', '', '', '', '', ''],   // Rouky
  cocher: ['', '', '', '', '', '', '', '', '', ''],   // Eastwood, le cocher (20/12)
  golgolas: ['', '', '', '', '', '', '', '', '', ''],   // Golgolas
  mineur: ['', '', '', '', '', '', '', '', '', ''],   // Simplet
  gerald: ['', '', '', '', '', '', '', '', '', ''],   // Gérald
  mikou: ['', '', '', '', '', '', '', '', '', ''],   // Mikou
  michou: ['', '', '', '', '', '', '', '', '', ''],   // Michou
  ivan: ['', '', '', '', '', '', '', '', '', ''],   // Ivan
  redrhum: ['', '', '', '', '', '', '', '', '', ''],   // 04/12 : Red Rhum (année 2), à écrire
  lilly: ['', '', '', '', '', '', '', '', '', ''],   // Mme Lilly Mytooth (06/12)
  lony: ['', '', '', '', '', '', '', '', '', ''],   // Lony (06/12)
  merlin: ['', '', '', '', '', '', '', '', '', ''],   // Merlin (14/12)
  mary: ['', '', '', '', '', '', '', '', '', ''],   // Mary
};
// Morceaux de bio débloqués (non vides) pour un nombre de cœurs donné.
export const bioParts = (id, hearts) => (BIOS[id] || []).slice(0, Math.max(0, hearts)).filter(t => t && t.trim());
