// 04/12 (chantier 4 « ergonomie », lot U4, décisions de l'utilisateur) : réglages de confort, mémorisés sur l'appareil.
//  - taille du texte des panneaux et dialogues (normal, grand, très grand) ;
//  - vibrations aux moments utiles, ACTIVÉES par défaut (choix de l'utilisateur, pour voir), qu'on peut couper ;
//  - animations réduites (suit aussi le réglage du téléphone « réduire les animations »).
const K = { texte: 'ferme_texte', vib: 'ferme_vibrations', anim: 'ferme_anim_reduites', gaucher: 'ferme_gaucher', voix: 'ferme_voix', contraste: 'ferme_contraste' };   // 25/12 : gaucher, lecture à voix haute, repères renforcés
export const TAILLES_TEXTE = { normal: 'Normal', grand: 'Grand', tres: 'Très grand' };
const lire = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch { /* stockage refusé : réglage pour cette fois */ } };

export const getTexte = () => { const v = lire(K.texte, 'normal'); return TAILLES_TEXTE[v] ? v : 'normal'; };
export const getVib = () => lire(K.vib, '1') !== '0';
export const getAnimReduites = () => lire(K.anim, '0') === '1';
export const getGaucher = () => lire(K.gaucher, '0') === '1';
export const getVoix = () => lire(K.voix, '0') === '1';
export const getContraste = () => lire(K.contraste, '0') === '1';
export function setGaucher(v) { ecrire(K.gaucher, v ? '1' : '0'); appliquerConfort(); }
export function setVoix(v) { ecrire(K.voix, v ? '1' : '0'); if (!v) taire(); }
export function setContraste(v) { ecrire(K.contraste, v ? '1' : '0'); appliquerConfort(); }
// 25/12 : lecture à voix haute des bulles (voix française du téléphone, si elle existe)
export function lire_haut(texte) {
  if (!getVoix() || typeof speechSynthesis === 'undefined' || !texte) return false;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(texte).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '')); u.lang = 'fr-FR'; u.rate = 1.05; speechSynthesis.speak(u); return true; } catch { return false; }
}
export function taire() { try { typeof speechSynthesis !== 'undefined' && speechSynthesis.cancel(); } catch { /* rien */ } }
export function setTexte(v) { ecrire(K.texte, v); appliquerConfort(); }
export function setVib(v) { ecrire(K.vib, v ? '1' : '0'); if (v) vibrer('ok'); }
export function setAnimReduites(v) { ecrire(K.anim, v ? '1' : '0'); appliquerConfort(); }

export function appliquerConfort() {
  if (typeof document === 'undefined') return;
  const b = document.body; if (!b) return;
  b.classList.toggle('texte-grand', getTexte() === 'grand');
  b.classList.toggle('texte-tres', getTexte() === 'tres');
  b.classList.toggle('anim-reduites', getAnimReduites());
  b.classList.toggle('gaucher', getGaucher()); b.classList.toggle('contraste', getContraste());
}

// Motifs courts (en millisecondes) : on sent l'événement sans que ce soit pénible.
const MOTIFS = { coup: [60], recolte: [25], poisson: [40, 60, 40], refus: [20, 50, 20], niveau: [30, 40, 30, 40, 80], ok: [30] };
// Bruitage du jeu → motif de vibration. chop = hache, pick = pioche, break = arbre ou caillou qui cède.
export const VIB_SONS = { chop: 'coup', pick: 'coup', break: 'coup', hurt: 'coup', hit: 'coup', harvest: 'recolte', denied: 'refus' };
export function vibrer(quoi) {
  if (!getVib() || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;   // téléphone qui ne vibre pas (iPhone, ordinateur) : rien
  try { return navigator.vibrate(MOTIFS[quoi] || MOTIFS.ok); } catch { return false; }
}
