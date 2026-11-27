// 27/11 (soir) : empreinte courte d'un texte (pour savoir s'il a été validé par l'utilisateur sans garder tout le texte).
export const textHash = t => { let h = 5381; const s = String(t).normalize('NFC').trim(); for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); };
