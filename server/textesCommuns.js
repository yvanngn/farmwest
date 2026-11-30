// Textes du jeu tenus par le service commun (zedtk.com/atelier) au lieu de la base de farmwest.
// Le serveur interroge le service à intervalle régulier, compare avec l'instantané précédent, et ne diffuse que les
// différences à tous les joueurs connectés (même message { t: 'texts', k, v } qu'avant ; v null = retour à l'origine).
// 30/11 : même suivi pour les prix des objets (chemin 'prix') : un seul interrogateur côté serveur, quel que soit le nombre de joueurs.
// Actif seulement si COMMON_URL est défini (ex. https://zedtk.com/atelier/api) : sinon farmwest garde sa base.

const pareil = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {object} o
 * @param {string} o.base         adresse de l'API du service commun
 * @param {string} [o.jeu]        nom du jeu dans le service
 * @param {number} [o.intervalle] délai entre deux interrogations (ms)
 * @param {(k, v) => void} o.diffuser   appelé pour chaque texte modifié
 * @param {typeof fetch} [o.fetch]
 */
export function suivreTextesCommuns({ base, jeu = 'farmwest', chemin = 'textes', intervalle = 5000, diffuser, fetch: f = fetch, log = () => {} }) {
  let instantane = {};   // clé -> valeur publiée (ce que voient les joueurs)
  let pret = false;
  const interroger = async () => {
    const r = await f(`${base}/${chemin}/${encodeURIComponent(jeu)}`, { cache: 'no-store' });
    if (!r.ok) throw new Error('service commun : ' + r.status);
    const nouveau = await r.json();
    if (pret) {
      for (const k of new Set([...Object.keys(instantane), ...Object.keys(nouveau)])) {
        if (!pareil(instantane[k] ?? null, nouveau[k] ?? null)) diffuser(k, nouveau[k] ?? null);
      }
    }
    instantane = nouveau;
    pret = true;
  };
  // la première lecture ne diffuse rien : les joueurs qui se connectent reçoivent l'instantané (texts_get)
  let minuteur = null;
  const tourner = () => { minuteur = setTimeout(async () => { try { await interroger(); } catch (e) { log(e.message); } tourner(); }, intervalle); };
  return {
    demarrer: async () => { try { await interroger(); } catch (e) { log(e.message); } tourner(); },
    arreter: () => clearTimeout(minuteur),
    interroger,
    instantane: () => ({ ...instantane }),
  };
}
