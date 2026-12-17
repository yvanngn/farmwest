// 17/12 (demandes de l'utilisateur) : la recherche d'or à la batée (trouvée dans la malle de Mélodie) et les virevoltants. 💡 valeurs, 🆕 textes
export const OR_ZONES = { rondpoint: 3, montagne: 1 };   // endroits qui brillent chaque jour
export const OR_PAILLETTES = [2, 4], OR_PERDU = .15, OR_OBJETS = ['vieux_bouton', 'vieille_piece', 'bague_perdue'];
export const VIRE = { tous: [25, 60], vitesse: 3.1, rayon: .85, fibres: [1, 2], rare: .06 };   // secondes entre deux ; cases par seconde
export const RIV_TXT = {
  titre: '✨ La batée de Mélodie', aide: 'Fais tourner la batée avec le doigt (ou appuie sur le bouton, en rythme). Doucement : trop vite, l’or s’en va !', tourner: '🔄 Tourner', vite: 'Trop vite ! Le sable emporte l’or…', bien: 'Continue, ça brille…',
  gain: '✨ +{n} paillettes d’or', rien: 'Rien que du sable, cette fois.', perdu: '✨ Un objet perdu dans le sable : {n} !', premiere: ['La batée de Mélodie… Elle tient bien dans la main.', 'Il paraît que l’or brille encore, par endroits, dans l’eau : la rivière du rond-point, et le lac de la montagne.'],
  vire: '🌾 +{n} fibre(s)', vireRare: '🌾 Il y avait quelque chose, coincé dans le virevoltant : {n} !', tresse: '🧵 Patron appris : tisser les fibres en tissu (menu, Recettes)'
};
