// 30/11 : UN SEUL référentiel de ce que le jeu tient de la base (service commun) : les textes modifiés et les prix modifiés, gardés sur
// l'appareil pour jouer sans connexion en attendant son retour. Une seule clé de stockage ; si c'est gros (ou si le stockage est plein),
// elle est compressée (gzip). Lecture synchrone au démarrage (le jeu s'affiche tout de suite avec les derniers textes et prix connus).
// Hors de S : ce n'est pas la sauvegarde du joueur.
const KEY = 'ferme_ref', GZ = KEY + '_gz', LEGACY = { textes: 'ferme_textes', prix: 'ferme_prix' }, GROS = 200000;
const ref = { textes: {}, prix: {} };
const lire = k => { try { return localStorage.getItem(k); } catch { return null; } };
const json = s => { try { const o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch { return null; } };

export const refGet = () => ref;

/** Lecture synchrone (démarrage) ; reprend aussi les anciennes clés séparées, puis les supprime. */
export function refLoad() {
  const o = json(lire(KEY));
  if (o) { Object.assign(ref.textes, o.textes || {}); Object.assign(ref.prix, o.prix || {}); }
  for (const [part, k] of Object.entries(LEGACY)) { const l = json(lire(k)); if (l && !o) Object.assign(ref[part], l); try { localStorage.removeItem(k); } catch { /* rien */ } }
  return ref;
}

const b64 = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
const flux = async (type, data) => { const cs = new (type === 'gzip' ? CompressionStream : DecompressionStream)('gzip'); const w = cs.writable.getWriter(); w.write(data); w.close(); return new Response(cs.readable).arrayBuffer(); };

/** Lecture de la copie compressée (si la copie claire manque) : asynchrone ; renvoie vrai si elle a apporté quelque chose. */
export async function refLoadGz() {
  const s = lire(GZ); if (!s || lire(KEY) || typeof DecompressionStream === 'undefined') return false;
  try { const raw = Uint8Array.from(atob(s), c => c.charCodeAt(0)), o = json(new TextDecoder().decode(await flux('gunzip', raw))); if (!o) return false;
    Object.assign(ref.textes, o.textes || {}); Object.assign(ref.prix, o.prix || {}); return true; } catch { return false; }
}

let minuteur = null;
async function ecrire() {
  const s = JSON.stringify(ref);
  try { if (s.length > GROS) throw 0; localStorage.setItem(KEY, s); localStorage.removeItem(GZ); return; } catch { /* gros ou stockage plein : compression */ }
  try { if (typeof CompressionStream === 'undefined') return; localStorage.setItem(GZ, b64(await flux('gzip', new TextEncoder().encode(s)))); localStorage.removeItem(KEY); } catch { /* stockage bloqué */ }
}
const planifier = () => { clearTimeout(minuteur); minuteur = setTimeout(ecrire, 300); };

/** Un texte ou un prix change (v null : retour à l'origine). part : 'textes' | 'prix'. */
export function refSet(part, k, v) { if (v == null) delete ref[part][k]; else ref[part][k] = v; planifier(); }
/** Remplace toute une partie (instantané du serveur) ; renvoie les clés qui n'existent plus (à remettre à l'origine). */
export function refReplace(part, map) { const gone = Object.keys(ref[part]).filter(k => !(k in map)); ref[part] = { ...map }; planifier(); return gone; }
