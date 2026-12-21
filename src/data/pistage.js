// 22/12 (l'utilisateur) : le pistage, appris par Ackbar (année 2). Les bêtes laissent des traces ; au bout, une trouvaille.
// Jamais d'animal tué. Animaux, lieux, trouvailles et chances : propositions de Claude (💡). Textes 🆕 (à valider).
export const PISTES_PAR_JOUR = 3, PAS = 7, PRESENT = .35, FUITE = 3.2;   // 💡 ; FUITE : on court à moins de 3,2 cases → il fuit
export const ANIMAUX = {
  cerf:    { n: 'Cerf', e: '🦌', zones: ['gforet', 'clairiere', 'mont_prairie'], trouve: 'bois_cerf', rare: 'bois_cerf_royal' },
  ours:    { n: 'Ours', e: '🐻', zones: ['montagne', 'mont_sentier', 'mont_cache'], trouve: 'poils_ours', rare: 'griffe_ours' },
  coyote:  { n: 'Coyote', e: '🐺', zones: ['route', 'route_est', 'route_plage', 'sentier'], trouve: 'poils_coyote', rare: 'croc_coyote' },
  aigle:   { n: 'Aigle', e: '🦅', zones: ['montagne', 'mont_prairie', 'carriere_haut'], trouve: 'plume_aigle', rare: 'plume_doree' },
  serpent: { n: 'Serpent à sonnette', e: '🐍', zones: ['route', 'rondpoint', 'route_ville'], trouve: 'mue_serpent', rare: 'sonnette' },
  bison:   { n: 'Bison', e: '🦬', zones: ['mont_prairie', 'route_est', 'clairiere'], trouve: 'laine_bison', rare: 'corne_bison' },
  raton:   { n: 'Raton laveur', e: '🦝', zones: ['plage', 'port', 'gforet'], trouve: 'nid_vide', rare: 'perle' }
};
export const PISTE_TXT = {
  titre: '🐾 Le pistage',
  trace: '🐾 Des traces de {animal}… Suis-les !',
  trouve: '🐾 Au bout de la piste : {objet} !',
  rare: '✨ Le {animal} t’a laissé(e) approcher : {objet} !',
  fuite: '💨 Le {animal} t’a entendu(e) courir… il s’enfuit ! Marche doucement la prochaine fois.',
  approche: '🤫 Un {animal} est au bout de la piste. Approche-toi doucement, sans courir…',
  premiere: ['Ackbar m’a appris à lire les traces. Chaque matin, des pistes apparaissent dans la nature.', 'Il faut les suivre jusqu’au bout, et marcher doucement : si une bête est encore là, elle me laissera peut-être un cadeau.']
};
