// 23/11 (règle de l'utilisateur) : les textes qui parlent du héros s'accordent tout seuls à son genre (look.body : 'h' ou 'f').
// À écrire dans les dialogues :
//   - « fatigué(e) », « prêt(e) », « content(e) », « heureux(se) », « nouveau(elle) »… : forme masculine suivie de la marque
//     du féminin entre parenthèses (homme → « fatigué », femme → « fatiguée ») ;
//   - « {il|elle} », « {un nouvel habitant|une nouvelle habitante} » : les deux formes, masculin d'abord.
// Pure : utilisable partout (dialogues, messages à l'écran).
const SPECIAL = { 'x:se': w => w.slice(0, -1) + 'se', 'eur:euse': w => w.slice(0, -3) + 'euse', 'eau:elle': w => w.slice(0, -3) + 'elle', 'f:ve': w => w.slice(0, -1) + 've', 'teur:trice': w => w.slice(0, -4) + 'trice' };
export const isFemale = S => !!(S && S.look && S.look.body === 'f');
export function genre(text, S) {
  if (typeof text !== 'string') return text;
  const f = isFemale(S);
  return text
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, w) => f ? w : m)
    .replace(/([A-Za-zÀ-ÿœ]+)\((e|es|ne|le|se|ve|euse|elle|trice)\)/g, (_, w, suf) => {
      if (!f) return w;
      for (const k in SPECIAL) { const [end, s] = k.split(':'); if (s === suf && w.endsWith(end)) return SPECIAL[k](w); }
      return w + suf;
    });
}
