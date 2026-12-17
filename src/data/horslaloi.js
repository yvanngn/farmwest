// 17/12 (demande de l'utilisateur) : les hors-la-loi. L'avis de recherche (gazette) donne un nom et un indice ; le repaire est une salle fixe
// de la caverne sombre ; battu, il se rend ; Jojo paie la prime et l'enferme. 🆕 noms et textes de Claude, 💡 valeurs. En ajouter = une entrée.
export const HORS_LA_LOI = {
  billy: { n: 'Billy the Kick', prime: 250, salle: 1, look: ['#8a5a32', '#c84a3a', '#4a6a8a'], ou: 'à l’entrée de la caverne sombre',
    mob: { hp: 160, atk: 12, spd: .9, xp: 40 }, rend: ['Ça va, ça va, je me rends ! C’était juste une tarte !'], cellule: ['T’aurais pas une tarte ? Même petite ?'] },
  rosa: { n: 'Calamity Jade', prime: 500, salle: 4, look: ['#2a2a32', '#b03a6a', '#5a2a4a'], ou: 'au cœur de la caverne, après l’antre du Roi des slimes',
    mob: { hp: 480, atk: 20, spd: 1.4, xp: 80 }, rend: ['Pas mal… Tu tires mal, mais tu frappes fort. D’accord, je te suis.'], cellule: ['La soupe est meilleure ici qu’en cavale. Ne le dis pas à Jessie, c’est lui qui cuisinait.'] },
  vautour: { n: 'Jessie Jade', prime: 1000, salle: 7, look: ['#1e1a20', '#6a1a1a', '#2e2a34'], ou: 'tout au fond de la caverne',
    mob: { hp: 1000, atk: 28, spd: 1.1, xp: 140 }, rend: ['Vingt ans que personne ne m’avait trouvé. Chez les Jade, on respecte ça.'], cellule: ['Profite de ta liberté. On ne sait ce qu’elle vaut qu’une fois enfermé.'] }
};
export const CELLULES = 4;   // la prison a quatre cellules ; au-delà, le plus ancien part par le train
export const PRIMES_TXT = {
  quete: 'Recherché : {n}', capturer: 'Trouver et battre {n}, {ou}', livrer: 'Prévenir Jojo, le shérif : il paie la prime ({prime} $)',
  absent: '🔥 Un feu de camp encore tiède… Quelqu’un vit ici.', pris: '🤠 {n} se rend ! Va prévenir Jojo.',
  jojo: ['Tu as attrapé {n} ?! Beau travail !', 'Voici ta prime : {prime} $. Passe à la prison si tu veux lui dire bonjour.'],
  transfert: 'La prison est pleine : {n} part ce soir par le train, vers une autre prison.', vide: '⛓️ La cellule est vide. Pour l’instant…'
};
