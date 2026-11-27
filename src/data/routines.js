// 27/11 (nuit, chantier « Habitants vivants », lot 1 : routines ; valeurs 💡 codées directement, à corriger par l'utilisateur).
// Pour chaque habitant : la journée de travail (lundi → vendredi) et celle de repos (samedi, dimanche), en étapes
// [minute de début, lieu]. Un lieu suivi de « ? » n'a lieu qu'un jour sur deux. Lieux possibles (voir routineSpot) :
//   maison (chez lui, ou introuvable s'il n'a pas de maison), absent (introuvable), travail (son poste habituel),
//   balade (sa promenade en forêt), place (place du centre-ville), dimanche (parc ou plage), saloon (une table du saloon).
// Sous la pluie, on ne flâne pas dehors : place, dimanche et balade deviennent le saloon (la maison après 21 h).
export const ROUTINES = {
  chef: { travail: [[360, 'maison'], [480, 'travail'], [780, 'balade'], [840, 'travail'], [1080, 'place?'], [1140, 'maison']],
    repos: [[360, 'maison'], [600, 'place'], [780, 'dimanche?'], [1020, 'saloon?'], [1140, 'maison']] },
  cuistot: { travail: [[360, 'maison'], [420, 'travail'], [1320, 'maison']],
    repos: [[360, 'maison'], [660, 'dimanche'], [900, 'place'], [1080, 'maison']] },
  ed: { travail: [[360, 'maison'], [660, 'travail'], [1410, 'maison']],
    repos: [[360, 'maison'], [600, 'place'], [1080, 'maison']] },   // le week-end, le saloon est fermé (décision du 19/11)
  franck: { travail: [[360, 'maison'], [840, 'travail'], [1020, 'saloon?'], [1200, 'absent']],
    repos: [[360, 'maison'], [900, 'place'], [1080, 'saloon'], [1260, 'maison']] },
  harry: { travail: [[420, 'travail'], [720, 'saloon?'], [780, 'travail'], [1080, 'absent']],
    repos: [[600, 'dimanche'], [1020, 'absent']] },
  igor: { travail: [[420, 'travail'], [1140, 'saloon?'], [1260, 'absent']],
    repos: [[660, 'place'], [1020, 'saloon'], [1200, 'absent']] },
  jojo: { travail: [[480, 'travail'], [720, 'place'], [780, 'travail'], [1200, 'saloon?'], [1290, 'absent']],
    repos: [[540, 'travail'], [900, 'dimanche'], [1140, 'absent']] },
  luna: { travail: [[360, 'maison'], [420, 'travail'], [960, 'balade'], [1020, 'travail'], [1140, 'maison']],
    repos: [[360, 'maison'], [600, 'dimanche'], [960, 'balade'], [1080, 'maison']] }
};
// Places au saloon (scène « bar ») : une par habitant qui a une routine (dans l'ordre de ROUTINES), jamais deux sur la même.
export const SALOON_SEATS = [{ x: 4.5, y: 6.6 }, { x: 9.5, y: 6.6 }, { x: 4.5, y: 8.6 }, { x: 9.5, y: 8.6 }, { x: 6.5, y: 4.6 }, { x: 1.5, y: 7.6 }, { x: 10.5, y: 5.6 }, { x: 1.5, y: 5.6 }];
