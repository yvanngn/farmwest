// 04/12 (chantier 4 « ergonomie », lot U3) : chaque zone du jeu, capturée à plusieurs heures, et vérifiée à pied.
// Lance le vrai jeu dans Chrome (sans écran, grand téléphone en paysage), se téléporte dans chaque zone (mode test), puis :
//   - capture à 8 h, 13 h, 19 h et 23 h (sorties/zones/, hors du dépôt) ;
//   - CHEMINS : depuis l'arrivée, recherche en largeur sur la grille de collisions du jeu (movement.blocked, la même que pour
//     le joueur) : chaque porte ou sortie et chaque habitant présent doit être atteignable à pied ; sinon, c'est signalé ;
//   - ARRIVÉE : le joueur ne doit pas apparaître dans un mur ;
//   - NUIT : luminosité moyenne de la capture de 23 h (trop sombre pour voir où aller ?).
// Sortie : docs/ZONES.md. Rien ici n'est chargé par le jeu. Usage : node tools/zones.mjs [zone…]
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { launchChrome, serveGame, newSoloGame, phone, teleport, sleep, ROOT } from './lib/chrome.mjs';

// Passages fermés EXPRÈS (un obstacle à casser, une étape du jeu) : notés « attendu », pas comme un problème
const ATTENDU = { 'farm→edge:E': 'gros arbre à abattre (vers la forêt, flags.foretTree)', 'foret→gforet': 'gros arbre à abattre (grande forêt)', grange: 'planches (hache) et éboulis (pioche) à casser : la suite des tunnels' };
const HEURES = [[480, '08h'], [780, '13h'], [1140, '19h'], [1380, '23h']];
const W = 915, H = 412;

// Dans la page : chemins depuis l'entrée de la zone (case libre à côté de la 1re porte : la téléportation du mode test pose le
// joueur n'importe où, derrière un comptoir par exemple) ; un habitant compte comme joignable à 2 cases (par-dessus un comptoir).
// Pas de commentaire // dans ce code : il est envoyé à la page sur une seule ligne.
const CHEMINS = `(async()=>{
  const g = window.__g, S = g.S, M = await import('./src/systems/movement.js'), Z = (await import('./src/world/scenes.js')).SCENES[S.scene] || {};
  const Wd = Z.W || 0, Ht = Z.H || 0; if (!Wd || !Ht) return { scene: S.scene, erreur: 'taille inconnue' };
  const ok = (x, y) => x >= 0 && y >= 0 && x < Wd && y < Ht && !M.blocked(S, x + .5, y + .6);
  let sx = Math.floor(S.x), sy = Math.floor(S.y); const dansMur = !ok(Math.floor(S.x), Math.floor(S.y)) && !(Z.doors || []).length;
  const d0 = (Z.doors || [])[0]; if (d0) { const v = [[0, -1], [0, 1], [1, 0], [-1, 0], [0, 0]].map(([a, b]) => [d0.x + a, d0.y + b]).find(([a, b]) => ok(a, b)); if (v) [sx, sy] = v; }
  if (dansMur) { let best = null; for (let r = 1; r < 6 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!best && ok(sx + dx, sy + dy)) best = [sx + dx, sy + dy]; if (best) [sx, sy] = best; }
  const seen = new Set([sx + ',' + sy]), q = [[sx, sy]];
  while (q.length) { const [x, y] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = X + ',' + Y; if (!seen.has(k) && ok(X, Y)) { seen.add(k); q.push([X, Y]); } } }
  const pres = (x, y, r = 1) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (seen.has((Math.floor(x) + a) + ',' + (Math.floor(y) + b))) return true; return false; };
  const portes = (Z.doors || []).map(d => ({ n: '→ ' + (d.to || '?') + ' (' + d.x + ', ' + d.y + ')', ok: pres(d.x, d.y) }));
  const gens = Object.entries(g.npcs || {}).filter(([, n]) => n && n.scene === S.scene && !n.sleeping).map(([id, n]) => ({ n: n.name || id, ok: pres(n.x, n.y, 2) }));
  let libres = 0; for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) if (ok(x, y)) libres++;
  return { scene: S.scene, dansMur, depart: [Math.round(S.x * 10) / 10, Math.round(S.y * 10) / 10], atteint: seen.size, libres, portes, gens };
})()`;

async function capture(tab, file) {
  const r = await tab.send('Page.captureScreenshot', { format: 'png' });
  if (!r.result || !r.result.data) return null;
  const b = Buffer.from(r.result.data, 'base64'); writeFileSync(file, b); return b;
}
// luminosité moyenne d'une capture (dans la page : on décode l'image dans un canvas)
const LUM = b64 => `(async()=>{ const i=new Image(); i.src='data:image/png;base64,${b64}'; await i.decode(); const c=document.createElement('canvas'); c.width=64; c.height=32; const x=c.getContext('2d'); x.drawImage(i,0,0,64,32); const d=x.getImageData(0,0,64,32).data; let s=0; for(let k=0;k<d.length;k+=4) s+=.299*d[k]+.587*d[k+1]+.114*d[k+2]; return Math.round(s/(d.length/4)); })()`;

const ch = await launchChrome(); if (!ch) { console.log('Chrome introuvable'); process.exit(0); }
const srv = serveGame(), out = join(ROOT, 'sorties/zones'); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const res = [];
try {
  const tab = ch.tab; await phone(tab, { w: W, h: H });
  let zones = await newSoloGame(tab, srv.port); if (!zones) throw new Error('partie impossible à lancer');
  const demandees = process.argv.slice(2); if (demandees.length) zones = zones.filter(z => demandees.includes(z));
  for (const z of zones) {
    await tab.ev(`window.__g.S.minute = 480`); await teleport(tab, z); await sleep(900);
    const r = { zone: z, heures: {}, chemins: [] };
    for (const [m, h] of HEURES) {
      await tab.ev(`(()=>{ const g=window.__g, S=g.S; S.minute=${m}; g.bus.emit('sayClose'); document.querySelectorAll('.overlay.on').forEach(o=>{ if(o.id!=='ovTitle') o.classList.remove('on')}) })()`); await sleep(700);
      const b = await capture(tab, join(out, `${z}-${h}.png`));
      const c = await tab.ev(CHEMINS).catch(e => ({ erreur: e.message }));
      r.chemins.push({ h, ...c });
      if (b && h === '23h') r.nuit = await tab.ev(LUM(b.toString('base64'))).catch(() => null);
    }
    res.push(r); process.stdout.write('.');
  }
} finally { ch.close(); srv.close(); }
console.log('');

// Rapport
const pb = [], att = [];
for (const r of res) {
  const c8 = r.chemins[0] || {};
  if (c8.erreur) { pb.push([2, r.zone, 'vérification impossible : ' + c8.erreur]); continue; }
  if (c8.dansMur) pb.push([3, r.zone, `le joueur arrive dans un obstacle (${c8.depart})`]);
  const parBut = new Map(); for (const p of c8.portes || []) { const k = p.n.split(' (')[0]; parBut.set(k, (parBut.get(k) || false) || p.ok); }   // une sortie de 3 cases : une seule suffit
  for (const [k, okk] of parBut) if (!okk) { const cle = r.zone + '→' + k.slice(2); if (ATTENDU[cle]) att.push([r.zone, k, ATTENDU[cle]]); else pb.push([3, r.zone, `sortie inatteignable à pied : ${k}`]); }
  const vus = new Set();
  for (const c of r.chemins) for (const p of c.gens || []) if (!p.ok && !vus.has(p.n)) { vus.add(p.n); pb.push([2, r.zone, `${p.n} inatteignable à pied (vers ${c.h})`]); }
  if (c8.libres && c8.atteint < c8.libres * 0.6 && ATTENDU[r.zone]) att.push([r.zone, `${c8.atteint} cases sur ${c8.libres}`, ATTENDU[r.zone]]);
  else if (c8.libres && c8.atteint < c8.libres * 0.6) pb.push([1, r.zone, `seules ${c8.atteint} cases sur ${c8.libres} libres sont atteignables depuis l'arrivée (coins fermés ?)`]);
  if (r.nuit != null && r.nuit < 28) pb.push([1, r.zone, `nuit très sombre à 23 h (luminosité ${r.nuit} / 255)`]);
}
pb.sort((a, b) => b[0] - a[0] || a[1].localeCompare(b[1]));
const md = ['# Zones : chemins et heures (chantier 4, lot U3)', '', `Généré par \`node tools/zones.mjs\` le ${new Date().toLocaleDateString('fr-FR')} : ${res.length} zones, 4 heures chacune (8 h, 13 h, 19 h, 23 h), grand téléphone en paysage ; captures dans \`sorties/zones/\`.`,
  'Chemins calculés avec la grille de collisions du jeu (celle du joueur), depuis l\'arrivée dans la zone, en mode test (passages ouverts).', '',
  '## Problèmes', '', ...(pb.length ? ['| Gravité | Zone | Problème |', '|---|---|---|', ...pb.map(([g, z, t]) => `| ${'●'.repeat(g)} | ${z} | ${t} |`)] : ['Aucun.']), '',
  '## Fermés exprès (attendu)', '', ...(att.length ? att.map(([z, k, t]) => `- **${z}** ${k} : ${t}`) : ['Aucun.']), '',
  '## Toutes les zones', '', '| Zone | Cases atteintes / libres | Sorties | Habitants vus | Nuit (23 h) |', '|---|---|---|---|---|',
  ...res.map(r => { const c = r.chemins[0] || {}; const gens = new Set(r.chemins.flatMap(x => (x.gens || []).map(p => p.n))); return `| ${r.zone} | ${c.atteint ?? '?'} / ${c.libres ?? '?'} | ${(c.portes || []).filter(p => p.ok).length} / ${(c.portes || []).length} | ${gens.size} | ${r.nuit ?? '?'} |`; })];
writeFileSync(join(ROOT, 'docs/ZONES.md'), md.join('\n') + '\n');
console.log(`${res.length} zones, ${pb.length} problèmes → docs/ZONES.md`);
