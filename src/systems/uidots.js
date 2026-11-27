// 26/11 (refonte validée par l'utilisateur) : pastilles — sur ⭐ quand une quête a avancé depuis la dernière fois qu'on a
// regardé les quêtes, sur ☰ / 🎒 quand le menu a quelque chose de nouveau.
// 27/11 (lot 2 du patch 0.3.0, [14], choix de l'utilisateur) : la pastille montre l'ICÔNE de ce qui est nouveau, et dans le menu
// la rubrique et la tuile concernées sont mises en évidence, jusqu'à ce qu'on ouvre la tuile.
// Logique pure : ce qu'on a déjà vu est gardé dans S.ui (tuiles vues, nombre de recettes et de poissons vus, quêtes vues).
const hash = str => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return h; };
export const questSig = S => hash(JSON.stringify(S.quests || {}));
const nRec = S => (S.recipes || []).length, nFish = S => Object.keys(S.fishLog || {}).length;
// Tuiles du menu qui ont du nouveau (dans l'ordre du menu).
export function newTiles(S, shown) {
  const u = S.ui || {}; if (!u.seenTiles) return [];
  return shown.filter(k => !u.seenTiles.includes(k)
    || (k === 'recettes' && nRec(S) > (u.seenRec ?? nRec(S)))
    || (k === 'poissons' && nFish(S) > (u.seenFish ?? nFish(S)))
    || (k === 'quests' && u.seenQ != null && u.seenQ !== questSig(S)));
}
export function dots(S, shown) {
  const u = S.ui || {}, tiles = newTiles(S, shown).filter(k => k !== 'quests');
  return { quests: u.seenQ != null && u.seenQ !== questSig(S), menu: tiles.length > 0, tiles };
}
// Première fois : rien n'est « nouveau » (on note l'état de départ).
export function initDots(S, shown) {
  S.ui ||= {}; if (S.ui.seenQ == null) S.ui.seenQ = questSig(S);
  if (!S.ui.seenTiles) { S.ui.seenTiles = [...shown]; S.ui.seenRec = nRec(S); S.ui.seenFish = nFish(S); }
}
// On a ouvert une tuile : elle n'est plus nouvelle.
export function seeTile(S, k) {
  const u = (S.ui ||= {}); u.seenTiles ||= []; if (!u.seenTiles.includes(k)) u.seenTiles.push(k);
  if (k === 'recettes') u.seenRec = nRec(S); if (k === 'poissons') u.seenFish = nFish(S); if (k === 'quests') u.seenQ = questSig(S);
}
export const seeQuests = S => seeTile(S, 'quests');
export const seeMenu = (S, shown) => { for (const k of shown) seeTile(S, k); };
