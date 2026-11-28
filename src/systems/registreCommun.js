// Adaptation de farmwest au moteur d'éditeur commun (zedtk.com/atelier : services/common).
// Le registre de farmwest (buildRegistry, construit depuis ses données vivantes) devient le registre attendu par
// window.COMMON.ouvrirEditeur : { cle, defaut, salle, categorie }. Les modifications publiées par le service commun
// sont réappliquées aux données de farmwest (applyText) ; les validations sont les empreintes de src/core/hash.js,
// donc la liste VALIDES reste valable telle quelle.
import { buildRegistry, applyText } from './texts.js';
import { VALIDES } from '../data/valides.js';

/** Catégorie lisible d'un texte d'habitant (conversation, histoire, questions…). Les autres textes : « divers ». */
const categorieDe = e => (e.path[0] === 'npc' && e.path[2]) || 'divers';

/** Registre au format du moteur commun. Une entrée par texte, sans effet de bord. */
export function registreCommun() {
  return buildRegistry().map(e => ({
    cle: e.key,
    defaut: JSON.parse(e.base),   // texte d'origine (chaîne ou liste de répliques)
    salle: e.group,               // l'éditeur regroupe par habitant ou par groupe de textes
    categorie: categorieDe(e),
  }));
}

/** Réapplique les modifications publiées (clé -> valeur, null = retour à l'origine) aux données du jeu. */
export function appliquerModifs(modifs, npcs = null) {
  let n = 0;
  for (const [cle, v] of Object.entries(modifs || {})) if (applyText(cle, v, npcs)) n++;
  return n;
}

/** Ajoute les empreintes validées côté service commun à l'ensemble des textes relus de farmwest. */
export function appliquerValides(empreintes) {
  for (const h of empreintes || []) VALIDES.add(h);
  return VALIDES.size;
}
