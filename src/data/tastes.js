// 27/11 (nuit, chantier « Habitants vivants », lot 4) : goûts complétés 💡 (ceux qui n'en avaient pas, et un objet adoré
// pour ceux qui n'en avaient aucun). S'ajoutent à n.taste (src/data/npcs.js), qui reste prioritaire.
export const TASTES_PLUS = {
  jade: { adore: ['coca'], aime: ['croissant', 'berry', 'paquerette'], naime: ['stone'], deteste: ['slime'] },
  suzie: { adore: ['bread'], aime: ['egg', 'confiture_baies', 'lavande'], naime: ['slime'] },
  golgolas: { adore: ['lavande'], aime: ['tisane', 'paquerette', 'berry'] },
  mineur: { adore: ['copper_ore'], aime: ['bread', 'coca', 'pepite'] },
  rouky: { adore: ['fish'], aime: ['bread', 'limonade'] },
  chef: { adore: ['croissant'] }, cuistot: { adore: ['truffle'] }, ed: { adore: ['limonade'] }, hailey: { adore: ['tisane'] },
  harry: { adore: ['iron_ore'] }, igor: { adore: ['pepite'] }, ivan: { adore: ['pepite'] }, jojo: { adore: ['croissant'] },
  mary: { adore: ['lavande'] }, michou: { adore: ['confiture_baies'] }, myst: { adore: ['truffle'] }
};
// Anniversaire : un cadeau compte triple (💡), et l'habitant le remarque.
export const BIRTHDAY_MULT = 3;
export const BIRTHDAY = { line: '🎂 Pour mon anniversaire ? Tu t’en es souvenu(e) ! Merci, ça me touche.', toast: '🎂 C’est l’anniversaire de {nom} aujourd’hui ! Un cadeau lui ferait plaisir.' };   // (textes dans l'éditeur)
