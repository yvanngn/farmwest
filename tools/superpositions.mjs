// 23/12 (demande de l'utilisateur : « des textes se cumulent et cachent d'autres fenêtres ») : contrôle hors jeu.
// Lance une partie, déclenche en rafale tout ce qui affiche du texte (bulles, conseils, infos, XP, cœurs, fenêtres, nuit…)
// et regarde toutes les 120 ms si deux messages ou fenêtres se recouvrent. Écrit docs/SUPERPOSITIONS.md ; code de sortie 1 si un recouvrement.
// node tools/superpositions.mjs   (paysage 860 × 400 puis portrait 400 × 860)
import { writeFileSync } from 'node:fs';
import { serveGame, launchChrome, phone, newSoloGame, sleep, ROOT } from './lib/chrome.mjs';

import { RELEVE, recouvrements } from './lib/superpositions.mjs';

// les rafales : tout ce qui écrit à l'écran, en même temps
const RAFALES = [
  ['bulle + info + XP', `g.bus.emit('say',{name:'Luna',lines:['Bonjour, ceci est une longue réplique pour voir si elle cache autre chose à l\\'écran.']}); g.bus.emit('toast','+3 bois'); g.bus.emit('xpinfo',{text:'+12 XP'}); g.bus.emit('toast','Il est tard')`],
  ['conseil + infos', `g.bus.emit('say',{name:'Conseil',tuto:true,lines:['Appuie sur ✋ pour couper un arbre (Espace au clavier, clic maintenu à la souris).']}); for (const t of ['+1 pierre','+1 bois','Sac presque plein','Nouvelle quête !']) g.bus.emit('toast',t); g.bus.emit('xpinfo',{text:'Niveau 2 !',big:true})`],
  ['cœurs + bulle', `g.bus.emit('hearts',{npc:'luna',n:3}); g.bus.emit('say',{name:'Remy',lines:['Salut !']}); g.bus.emit('toast','Remy t\\'apprécie davantage')`],
  ['sac ouvert + infos', `document.getElementById('bBag')?.click(); g.bus.emit('toast','+5 bois'); g.bus.emit('xpinfo',{text:'+4 XP'}); g.bus.emit('say',{name:'Hailey',lines:['Tu as l\\'air fatigué(e).']})`],
  ['carte + bulle', `document.getElementById('bMap')?.click(); g.bus.emit('say',{name:'Conseil',tuto:true,lines:['La carte montre toute la région.']}); g.bus.emit('toast','Quête terminée !')`],
  ['réglages + infos', `document.getElementById('bSet')?.click(); g.bus.emit('toast','Sauvegardé'); g.bus.emit('xpinfo',{text:'+8 XP'})`],
  ['quêtes + infos', `document.getElementById('bQuests')?.click(); g.bus.emit('toast','Nouvelle quête'); g.bus.emit('say',{name:'Igor',lines:['Reviens me voir à la forge.']})`],
  ['nuit + infos', `g.bus.emit('toast','Tu t\\'es endormi(e) dehors'); g.bus.emit('night',{}); g.bus.emit('xpinfo',{text:'+2 XP'})`],
];

async function passe(tab, port, w, h) {
  await phone(tab, { w, h }); await newSoloGame(tab, port);
  const res = [];
  for (const [nom, js] of RAFALES) {
    await tab.ev(`(()=>{ document.querySelectorAll('.overlay.on').forEach(o=>{ if(o.id!=='ovTitle') o.classList.remove('on') }); })()`);
    await sleep(1500);   // les messages précédents s'effacent
    await tab.ev(`(()=>{ const g = window.__g; ${js} })()`);
    const vus = new Set();
    for (let k = 0; k < 25; k++) { const L = await tab.ev(RELEVE) || []; for (const b of recouvrements(L)) vus.add(b); await sleep(120); }
    // on fait défiler les bulles (bouton d'action) pour voir aussi ce qui sort ensuite
    for (let n = 0; n < 3; n++) { await tab.ev(`document.getElementById('dlgNext')?.click() || document.getElementById('dlg')?.click()`); for (let k = 0; k < 10; k++) { const L = await tab.ev(RELEVE) || []; for (const b of recouvrements(L)) vus.add(b); await sleep(120); } }
    res.push([nom, [...vus]]); console.log(w + '×' + h, nom, vus.size ? [...vus].join(' | ') : 'ok');
  }
  return res;
}

const { port, close } = serveGame(ROOT);
const C = await launchChrome(), tab = C.tab, kill = C.close;
let md = '# Superpositions de textes et de fenêtres\n\nGénéré par `node tools/superpositions.mjs` le ' + new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }) + '.\n\n', total = 0;
try {
  for (const [w, h, nom] of [[860, 400, 'Paysage'], [400, 860, 'Portrait']]) {
    md += '## ' + nom + ` (${w} × ${h})\n\n`;
    for (const [r, bad] of await passe(tab, port, w, h)) { total += bad.length; md += '- ' + (bad.length ? '❌ ' : '✅ ') + r + (bad.length ? ' :\n' + bad.map(b => '  - ' + b).join('\n') : '') + '\n'; }
    md += '\n';
  }
} finally { kill(); close(); }
md += total ? `**${total} recouvrement(s).**\n` : '**Aucun recouvrement.**\n';
writeFileSync(ROOT + 'docs/SUPERPOSITIONS.md', md);
console.log(md);
process.exit(total ? 1 : 0);
