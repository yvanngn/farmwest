// 25/11 (demande de l'utilisateur) : Raoul le voyageur — fruits exotiques et composants rares (pour des fabrications à venir).
// Prix 💡 (à valider).
export const RAOUL_GOODS = {
  mangue: { n: 'Mangue', i: '🥭', buy: 40, p: 15, eat: { e: 25, h: 5 }, kind: 'fruit' },
  ananas: { n: 'Ananas', i: '🍍', buy: 45, p: 18, eat: { e: 30 }, kind: 'fruit' },
  noix_coco: { n: 'Noix de coco', i: '🥥', buy: 35, p: 14, eat: { e: 20, h: 10 }, kind: 'fruit' },
  banane: { n: 'Banane', i: '🍌', buy: 25, p: 10, eat: { e: 20 }, kind: 'fruit' },
  vanille: { n: 'Gousse de vanille', i: '🌿', buy: 60, p: 25, kind: 'compo' },
  cacao: { n: 'Fèves de cacao', i: '🫘', buy: 50, p: 20, kind: 'compo' },
  soie: { n: 'Soie', i: '🧵', buy: 120, p: 50, kind: 'compo' },
  cuir_fin: { n: 'Cuir fin', i: '🟫', buy: 100, p: 40, kind: 'compo' },
  perle: { n: 'Perle', i: '⚪', buy: 150, p: 60, kind: 'compo' },
  pierre_lune: { n: 'Pierre de lune', i: '🌙', buy: 200, p: 80, kind: 'compo' },
  poudre_etoile: { n: 'Poudre d’étoile', i: '✨', buy: 180, p: 70, kind: 'compo' },
  mandragore: { n: 'Racine de mandragore', i: '🌱', buy: 140, p: 55, kind: 'compo' }
};
// Objets uniques : un de temps en temps (1 visite sur 4 💡), jamais deux fois.
export const RAOUL_UNIQUES = {
  boussole_or: { n: 'Boussole en or', i: '🧭', buy: 500, p: 0, unique: true },
  carte_tresor: { n: 'Vieille carte au trésor', i: '🗺️', buy: 400, p: 0, unique: true },
  plume_phenix: { n: 'Plume de phénix', i: '🪶', buy: 800, p: 0, unique: true },
  oeuf_dragon: { n: 'Œuf de dragon (pétrifié)', i: '🥚', buy: 1000, p: 0, unique: true },
  lanterne_sable: { n: 'Lanterne des sables', i: '🏮', buy: 450, p: 0, unique: true },
  graine_baobab: { n: 'Graine de baobab', i: '🌰', buy: 350, p: 0, unique: true }
};
// 27/11 : Raoul a sa planche (Gemini, tools/planches-v3.py) : il se tient derrière le comptoir de la halle les soirs où il est là.
export const RAOUL_LOOK = { planche: 'raoul_v3', folk: 'harry', body: 'h', bottom: 'pant', skin: '#b8825a', hair: 0, hairC: '#2a2026', hat: 'plat', shirt: '#d8a830', pants: '#5a4030', shoes: '#5a3a22', tall: true };
export const RAOUL_AT = { x: 4.5, y: 2.8 };   // même place que l'employé derrière le comptoir des boutiques (comme Sara à l'animalerie)
