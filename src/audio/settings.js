// Réglages audio (purs, testables) + choix de l'ambiance selon l'état du jeu.
import { isWet } from '../systems/weather.js';
import { feteEnCours } from '../systems/fetes.js';

const KEY = 'ferme_audio_v1';
export const DEFAULTS = { music: { vol: 0.5, on: true }, sfx: { vol: 0.8, on: true } };

export function loadSettings(storage) {
  try {
    const s = JSON.parse(storage && storage.getItem(KEY));
    if (s && s.music && s.sfx) return { music: { ...DEFAULTS.music, ...s.music }, sfx: { ...DEFAULTS.sfx, ...s.sfx } };
  } catch { /* stockage indisponible */ }
  return JSON.parse(JSON.stringify(DEFAULTS));   // 26/11 : structuredClone n'existe pas sur les vieux téléphones (le jeu ne démarrait pas)
}
export function saveSettings(storage, s) { try { storage && storage.setItem(KEY, JSON.stringify(s)); } catch { /* ignoré */ } }

// Remonter un curseur réactive le son.
export function setVolume(s, ch, v) { s[ch].vol = Math.max(0, Math.min(1, v)); if (s[ch].vol > 0) s[ch].on = true; return s; }
export function toggle(s, ch) { s[ch].on = !s[ch].on; return s; }
export const effective = (s, ch) => (s[ch].on ? s[ch].vol : 0);

// Une musique par ambiance.
const MINE = new Set(['carriere', 'carriere_haut', 'dedale', 'wild']);
const INTERIEUR = z => /^(shop_|house|maison|grange|coop|barn|pigsty|bar|clinique|musee_int|ranch_|ed|luna|franck|hailey|myst|remy|rouky|sara|resto|manu_cache|cave_melodie)/.test(z);
export function pickTrack(S, screen) {
  if (screen === 'title') return 'title';
  if (S.quests && S.quests.fete && S.quests.fete.on && (S.scene === 'ranch')) return 'fete';   // 22/11 : le concert de la fête d'accueil
  if (isWet(S.weather)) return 'rain';
  const z = String(S.scene || 'farm').split(/[:@]/)[0];
  if (z === 'ranch' && feteEnCours(S) === 'fleurs') return 'fete';   // 04/12 : le concert de la fête des fleurs
  if (z === 'bar') return 'saloon';   // 04/12 (I7) : le saloon a son piano, même la nuit
  if (screen === 'combat') return 'combat';   // 24/12
  if (S.minute >= 1200 || S.minute < 360) return 'night';
  if (MINE.has(z) || /grotte|cave_/.test(z)) return 'mine';
  if (z === 'cimetiere') return 'cimetiere';   // 24/12
  if (z === 'montagne' || /^mont_/.test(z)) return 'montagne';   // 24/12
  if (z === 'plage' || z === 'port' || z === 'route_plage') return 'mer';
  if (z === 'foret' || z === 'gforet') return 'foret';
  if (z === 'town' || z === 'place' || z === 'quartier' || z === 'gare' || /^shop_/.test(z)) return 'ville';
  return ['printemps', 'ete', 'automne', 'winter'][S.season || 0] || 'day';   // 04/12 (I7) : un thème par saison
}
// Ambiances en boucle (bruitages).
export function pickAmbience(S, screen) {
  if (screen === 'title') return null;
  // 18/12 (l'utilisateur : « le vent constant est presque pénible ») : plus de bruits de fond en souffle (vent, pluie, rivière, mer, brouhaha) ; seuls les grillons du soir restent
  const z = String(S.scene || 'farm').split(/[:@]/)[0]; if (INTERIEUR(z) || isWet(S.weather)) return null;
  if ((S.minute >= 1140) && S.season < 3) return 'crickets';
  return null;
}
