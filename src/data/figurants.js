// 17/12 (validé par l'utilisateur) : des figurants sans nom, faits avec les planches des héros recolorées (aucun nouveau dessin) : voyageurs
// à la gare, clients au saloon, passants du samedi en ville. Ils serviront aussi aux coups de main (dispute, client du saloon…) : aucun
// habitant n'est déplacé de sa routine. Réserve volontairement courte : chaque tenue est une planche gardée en mémoire. 💡 heures et nombres
const P = (base, c, plus = {}) => ({ doll: true, body: base[0], perso: { base, c, ...plus } });
export const FIGURANTS = [
  P('hv', { peau: '#c98a62', cheveux: '#2a2026', dessus: '#577b42', bas: '#5c4030' }, { chapeau: 'cowboy', chapeauC: '#2e2a26' }),
  P('hr', { peau: '#f4c8a0', chapeau: '#d9b860', dessus: '#3a5a9a', haut: '#e6dcc5', bas: '#4a4a40' }),
  P('f', { peau: '#9a6442', cheveux: '#2a2026', haut: '#d89a30', bas: '#6a2a2a' }, { coiffure: 'chignon' }),
  P('fa', { peau: '#f4c8a0', cheveux: '#b8482a', chapeau: '#e6dcc5', dessus: '#8a2a2a', bas: '#5c4030' }),
  P('h', { peau: '#6a4430', cheveux: '#2a2026', haut: '#4f7a3a', bas: '#7a6a50' }, { barbe: 'courte' }),
  P('fm', { peau: '#e8b08a', cheveux: '#d8a850', dessus: '#577b42', bas: '#3f62a8' }),
  P('hr', { peau: '#9a6442', chapeau: '#a8343c', dessus: '#d8c8a0', haut: '#3a3330', bas: '#5c4030' }),
  P('hv', { peau: '#f4c8a0', cheveux: '#e8e0d0', dessus: '#8a2a2a', bas: '#2c2c32' }, { barbe: 'longue', barbeC: '#a0a0a0' })
];
// jour : 6 = samedi (lundi = 1) ; dehors : personne sous la pluie. Une place = { x, y, dir } ou une promenade { a, b, y }.
export const FIG_LIEUX = {
  bar: [{ de: 660, a: 1020, n: 2 }, { de: 1020, a: 1440, n: 5 }],
  gare: [{ de: 480, a: 1200, n: 3, dehors: true }], shop_gare: [{ de: 480, a: 1200, n: 2 }],
  town: [{ de: 540, a: 1080, n: 6, dehors: true, jour: 6 }]
};
export const FIG_PLACES = {
  bar: [{ x: 5.2, y: 8.2, dir: 1 }, { x: 9.3, y: 8.2, dir: 1 }, { x: 15.6, y: 8.2, dir: 1 }, { x: 30, y: 9.6, dir: 1 }, { x: 34, y: 9.8, dir: 1 }, { x: 38.5, y: 9.6, dir: 1 }, { x: 36.8, y: 17.2, dir: 2 }, { x: 13.2, y: 22.2, dir: 3 }, { x: 17.8, y: 22.2, dir: 2 }],
  gare: [{ x: 8.5, y: 7.6, dir: 2 }, { x: 15.5, y: 7.5, dir: 0 }, { x: 17.2, y: 7.5, dir: 0 }, { a: 7.5, b: 20.5, y: 10.4 }],
  shop_gare: [{ x: 3, y: 9.6, dir: 0 }, { x: 10.5, y: 9.6, dir: 0 }, { x: 26, y: 13.6, dir: 0 }],
  town: [{ a: 46, b: 72, y: 22.6 }, { a: 58, b: 88, y: 24.2 }, { a: 64, b: 96, y: 27.2 }, { a: 40, b: 66, y: 26.2 }, { x: 60.5, y: 22.2, dir: 3 }, { x: 61.9, y: 22.2, dir: 2 }, { a: 72, b: 100, y: 25.4 }, { x: 78.5, y: 27.4, dir: 0 }]
};
export const FIG_VITESSE = 1.6, FIG_PAUSE = 4;   // cases par seconde ; secondes d'arrêt à chaque bout
