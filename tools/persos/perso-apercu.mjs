// 06/12 (chantier atelier) : aperçu SANS navigateur du moteur src/render/perso.js sur les vraies planches.
// tools/persos/perso-apercu.py décode les planches (RGBA brut), ce script compose, le .py enregistre l'image.
// Usage : node tools/persos/perso-apercu.mjs <dossier brut> '<réglages JSON : [[planche, réglage], …]>'
import fs from 'node:fs';
import { composePixels } from '../../src/render/perso.js';
import { SHEETS } from '../../src/render/sheets.gen.js';
const [dir, json] = process.argv.slice(2), essais = JSON.parse(json);
essais.forEach(([name, P], k) => {
  const meta = JSON.parse(fs.readFileSync(`${dir}/${name}.json`, 'utf8')), S = SHEETS[name];
  const d0 = new Uint8ClampedArray(fs.readFileSync(`${dir}/${name}.rgba`)), z0 = new Uint8ClampedArray(fs.readFileSync(`${dir}/${name}.zones.rgba`));
  const R = composePixels(P, d0, z0, meta.w, meta.h, S);
  fs.writeFileSync(`${dir}/out${k}.rgba`, R.D); fs.writeFileSync(`${dir}/out${k}.json`, JSON.stringify({ w: meta.w, h: R.H }));
});
