// 25/11 (demande de l'utilisateur) : Myst, renfermé et timide, aime les animaux et finira par ouvrir le cabinet
// vétérinaire du centre-ville. Un terrain lui est réservé (TOWN_B.P, au sud-est, à côté du restaurant) ; quand on
// atteint 5 cœurs avec lui, il en parle et une quête demande de construire le cabinet au marteau. Logique pure.
import { has, add } from './inventory.js';
import { hearts } from './social.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export const VETO_HEARTS = 10;   // 20/12 (décision de l'utilisateur) : le cabinet arrive en dernier, à 10 cœurs
export const VETO_COST = { wood: 1200, stone: 600 };   // 25/11 : quantités fixées par l'utilisateur
export const vetoQ = S => (S.veto ||= { asked: false, built: false, told: false });
export const vetoUnlocked = S => !!(S.veto && S.veto.asked) || hearts((S.social && S.social.myst) || { points: 0 }) >= VETO_HEARTS;

// 🆕 répliques de Myst pour la quête (à relire)
export const VETO_LINES = {
  ask: ["… Je peux te dire un truc ?", "Les patrons ne veulent pas de moi. Je leur fais peur, je crois.",
    "Avec les bêtes, c'est différent. Elles ne me jugent pas.",
    "Il y a un terrain vide au centre-ville, près du restaurant. Si quelqu'un y bâtissait un cabinet… je pourrais soigner les animaux."],
  reminder: "Le terrain près du restaurant… tu crois que c'est possible ?",
  thanks: ["Tu… tu l'as construit ? Pour moi ?", "Je ne sais pas quoi dire. Personne n'avait jamais fait ça.", "Je vais m'occuper des animaux du village. Merci."]
};

// Parler à Myst : la quête prend la main quand elle a quelque chose à dire (true), sinon false.
export function mystVetoTalk(g, n, say) {
  const S = g.S, q = vetoQ(S);
  if (!vetoUnlocked(S) || q.told) return false;
  if (!q.asked) { q.asked = true; say(VETO_LINES.ask, { onEnd: () => g.bus.emit('toast', MSG.veto.nouvelleQueteCabinet) }); return true; }
  if (q.built) { q.told = true; say(VETO_LINES.thanks, { onEnd: () => { g.bus.emit('sfx', 'levelup'); g.bus.emit('questDone', 'veto'); } }); return true; }
  return false;   // pas encore construit : discussion normale (le rappel passe par la quête)
}

// Toucher le terrain réservé : panneau, ou construction au marteau avec le matériel.
export function buildVeto(g) {
  const S = g.S, q = vetoQ(S);
  if (q.built) { g.bus.emit('toast', q.told ? '🐾 Le cabinet vétérinaire de Myst.' : '🐾 Le cabinet est prêt. Va l’annoncer à Myst !'); return 'built'; }
  if (!q.asked) { g.bus.emit('toast', MSG.veto.terrainReserveBientot); return 'reserved'; }
  if (S.sel !== 'hammer') { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.veto.prendsMarteauPour, { wood: VETO_COST.wood, stone: VETO_COST.stone })); return 'need'; }
  const miss = Object.entries(VETO_COST).filter(([k, n]) => !has(S, k, n));
  if (miss.length) { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', fill(MSG.veto.pourBatirCabinet, { wood: VETO_COST.wood, stone: VETO_COST.stone, wood2: S.inv.wood || 0, stone2: S.inv.stone || 0 })); return 'missing'; }
  for (const [k, n] of Object.entries(VETO_COST)) add(g, k, -n);
  q.built = true;
  g.bus.emit('swing', 'hammer'); g.bus.emit('sfx', 'craft'); g.bus.emit('toast', MSG.veto.cabinetVeterinaireEst);
  return 'built';
}
