// 06/12 (chantier atelier) : affiche les repères trouvés par src/render/perso.js pour chaque case d'une planche (débogage).
// Usage : node tools/persos/perso-reperes.mjs <dossier brut de perso-apercu.py> <planche>
import fs from 'node:fs';
import { reperes } from '../../src/render/perso.js';
import { SHEETS } from '../../src/render/sheets.gen.js';
const [dir, name] = process.argv.slice(2), S = SHEETS[name], m = JSON.parse(fs.readFileSync(`${dir}/${name}.json`, 'utf8'));
const z = new Uint8ClampedArray(fs.readFileSync(`${dir}/${name}.zones.rgba`));
for (let r = 0; r < Math.round(m.h / S.sh); r++) for (let c = 0; c < Math.round(m.w / S.sw); c++) {
  const R = reperes(z, m.w, c * S.sw, r * S.sh, S.sw, S.sh, r % 3);
  console.log(r, c, JSON.stringify(R && { tete: R.tete, visage: R.visage, yeux: R.yeux, cou: R.cou, taille: R.taille }));
}
