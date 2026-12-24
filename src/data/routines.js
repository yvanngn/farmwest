// 27/11 (nuit, chantier « Habitants vivants », lot 1 : routines ; valeurs 💡 codées directement, à corriger par l'utilisateur).
// Pour chaque habitant : la journée de travail (lundi → vendredi) et celle de repos (samedi, dimanche), en étapes
// [minute de début, lieu]. Un lieu suivi de « ? » n'a lieu qu'un jour sur deux. Lieux possibles (voir routineSpot) :
//   maison (chez lui, ou introuvable s'il n'a pas de maison), absent (introuvable), travail (son poste habituel),
//   balade (sa promenade en forêt), place (place du centre-ville), dimanche (parc ou plage), saloon (une table du saloon).
// Sous la pluie (ou la neige, l'orage), chacun reste chez soi (07/12, l'utilisateur) ; les comptoirs ouverts passent avant.
// Une liste « lundi » remplace la journée de travail le lundi (jour de repos d'Ed).
export const ROUTINES = {
  // 25/12 (l'utilisateur : « varier un peu les routines ») : des étapes qui changent selon le jour (liste = un choix par jour)
  chef: { travail: [[360, 'maison'], [480, 'travail'], [780, ['balade', 'place', 'saloon']], [840, 'travail'], [1080, ['place', 'saloon?', 'balade']], [1140, 'maison']],
    repos: [[360, 'maison'], [600, 'place'], [780, 'dimanche?'], [1020, 'saloon?'], [1140, 'maison']] },
  cuistot: { travail: [[360, 'maison'], [420, 'travail'], [1320, 'maison']],
    repos: [[360, 'maison'], [660, 'dimanche'], [900, 'place'], [1080, 'maison']] },
  ed: { travail: [[360, 'maison'], [660, 'travail'], [1410, 'maison']],
    repos: [[360, 'maison'], [540, 'travail'], [1320, 'maison']],   // 07/12 (l'utilisateur) : le week-end, Ed tient le saloon de 9 h à 22 h
    lundi: [[360, 'maison'], [600, 'place'], [1080, 'maison']] },   // 07/12 (l'utilisateur) : son jour de repos, le lundi
  apprenti: { travail: [[620, 'quai'], [625, 'travail'], [780, 'transat'], [1080, 'quai'], [1095, 'absent']], repos: [[500, 'quai'], [505, 'travail'], [780, 'transat'], [1080, 'quai'], [1095, 'absent']], lundi: [[1439, 'absent']] },   // 21/12 : Junior, l'apprenti d'Ed (marin du port, il vit sur une île au sud) : le matin il part du port à pied vers le bar ; le matin au bar (seulement quand Ed est à mi-temps), l'après-midi sur son transat au port, à 18 h sa barque
  franck: { travail: [[360, 'maison'], [840, 'travail'], [1020, 'saloon?'], [1200, 'absent']],
    repos: [[360, 'maison'], [900, 'place'], [1080, 'saloon'], [1260, 'maison']] },
  harry: { travail: [[420, 'travail'], [720, ['saloon', 'place', 'travail']], [780, 'travail'], [[1080, 1140], ['absent', 'saloon?']], [1260, 'absent']],
    repos: [[600, 'dimanche'], [1020, 'absent']] },
  igor: { travail: [[420, 'travail'], [1140, ['saloon', 'place', 'saloon?']], [1260, 'absent']],
    repos: [[660, 'place'], [1020, 'saloon'], [1200, 'absent']] },
  jojo: { travail: [[480, 'travail'], [720, ['place', 'dimanche', 'place']], [780, 'travail'], [1200, ['saloon?', 'place', 'saloon']], [1290, 'absent']],
    repos: [[540, 'travail'], [900, 'dimanche'], [1140, 'absent']] },
  luna: { travail: [[360, 'maison'], [576, 'mairie'], [960, 'balade'], [1020, 'travail'], [1140, 'maison']],   // 02/12 : au guichet de la mairie de 10 h à 16 h (counters.js)
    repos: [[360, 'maison'], [600, ['dimanche', 'place']], [960, ['balade', 'saloon?']], [1080, 'maison']] },
  // 27/11 (nuit, lot 3) : les commerçants, en dehors des heures de leur comptoir (le comptoir passe avant : counters.js)
  gerald: { travail: [[1080, ['saloon?', 'place?']], [1230, 'absent']],
    repos: [[600, 'dimanche'], [900, 'place?'], [1080, 'saloon?'], [1230, 'absent']] },
  mary: { travail: [[540, ['place?', 'dimanche?']], [700, 'absent']],
    repos: [[600, 'dimanche'], [1020, 'place'], [1200, 'absent']] },
  mikou: { travail: [[1080, 'place?'], [1200, 'absent']],
    repos: [[660, 'dimanche'], [1080, 'saloon?'], [1260, 'absent']] },
  ivan: { travail: [[0, 'absent']],
    repos: [[600, 'place'], [840, 'dimanche'], [1080, 'absent']] },
  michou: { travail: [[0, 'absent']],
    repos: [[540, 'dimanche'], [960, 'place?'], [1140, 'absent']] }
};
// 07/12 : ceux dont le « travail » hors comptoir est dehors (ils rentrent chez eux sous la pluie)
// 21/12 (l'utilisateur) : Ed à mi-temps : le matin aux mines (« absent »), l'après-midi et le soir au bar ; l'apprenti le remplace le matin
export const ROUTINE_ED_MI = { travail: [[360, 'maison'], [420, 'absent'], [780, 'travail'], [1410, 'maison']],
  repos: [[360, 'maison'], [420, 'absent'], [780, 'travail'], [1320, 'maison']],
  lundi: [[360, 'maison'], [600, 'place'], [1080, 'maison']] };
export const TRAVAIL_DEHORS = ['chef', 'franck', 'igor', 'harry', 'jojo', 'luna'];
// Places au saloon (scène « bar ») : une par habitant qui a une routine (dans l'ordre de ROUTINES), jamais deux sur la même.
export const SALOON_SEATS = [{ x: 4.2, y: 12.2 }, { x: 8.8, y: 12.2 }, { x: 12.2, y: 12.2 }, { x: 16.8, y: 12.2 }, { x: 28.2, y: 12.2 }, { x: 32.8, y: 12.2 }, { x: 36.2, y: 12.2 }, { x: 40.8, y: 12.2 }, { x: 8.2, y: 17.2 }, { x: 12.8, y: 17.2 }, { x: 32.2, y: 17.2 }, { x: 5.2, y: 22.2 }, { x: 9.8, y: 22.2 }, { x: 28.8, y: 17.2 }];   // 21/12 : une place de plus (l'apprenti d'Ed)
