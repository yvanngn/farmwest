// 25/12 : textes du carnet du jour, du résumé de la journée et de l'accueil du retour. 🆕 à valider.
export const AGENDA_TXT = {
  titre: '📋 Aujourd’hui', titreDemain: '📋 Demain', titreRetour: '👋 Content de te revoir !',
  complet: '🏆 Partie complétée à {p} % ({n} / {total} succès).',
  rien: 'Journée libre : profite de Farmwest à ton rythme.',
  mur: '🌾 {n} culture(s) prête(s) à récolter.',
  histoire: '💞 {nom} a quelque chose à te raconter.',
  scene: '💞 {nom} aimerait te parler.',
  raoul: '🧳 Raoul le voyageur passe à la halle ce soir.',
  fete: '🎉 C’est la fête : {fete} !',
  anniv: '🎂 C’est l’anniversaire de {nom} : un petit cadeau lui ferait plaisir.',
  daily: '📌 Quête du panneau : {quoi}.',
  sara: '🪤 Sara attend {n} cobaye(s) cette semaine.',
  defi: '🎯 Défi de la semaine : {quoi} ({fait} / {but}).',
  absence: 'Tu étais parti(e) depuis {n} jour(s). Voilà ce qui t’attend :',
  cadeau: '🎁 Pour ton retour : {quoi}.',
  histTitre: '📖 Son histoire', histFaite: '✔ {titre}', histEnCours: '⏳ En cours : {titre}', histSuite: '🔒 La suite à {h} ❤️', histFin: '🌟 Histoire terminée',
  bilanTitre: '🌙 Ta journée',
  bilanArgent: '💰 {n} $ gagnés', bilanCoeurs: '💞 {n} cœur(s) gagné(s)', bilanRecolte: '🌾 {n} récolte(s)', bilanMonstres: '⚔️ {n} monstre(s) vaincu(s)', bilanPoissons: '🎣 {n} poisson(s)'
};
// 25/12 : défis de la semaine (💡 objectifs et récompenses à valider), tirés des activités qui existent déjà
export const DEFIS = [
  { id: 'recolte', t: 'récolter {but} légumes', k: 'harvest', but: 25, prix: 300 },
  { id: 'monstres', t: 'vaincre {but} monstres', k: 'monsters', but: 10, prix: 350 },
  { id: 'fabrique', t: 'fabriquer {but} objets', k: 'crafted', but: 8, prix: 250 },
  { id: 'baies', t: 'cueillir {but} baies', k: 'baies', but: 20, prix: 200 },
  { id: 'coups', t: 'donner {but} coups de main', k: 'coups', but: 5, prix: 300 },
  { id: 'demandes', t: 'remplir {but} demandes d’habitants', k: 'demandes', but: 3, prix: 300 },
  { id: 'bois', t: 'couper {but} bois', k: 'wood', but: 60, prix: 200 },
  { id: 'pierre', t: 'casser {but} pierres', k: 'stone', but: 60, prix: 200 }
];
export const DEFI_TXT = { fini: '🎯 Défi de la semaine réussi : {quoi} ! +{prix} $', titre: '🎯 Défis de la semaine' };
