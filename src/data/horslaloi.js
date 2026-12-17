// 17/12 (demande de l'utilisateur) : les hors-la-loi. L'avis de recherche (gazette) donne un nom et un indice ; le repaire est une salle fixe
// de la caverne sombre ; battu, il se rend ; Jojo paie la prime et l'enferme. 🆕 noms et textes de Claude, 💡 valeurs. En ajouter = une entrée.
export const HORS_LA_LOI = {
  // 17/12 (idée de l'utilisateur) : les derniers et les plus durs ; leur avis n'arrive qu'une fois les trois autres livrés (apres). Quatre frères, du plus petit au plus grand ; ils se battent ensemble et comptent pour quatre captures. h = échelle de chacun
  balton: { n: 'Les frères Balton', prime: 500, salle: 8, apres: ['billy', 'rosa', 'vautour'], bande: [['Le petit Balton', .7], ['Le moyen Balton', .85], ['Le grand Balton', 1], ['Le très grand Balton', 1.2]], look: ['#7a4a2a', '#d87838', '#4a7a52'], ou: 'presque au bout de la caverne, après le repaire de Jessie',
    mob: { hp: 280, atk: 14, spd: .7, xp: 45 }, rend: ['C’est la faute du petit ! — Non, c’est la faute du grand ! — On se rend, mais arrêtez-le, lui !'], cellule: ['Pousse-toi ! — Non, toi, pousse-toi ! — Quand est-ce qu’on mange ?'] },
  billy: { n: 'Billy the Kick', prime: 150, salle: 1, look: ['#8a5a32', '#c84a3a', '#4a6a8a'], ou: 'non loin de l’entrée de la caverne sombre',
    mob: { hp: 160, atk: 12, spd: .9, xp: 40 }, rend: ['Ça va, ça va, je me rends ! C’était juste une tarte !'], cellule: ['T’aurais pas une tarte ? Même petite ?'] },
  rosa: { n: 'Calamity Jade', prime: 250, salle: 4, look: ['#2a2a32', '#b03a6a', '#5a2a4a'], ou: 'au cœur de la caverne, après l’antre du Roi des slimes',
    mob: { hp: 480, atk: 20, spd: 1.4, xp: 80 }, rend: ['Pas mal… Tu tires mal, mais tu frappes fort. D’accord, je te suis.'], cellule: ['La soupe est meilleure ici qu’en cavale. Et au moins, j’ai ma cellule à moi. Jessie et moi, on est séparés.'] },
  vautour: { n: 'Jessie Jade', prime: 300, salle: 7, look: ['#1e1a20', '#6a1a1a', '#2e2a34'], ou: 'tout au fond de la caverne',
    mob: { hp: 1000, atk: 28, spd: 1.1, xp: 140 }, rend: ['Vingt ans que personne ne m’avait trouvé. Chez les Jade, on respecte ça.'], cellule: ['Profite de ta liberté. On ne sait ce qu’elle vaut qu’une fois enfermé.'] }
};
export const CELLULES = 4;   // la prison a quatre cellules ; au-delà, le plus ancien part par le train
export const PRIMES_TXT = {
  quete: 'Avis de recherche : {n}', capturer: 'Trouver et battre {n}, {ou}', livrer: 'Prévenir Jojo, le shérif : il paie la prime ({prime} $)',
  absent: '🔥 Un feu de camp encore tiède… Quelqu’un vit ici.', pris: '🤠 {n} : c’est gagné ! Va prévenir Jojo.',
  jojo: ['Tu as attrapé {n} ?! Beau travail !', 'Voici ta prime : {prime} $. Passe à la prison si tu veux lui dire bonjour.'],
  transfert: 'La prison est pleine : {n} part ce soir par le train, vers une autre prison.', vide: '⛓️ La cellule est vide. Pour l’instant…'
};
