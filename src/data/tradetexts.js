// 27/11 (nuit) : textes de l'échange entre joueurs (🆕, dans l'éditeur, groupe « Échange entre joueurs »). {nom} = l'autre joueur.
export const TRADE_TEXTS = {
  propose: '🤝 Tu proposes un échange à {nom}…',
  demande: '{nom} te propose un échange.',
  oui: '🤝 Voyons ça', non: 'Non merci.',
  refuse: '🤝 Échange refusé.',
  manque: '🤝 Échange annulé : il te manque ce que tu proposais.',
  conclu: '🤝 Échange conclu avec {nom} !',
  annule: '🤝 {nom} a annulé l’échange.',
  titre: '🤝 Échange avec {nom}', donnes: 'Tu donnes', recois: 'Tu reçois', rien: '(rien pour l’instant)',
  sac: 'Ton sac (touche pour ajouter)', sacVide: 'Sac vide.', valider: '✅ Valider', annuler: '✕ Annuler',
  aide: 'Si l’un de vous change son offre, il faut valider à nouveau.'
};
export const tt = (k, nom = '') => String(TRADE_TEXTS[k] || '').replace(/\{nom\}/g, nom);
