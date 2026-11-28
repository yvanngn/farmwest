// Envoie au service commun les textes déjà relus par l'utilisateur (src/data/valides.js), par lots.
// Usage : COMMON_PASSWORD=… node tools/migrer-valides-commun.mjs https://zedtk.com/atelier/api
// Sans effet de bord sur farmwest : il lit seulement la liste. Relancer est sans risque (les empreintes existantes sont ignorées).
import { VALIDES } from '../src/data/valides.js';

const base = process.argv[2] || process.env.COMMON_URL;
const mdp = process.env.COMMON_PASSWORD;
if (!base || !mdp) {
  console.error('Usage : COMMON_PASSWORD=… node tools/migrer-valides-commun.mjs <url-api-commun>');
  process.exit(1);
}
const TAILLE = 5000;
const liste = [...VALIDES];
let envoyees = 0;
for (let i = 0; i < liste.length; i += TAILLE) {
  const lot = liste.slice(i, i + TAILLE);
  const r = await fetch(`${base}/valides/farmwest`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'X-Common-Password': mdp },
    body: JSON.stringify({ ajouter: lot }),
  });
  if (!r.ok) {
    console.error(`Échec du lot ${i / TAILLE + 1} : ${r.status} ${await r.text()}`);
    process.exit(2);
  }
  envoyees += lot.length;
}
console.log(`${envoyees} empreintes envoyées au service commun (farmwest).`);
