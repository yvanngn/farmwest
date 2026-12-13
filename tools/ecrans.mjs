// 04/12 (chantier 4 « ergonomie », lot U2) : audit des écrans. Lance le vrai jeu dans Chrome (sans écran), à plusieurs tailles
// d'écran EN PAYSAGE (choix de l'utilisateur : paysage uniquement, plus l'ordinateur), ouvre chaque panneau tour à tour et cherche :
//   - texte coupé (le texte dépasse de sa boîte sans défilement) ;
//   - bouton hors de l'écran (et pas dans une zone qui défile) ;
//   - bouton caché par un autre élément (le point au centre du bouton appartient à autre chose) ;
//   - bouton trop petit pour un doigt (< 32 px, téléphones seulement) ;
//   - panneau plus grand que l'écran sans défilement ;
//   - champ de saisie caché par le clavier du téléphone (on réduit la hauteur visible de 45 % et on regarde où il tombe).
// Sortie : docs/ECRANS.md (défauts, du plus gênant au moins gênant) ; captures dans sorties/ecrans/ (pas dans le dépôt).
// Rien ici n'est chargé par le jeu. Usage : node tools/ecrans.mjs [taille…]   (tailles : petit grand tablette ordi)
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { launchChrome, serveGame, newSoloGame, sleep, ROOT } from './lib/chrome.mjs';

const TAILLES = {
  petit: { w: 640, h: 360, mobile: true, n: 'Petit téléphone 640 × 360' },
  grand: { w: 915, h: 412, mobile: true, n: 'Grand téléphone 915 × 412' },
  tablette: { w: 1024, h: 768, mobile: true, n: 'Tablette 1024 × 768' },
  ordi: { w: 1440, h: 900, mobile: false, n: 'Ordinateur 1440 × 900' },
};
const GRAVITE = { 'contraste': 2, 'hors écran': 3, 'caché': 3, 'clavier': 3, 'trop grand': 2, 'texte coupé': 2, 'petit': 1 };
const DANGER = /supprim|effac|recommenc|quitter|déconn|réinitial|vendre|achet|jeter|donner|envoyer|valider|nouvelle partie|charger|rejoindre|menu de test|🧭/i;   // 13/12 : le menu de test (téléportations, sauts d'heure) n'est pas pour les joueurs et faisait caler l'outil

// Code envoyé dans la page : audit de ce qui est visible à l'écran (racine = panneau ouvert, ou tout le document)
const AUDIT = `(${function (petitBouton, contraste) {
  const vw = innerWidth, vh = innerHeight, out = [];
  const rgba = c => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const v = m[1].split(',').map(x => parseFloat(x)); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lumi = c => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  // contraste WCAG du texte sur le premier fond uni opaque en dessous ; null si le fond est une image ou un dégradé (pas mesurable ainsi)
  const contrasteDe = e => { const s = getComputedStyle(e), fg = rgba(s.color); if (!fg || fg.a < .5) return null;
    for (let p = e; p; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.backgroundImage && ps.backgroundImage !== 'none') return null; const bg = rgba(ps.backgroundColor); if (bg && bg.a >= .9) {
      const L1 = lumi(fg), L2 = lumi(bg), r = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05), px = parseFloat(s.fontSize), gras = +s.fontWeight >= 700;
      return { r, min: px >= 24 || (gras && px >= 18.6) ? 3 : 4.5 }; } }
    return null; };
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const nom = e => (e.getAttribute('aria-label') || e.title || e.textContent || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 50);
  const scroller = e => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p; } return null; };
  const ovs0 = [...document.querySelectorAll('.overlay.on')].filter(vis), dessus = document.elementFromPoint(vw / 2, vh / 2), haut = ovs0.find(o => o.contains(dessus)), ovs = haut ? [...ovs0.filter(o => o !== haut), haut] : ovs0, root = ovs[ovs.length - 1] || document.body;   // le panneau du dessus (deux peuvent être ouverts l'un sur l'autre)
  for (const e of root.querySelectorAll('*')) {
    if (!vis(e)) continue;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    const texte = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (texte && e.scrollWidth > e.clientWidth + 2 && !/(auto|scroll)/.test(s.overflowX) && s.overflowX !== 'visible') out.push(['texte coupé', nom(e)]);
    if (texte && s.overflowX === 'visible' && e.clientWidth && e.scrollWidth > e.clientWidth + 6 && s.whiteSpace === 'nowrap') out.push(['texte coupé', nom(e) + ' (déborde de sa boîte)']);
    if (texte && contraste) { const c = contrasteDe(e); if (c && c.r < c.min) out.push(['contraste', nom(e) + ` (${c.r.toFixed(1)} : 1, il faut ${c.min})`]); }
    if (!e.matches('button, a[href], input, select, textarea, [role=button]')) continue;
    const sc = scroller(e);
    if (!sc && (r.right > vw + 1 || r.bottom > vh + 1 || r.left < -1 || r.top < -1)) { out.push(['hors écran', nom(e)]); continue; }
    if (sc) continue;   // dans une zone qui défile : atteignable en faisant défiler
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = document.elementFromPoint(cx, cy);
    if (top && top !== e && !e.contains(top) && !top.contains(e)) out.push(['caché', nom(e) + ' (sous « ' + nom(top) + ' »)']);
    if (petitBouton && (r.width < 32 || r.height < 32) && e.matches('button, [role=button]')) out.push(['petit', nom(e) + ` (${Math.round(r.width)} × ${Math.round(r.height)})`]);
  }
  for (const o of ovs) for (const p of o.querySelectorAll('.panel, .box')) {
    const r = p.getBoundingClientRect(); if (!vis(p)) continue;
    if ((r.height > vh + 2 || r.width > vw + 2) && !/(auto|scroll)/.test(getComputedStyle(p).overflowY + getComputedStyle(o).overflowY)) out.push(['trop grand', (o.id || 'panneau') + ` (${Math.round(r.width)} × ${Math.round(r.height)})`]);
  }
  const champs = [...root.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]), textarea')].filter(vis).map(e => ({ n: nom(e), b: e.getBoundingClientRect().bottom, sc: !!scroller(e) }));
  return { defauts: out, champs, panneau: ovs.length ? (ovs[ovs.length - 1].id || 'panneau') : null };
}})`;

async function shot(tab, file) {
  const r = await tab.send('Page.captureScreenshot', { format: 'png' });
  if (r.result && r.result.data) writeFileSync(file, Buffer.from(r.result.data, 'base64'));
}
const fermer = tab => tab.ev(`document.querySelectorAll('.overlay.on').forEach(o=>{ if(o.id!=='ovTitle') o.classList.remove('on') })`);

async function auditer(tab, T, nom, dir, res) {
  if (process.env.TRACE) console.log('…', T.n, nom);
  await sleep(350);
  // 13/12 : un écran dont l'audit ne répond pas (page occupée) est noté et sauté, au lieu de bloquer tout l'outil
  const a = await Promise.race([tab.ev(`${AUDIT}(${T.mobile}, true)`), sleep(15000).then(() => 'lent')]);
  if (process.env.TRACE) console.log('…', T.n, nom, a === 'lent' ? 'LENT' : 'ok');
  if (a === 'lent') { res.defauts.push({ taille: T.n, ecran: nom, k: 'audit', t: 'la page ne répond pas (plus de 15 s)' }); return; }
  if (!a) return;
  const clef = nom + (a.panneau ? ' [' + a.panneau + ']' : '');
  if (res.vus.has(clef)) return; res.vus.add(clef);
  const f = join(dir, res.vus.size.toString().padStart(2, '0') + '-' + nom.replace(/[^a-zA-Z0-9àâéèêëîïôûùç]+/g, '_').slice(0, 40) + '.png'); await shot(tab, f);
  for (const [k, t] of a.defauts) res.defauts.push({ taille: T.n, ecran: nom, k, t });
  if (T.mobile) for (const c of a.champs) if (!c.sc && c.b > T.h * 0.55) res.defauts.push({ taille: T.n, ecran: nom, k: 'clavier', t: `« ${c.n} » serait sous le clavier (bas à ${Math.round(c.b)} px, visible jusqu'à ${Math.round(T.h * 0.55)} px)` });
}

async function uneTaille(ch, srv, key) {
  const T = TAILLES[key], tab = await ch.newTab(); { const ev = tab.ev.bind(tab); tab.ev = e => Promise.race([ev(e), sleep(15000).then(() => 'lent')]); }   // 13/12 : aucun appel à la page ne peut bloquer l'outil
  const dir = join(ROOT, 'sorties/ecrans', key); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  await tab.send('Emulation.setDeviceMetricsOverride', { width: T.w, height: T.h, deviceScaleFactor: 1, mobile: T.mobile });
  if (T.mobile) await tab.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const res = { vus: new Set(), defauts: [] };
  // écran titre et création du personnage, avant la partie
  await tab.send('Runtime.enable'); await tab.send('Page.enable');
  await tab.send('Page.navigate', { url: `http://127.0.0.1:${srv.port}/play.html?debug` }); await sleep(3500);
  await tab.ev('localStorage.clear()'); if (TEXTE) await tab.ev(`localStorage.setItem('ferme_texte', ${JSON.stringify(TEXTE)})`); await tab.send('Page.reload'); await sleep(2500);
  await auditer(tab, T, 'Écran titre', dir, res);
  const zones = await newSoloGame(tab, srv.port); if (!zones) { console.log(key, ': partie impossible à lancer'); return res; }
  if (TEXTE) await tab.ev(`(async()=>{ localStorage.setItem('ferme_texte', ${JSON.stringify(TEXTE)}); (await import('./src/ui/confort.js')).appliquerConfort(); })()`);   // (la nouvelle partie a vidé le stockage)
  await fermer(tab); await sleep(500);
  await auditer(tab, T, 'Jeu (sans panneau)', dir, res);
  if (key === 'grand') {   // 04/12 (U4) : daltonisme simulé par Chrome, pour repérer à l'œil ce qui n'est dit QUE par la couleur
    const dd = join(ROOT, 'sorties/daltonisme'); rmSync(dd, { recursive: true, force: true }); mkdirSync(dd, { recursive: true });
    for (const [vue, ouvrir] of [['jeu', ''], ['sac', `window.__g.bus.emit('open','sac')`], ['quetes', `window.__g.bus.emit('open','quests')`]]) {
      await fermer(tab); if (ouvrir) await tab.ev(ouvrir).catch(() => {}); await sleep(400);
      for (const t of ['none', 'deuteranopia', 'protanopia', 'tritanopia']) { await tab.send('Emulation.setEmulatedVisionDeficiency', { type: t }); await sleep(250); await shot(tab, join(dd, `${vue}-${t === 'none' ? 'normal' : t}.png`)); }
      await tab.send('Emulation.setEmulatedVisionDeficiency', { type: 'none' });
    }
    await fermer(tab);
  }
  // 1) panneaux ouverts par le bus du jeu
  for (const p of ['quests', 'journal', 'settings', 'calendar', 'board', 'sell', 'stand', 'mairie', 'pot', 'sac']) {
    await fermer(tab); await tab.ev(`window.__g.bus.emit('sayClose')`); await tab.ev(`window.__g.bus.emit('open', ${JSON.stringify(p)})`).catch(() => {}); await auditer(tab, T, 'Panneau ' + p, dir, res);
  }
  // 1 bis) les tuiles du menu ☰ (dont ❓ Aide, ajoutée le 04/12)
  for (const t of ['aide', 'recettes', 'social', 'stats', 'reglages']) {
    await fermer(tab); await tab.ev(`window.__g.bus.emit('sayClose')`); await tab.ev(`(()=>{ document.querySelector('#bBag')?.click(); })()`).catch(() => {}); await sleep(300);
    await tab.ev(`(()=>{ const b=document.querySelector('[data-t="${t}"]'); if(b){ b.click(); return; } const G={aide:'partie',reglages:'partie',recettes:'fab',social:'carnet',stats:'carnet'}['${t}']; document.querySelector('[data-g="'+G+'"]')?.click(); setTimeout(()=>document.querySelector('[data-t="${t}"]')?.click(),100); })()`).catch(() => {}); await sleep(400);
    await auditer(tab, T, 'Menu › ' + t, dir, res);
  }
  // 2) chaque bouton visible du jeu qui ouvre un panneau, puis les onglets de ce panneau (jamais un bouton qui agit : DANGER)
  await fermer(tab); await sleep(300);
  const boutons = await tab.ev(`[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&!b.closest('.overlay')}).map((b,i)=>{b.dataset.audit='h'+i;return {id:'h'+i,t:(b.getAttribute('aria-label')||b.title||b.textContent).trim().slice(0,40)}})`);
  for (const b of boutons) {
    if (DANGER.test(b.t)) continue;
    await fermer(tab);
    await tab.ev(`document.querySelector('[data-audit="${b.id}"]')?.click()`).catch(() => {}); await sleep(300);
    const ouvert = await tab.ev(`!!document.querySelector('.overlay.on')`); if (!ouvert) continue;
    await auditer(tab, T, 'Bouton ' + (b.t || b.id), dir, res);
    const onglets = await tab.ev(`(()=>{const o=[...document.querySelectorAll('.overlay.on')].pop(); return [...o.querySelectorAll('button')].filter(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.height>0&&!/✕|fermer|retour/i.test(x.textContent+x.getAttribute('aria-label'))}).slice(0,14).map((x,i)=>{x.dataset.audit2='o'+i;return {id:'o'+i,t:(x.getAttribute('aria-label')||x.title||x.textContent).trim().slice(0,30)}})})()`).catch(() => []);
    for (const o of onglets || []) {
      if (DANGER.test(o.t)) continue;
      await tab.ev(`document.querySelector('[data-audit2="${o.id}"]')?.click()`).catch(() => {});
      if (!(await tab.ev(`!!document.querySelector('.overlay.on')`))) break;
      await auditer(tab, T, 'Bouton ' + (b.t || b.id) + ' › ' + (o.t || o.id), dir, res);
    }
  }
  console.log(`${T.n} : ${res.vus.size} écrans, ${res.defauts.length} défauts`);
  return res;
}

const ti = process.argv.indexOf('--texte'), TEXTE = ti > 0 ? process.argv[ti + 1] : null;   // 04/12 (U4) : --texte grand|tres : tout l'audit avec le texte agrandi
const ch = await launchChrome(); if (!ch) { console.log('Chrome introuvable'); process.exit(0); }
const srv = serveGame();
const quelles = process.argv.slice(2).filter((k, i, A) => TAILLES[k] && A[i - 1] !== '--texte'); const cles = quelles.length ? quelles : Object.keys(TAILLES);
const tout = [];
try { for (const k of cles) { const r = await uneTaille(ch, srv, k); tout.push([k, r]); } }
finally { ch.close(); srv.close(); }

// Rapport : un défaut identique sur plusieurs tailles n'est écrit qu'une fois, avec la liste des tailles
const grp = new Map();
for (const [, r] of tout) for (const d of r.defauts) { d.ecran = d.ecran.split(' › ')[0]; const k = d.k + '|' + d.ecran + '|' + d.t; const x = grp.get(k) || { ...d, tailles: [] }; if (!x.tailles.includes(d.taille)) x.tailles.push(d.taille); grp.set(k, x); }
const L = [...grp.values()].sort((a, b) => (GRAVITE[b.k] - GRAVITE[a.k]) || a.ecran.localeCompare(b.ecran));
const md = ['# Audit des écrans (chantier 4, lots U2 et U4)', '', `Généré par \`node tools/ecrans.mjs${TEXTE ? ' --texte ' + TEXTE : ''}\` le ${new Date().toLocaleDateString('fr-FR')}. Paysage uniquement (décision de l'utilisateur) ; captures dans \`sorties/ecrans/\`.`, '',
  '| Taille | Écrans vus | Défauts |', '|---|---|---|', ...tout.map(([k, r]) => `| ${TAILLES[k].n} | ${r.vus.size} | ${r.defauts.length} |`), '',
  '## Défauts (du plus gênant au moins gênant)', '', ...(L.length ? ['| Gravité | Écran | Défaut | Tailles |', '|---|---|---|---|', ...L.map(d => `| ${'●'.repeat(GRAVITE[d.k])} ${d.k} | ${d.ecran} | ${d.t.replace(/\|/g, '/')} | ${d.tailles.map(t => t.split(' ')[0] + (t.includes('Petit') || t.includes('Grand') ? ' tél.' : '')).join(', ')} |`)] : ['Aucun.']),
  '', '## Écrans vus', '', ...tout.map(([k, r]) => `- **${TAILLES[k].n}** : ${[...r.vus].join(' · ')}`)];
writeFileSync(join(ROOT, 'docs/ECRANS.md'), md.join('\n') + '\n');
console.log('écrit docs/ECRANS.md');
