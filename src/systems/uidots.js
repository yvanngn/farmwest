// 26/11 (refonte validée par l'utilisateur) : pastilles rouges — sur ⭐ quand une quête a avancé depuis la dernière fois
// qu'on a regardé les quêtes, sur ☰ quand le menu a quelque chose de nouveau (nouvelle rubrique, nouvelle recette).
// Logique pure : une « signature » de l'état, comparée à celle vue (gardée dans S.ui).
const hash = str => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return h; };
export const questSig = S => hash(JSON.stringify(S.quests || {}));
export const menuSig = (S, shown) => hash(shown.join() + '|' + (S.recipes || []).length + '|' + Object.keys(S.fishLog || {}).length);
export function dots(S, shown) {
  const u = S.ui || {};
  return { quests: u.seenQ != null && u.seenQ !== questSig(S), menu: u.seenM != null && u.seenM !== menuSig(S, shown) };
}
// Première fois : rien n'est « nouveau » (on note l'état de départ).
export function initDots(S, shown) { S.ui ||= {}; if (S.ui.seenQ == null) S.ui.seenQ = questSig(S); if (S.ui.seenM == null) S.ui.seenM = menuSig(S, shown); }
export const seeQuests = S => { (S.ui ||= {}).seenQ = questSig(S); };
export const seeMenu = (S, shown) => { (S.ui ||= {}).seenM = menuSig(S, shown); };
