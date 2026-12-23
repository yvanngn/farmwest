// 04/12 (chantier qualité, lot Q5) : test à deux automatisé, sur le VRAI serveur de jeu (server/server.js + PostgreSQL).
// Deux Chrome sans écran (A et B) : profils créés, A crée une partie à plusieurs, B la rejoint par le code (mêmes écrans
// qu'un joueur). Puis ils jouent ensemble une heure de jeu et le rapport liste chaque écart :
//  - heure partagée (même jour, même minute à ±2 près, relevée toutes les 5 s) ;
//  - présence (chacun voit l'autre, à la bonne place) ;
//  - visite de ferme (B chez A voit les mêmes arbres que A) ;
//  - objets au sol (A pose du bois, B le ramasse : il l'a, il disparaît chez A, A ne l'a pas) ;
//  - nuit (les deux se couchent : le serveur passe la nuit chez les deux, même jour au réveil).
// Lancer : DATABASE_URL=postgres://… node tools/duo.mjs [minutes de jeu=60]   → docs/DUO.md (code 1 s'il y a un écart)
import { writeFileSync } from 'node:fs';
import { launchChrome, phone, sleep } from './lib/chrome.mjs';
import { startBanc } from './lib/banc.mjs';

const MINUTES = +(process.argv[2] || 60);
if (!process.env.DATABASE_URL) { console.log('test à deux : DATABASE_URL absent (base PostgreSQL de test), test ignoré'); process.exit(0); }
const banc = await startBanc();
const chrome = await launchChrome(), chromeB = chrome && await launchChrome();   // un Chrome par joueur : aucun des deux n'est un onglet caché (ralenti)
if (!chrome) { console.log('test à deux : Chrome introuvable, test ignoré'); banc.close(); process.exit(0); }
const results = [], samples = [], errors = { A: [], B: [] };
const check = (ok, what, detail = '') => { results.push({ ok: !!ok, what, detail }); console.log((ok ? '✓ ' : '✗ ') + what + (detail ? ' — ' + detail : '')); };
const S = (T, expr) => T.ev(`(()=>{const g=window.__g, S=g&&g.S; return ${expr}})()`);
const mod = (T, path, body) => T.ev(`(async()=>{const g=window.__g, S=g.S, M=await import('./src/${path}'); ${body}})()`);
const tag = Date.now().toString(36).slice(-4);

async function player(T, who) {
  T.on('Runtime.exceptionThrown', p => errors[who].push(p.exceptionDetails.exception?.description || p.exceptionDetails.text));
  await phone(T); await T.send('Runtime.enable');
  // pas de mise en veille des onglets cachés : les deux joueurs tournent en même temps
  await T.send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
  await T.send('Page.navigate', { url: `http://127.0.0.1:${banc.port}/play.html?debug` }); await sleep(3000);
  const name = 'Duo' + who + tag;
  const r = await T.ev(`new Promise((ok,ko)=>{const w=new WebSocket(location.origin.replace('http','ws')+'/ws');w.onopen=()=>w.send(JSON.stringify({t:'req',id:1,fn:'profile_create',args:{name:${JSON.stringify(name)},avatar:'🧑‍🌾',pin:'1234'}}));w.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='res'){w.close();m.ok?ok(m.data):ko(m.error)}};setTimeout(()=>ko('délai'),8000)})`);
  await T.ev(`localStorage.clear(); localStorage.setItem('ferme_profil', JSON.stringify(${JSON.stringify({ uid: r.uid, token: r.token, name })})); localStorage.setItem('ferme_profils', JSON.stringify({[${JSON.stringify(r.uid)}]:${JSON.stringify(r.token)}}))`);
  await T.send('Page.reload'); await sleep(3500);
  // « Qui joue ? » → le profil → PIN (comme un joueur)
  await T.ev(`document.querySelector('.pf-tile[data-uid="${r.uid}"]')?.click()`); await sleep(1500);
  await T.ev(`(()=>{const i=document.querySelector('#pfPin'); if(i){ i.value='1234'; i.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('#pfOk').click(); }})()`); await sleep(1800);
  await T.ev(`(()=>{const e=document.querySelector('#ovTitle');e.click();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))})()`); await sleep(1200);
  await T.ev(`document.querySelector('[data-id=new]')?.click()`); await sleep(1000);
  return { name, uid: r.uid };
}
async function startAndPickFarm(T, label) {
  await T.ev(`(()=>{const i=document.querySelector('#iName'); if(i&&!i.value) i.value='x'; document.querySelector('#bStart').click()})()`); await sleep(4500);
  await T.ev(`document.querySelector('#bIntroSkip')?.click()`); await sleep(2500);
  // choix de la ferme dans la bulle (les choix réagissent à « pointerup », comme au doigt) : la première libre
  for (let i = 0; i < 12 && !(await S(T, `S.farmLot != null && S.intro && S.intro.step !== 'choix'`)); i++) {
    await T.ev(`(()=>{const b=[...document.querySelectorAll('#dlgChoices [data-c]')].find(b=>b.offsetParent); if(b) b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})); else document.querySelector('#dlg')?.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))})()`); await sleep(1200);
  }
  for (let i = 0; i < 10 && await S(T, `!!(S.intro && S.intro.step !== 'done' && S.intro.step)`) && !(await S(T, `S.scene && S.scene.startsWith('farm')`)); i++) { await T.ev(`document.querySelector('#bIntroSkip')?.click(); document.querySelector('#dlg')?.click()`); await sleep(800); }
  await T.ev(`document.querySelectorAll('.overlay.on').forEach(o=>o.classList.remove('on'))`);
  return S(T, `({ game: S.game, lot: S.farmLot, scene: S.scene, day: S.day, minute: S.minute })`);
}

const A = chrome.tab, B = chromeB.tab;
let ok = true;
try {
  const pa = await player(A, 'A'); await A.ev(`[...document.querySelectorAll('.overlay.on button')].find(b=>/Créer une partie/.test(b.textContent)).click()`); await sleep(1200);
  const ga = await startAndPickFarm(A, 'A');
  check(ga && ga.game && ga.game.mode === 'multi' && ga.game.code, 'A crée une partie à plusieurs', ga && ga.game ? `code ${ga.game.code}, ferme ${ga.lot}` : JSON.stringify(ga));
  const pb = await player(B, 'B'); await B.ev(`[...document.querySelectorAll('.overlay.on button')].find(b=>/Rejoindre/.test(b.textContent)).click()`); await sleep(1500);
  await B.ev(`(()=>{const i=document.querySelector('#gpCode2'); i.value=${JSON.stringify(ga.game.code)}; i.dispatchEvent(new Event('input',{bubbles:true})); [...document.querySelectorAll('.overlay.on button')].find(b=>/Rejoindre par code/.test(b.textContent)).click()})()`); await sleep(2000);
  const gb = await startAndPickFarm(B, 'B');
  check(gb && gb.game && ga.game && gb.game.id === ga.game.id, 'B rejoint la même partie par le code', gb && gb.game ? `ferme ${gb.lot}` : JSON.stringify(gb));
  check(gb && ga && gb.lot != null && gb.lot !== ga.lot, 'chacun a sa ferme', `A : ${ga.lot}, B : ${gb.lot}`);
  await sleep(3000);

  // ── Présence ──
  const heroA = await S(A, 'S.name'), heroB = await S(B, 'S.name');   // 07/12 (soir) : le héros porte le nom tapé, pas forcément celui du profil
  const seesB = await S(A, `Object.values(g.others||{}).some(o=>o.name===${JSON.stringify(heroB)})`), seesA = await S(B, `Object.values(g.others||{}).some(o=>o.name===${JSON.stringify(heroA)})`);
  check(seesB && seesA, 'chacun voit l’autre dans la partie', `A voit B : ${seesB}, B voit A : ${seesA}`);

  // ── Visite : B va chez A (ferme de A) ──
  await mod(B, 'systems/actions.js', `M.enterScene(g, 'farm:' + ${ga.lot || 0}, { x: 16.5, y: 30 });`); await sleep(5000);
  const aTrees = await S(A, `Object.values(S.objs||{}).filter(o=>o&&o.t==='tree').length`);
  const bView = await mod(B, 'systems/farmview.js', `const V = M.farmView(g); return V ? Object.values(V.objs||{}).filter(o=>o&&o.t==='tree').length : null;`);
  check(bView != null && bView === aTrees, 'visite : B chez A voit les arbres de A', `A : ${aTrees}, vu par B : ${bView}`);
  const aSeesBHere = await S(A, `Object.values(g.others||{}).find(o=>o.name===${JSON.stringify(heroB)})`);
  check(aSeesBHere && /farm/.test(String(aSeesBHere.scene || aSeesBHere.s || 'farm')), 'A voit B arriver sur sa ferme', JSON.stringify(aSeesBHere && { scene: aSeesBHere.scene, x: aSeesBHere.x && +(+aSeesBHere.x).toFixed(1), y: aSeesBHere.y && +(+aSeesBHere.y).toFixed(1) }));

  // ── Objets au sol : A pose 3 bois à côté de lui, B marche dessus ──
  await A.ev(`(()=>{const S=window.__g.S; S.scene='farm'; S.x=16.5; S.y=30.5})()`);
  const woodB0 = await S(B, `S.inv.wood||0`), woodA0 = await S(A, `S.inv.wood||0`);
  // 3 bois tombent à 6 cases de A (comme un arbre abattu), A reste à l'écart
  await mod(A, 'systems/inventory.js', `M.scatter(g, 'wood', 3, 22, 30);`); await sleep(4000);
  const drops = await S(A, `(S.drops||[]).filter(d=>d.id==='wood'&&d.nid).map(d=>({nid:d.nid,x:d.x,y:d.y,n:d.n}))`), drop = drops && drops[0];
  check(drop, 'A : le bois tombé reçoit un identifiant partagé', drops && drops.length + ' tas');
  const bSees = drop && await mod(B, 'systems/netdrops.js', `return M.netDropsIn(g, S.scene).some(d=>d.nid===${JSON.stringify(drop && drop.nid)});`);
  check(bSees, 'B voit le bois posé par A');
  for (const d of drops || []) { await B.ev(`(()=>{const S=window.__g.S; S.x=${d.x}+.5; S.y=${d.y}+.5})()`); await sleep(2500); }   // B marche sur chaque bout de bois
  await sleep(2000);
  const woodB1 = await S(B, `S.inv.wood||0`), aStill = drop && await S(A, `(S.drops||[]).filter(d=>d.id==='wood'&&d.nid).length`), woodA1 = await S(A, `S.inv.wood||0`);
  check(woodB1 === woodB0 + 3, 'B ramasse le bois de A (+3)', `B : ${woodB0} → ${woodB1}`);
  check(drop && !aStill, 'le bois disparaît chez A', `encore au sol chez A : ${aStill}`);
  check(woodA1 === woodA0, 'A ne récupère pas le bois ramassé par B', `A : ${woodA0} → ${woodA1}`);
  await mod(B, 'systems/actions.js', `M.enterScene(g, 'farm', { x: 16.5, y: 30 });`);

  // ── 23/12 : marché entre joueurs : A met 5 pierres en vente, B les achète, A encaisse ──
  try {
    await A.ev(`(()=>{const S=window.__g.S; S.inv.stone=(S.inv.stone||0)+5})()`);
    const mA0 = await S(A, `S.money||0`), stB0 = await S(B, `S.inv.stone||0`), mB0 = await S(B, `S.money||0`);
    if (mB0 < 40) await B.ev(`window.__g.S.money=100`);
    const sold = await A.ev(`(async()=>{const m=window.__market&&window.__market(); return !!(m && await m.sell('stone',5,7));})()`);
    check(sold, 'marché : A met 5 pierres en vente');
    await sleep(1500);
    const bought = await B.ev(`(async()=>{const m=window.__market&&window.__market(); if(!m) return 'pas de marché'; const L=await m.list(); const l=L.find(x=>x.item==='stone'&&x.qty===5&&x.price===7&&x.seller_name===${JSON.stringify(pa.name)}) || L.find(x=>x.item==='stone'&&x.qty===5&&x.price===7); return l ? await m.buy(l) : 'annonce introuvable ('+L.length+')';})()`);
    const stB1 = await S(B, `S.inv.stone||0`);
    check(bought === true && stB1 === stB0 + 5, 'marché : B achète les pierres de A', `réponse ${bought}, pierres de B ${stB0} → ${stB1}`);
    await sleep(1000);
    const n = await A.ev(`(async()=>{const m=window.__market(); return await m.claim();})()`), mA1 = await S(A, `S.money||0`);
    check(n === 35 && mA1 === mA0 + 35, 'marché : A encaisse 35 $', `encaissé ${n}, argent de A ${mA0} → ${mA1}`);
  } catch (e) { check(false, 'marché entre joueurs', e.message); }

  // ── Heure partagée pendant MINUTES minutes de jeu ──
  const t0 = Date.now(), dur = MINUTES * 780;
  let worst = 0, dayGap = 0;
  while (Date.now() - t0 < dur) {
    const [a, b] = await Promise.all([S(A, `[S.day, S.minute, S.season, S.year]`), S(B, `[S.day, S.minute, S.season, S.year]`)]);
    const gap = Math.abs(a[1] - b[1]); worst = Math.max(worst, a[0] === b[0] ? gap : 0); if (a[0] !== b[0] || a[2] !== b[2]) dayGap++;
    samples.push({ t: Math.round((Date.now() - t0) / 1000), A: a, B: b });
    await sleep(5000);
  }
  check(dayGap === 0 && worst <= 2, `heure partagée pendant ${MINUTES} min de jeu (${samples.length} relevés)`, `écart max ${worst} min, jours différents : ${dayGap} fois`);

  // ── Nuit : les deux se couchent ──
  const d0 = await S(A, `S.day`);
  await mod(A, 'systems/time.js', `S.quests = S.quests || {}; S.quests.fete = Object.assign(S.quests.fete || {}, { done: true }); M.sleep(g);`); await sleep(2500);
  const aWait = await S(A, `S.day`);
  check(aWait === d0, 'A couché seul : la nuit ne passe pas (il attend B)', `jour ${d0} → ${aWait}`);
  await mod(B, 'systems/time.js', `S.quests = S.quests || {}; S.quests.fete = Object.assign(S.quests.fete || {}, { done: true }); M.sleep(g);`); await sleep(6000);
  const [na, nb] = await Promise.all([S(A, `[S.day, S.minute]`), S(B, `[S.day, S.minute]`)]);
  check(na[0] === d0 + 1 && nb[0] === d0 + 1, 'les deux couchés : le serveur passe la nuit chez les deux', `A : jour ${na[0]} ${na[1]} min, B : jour ${nb[0]} ${nb[1]} min`);
  check(Math.abs(na[1] - nb[1]) <= 2, 'même heure au réveil', `A ${na[1]}, B ${nb[1]}`);
} catch (e) { check(false, 'déroulé du test', e.message); }

// ── Erreurs JavaScript des deux joueurs ──
for (const w of ['A', 'B']) {
  const T = w === 'A' ? A : B;
  const logged = JSON.parse(await T.ev(`localStorage.getItem('ferme_erreurs')`).catch(() => null) || '[]');
  check(!errors[w].length && !logged.length, `aucune erreur JavaScript chez ${w}`, [...errors[w], ...logged.map(e => e.where + ' : ' + String(e.msg).split('\n')[0])].slice(0, 3).join(' | '));
}
chrome.close(); chromeB.close(); banc.close();

const fails = results.filter(r => !r.ok);
const L = [`# Test à deux — ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`, '',
  `\`node tools/duo.mjs ${MINUTES}\` : deux joueurs sur le vrai serveur de jeu (PostgreSQL), ${MINUTES} minutes de jeu ensemble.`, '',
  `**${fails.length ? fails.length + ' écart(s)' : 'Aucun écart'}** sur ${results.length} vérifications.`, '',
  ...results.map(r => `- ${r.ok ? '✅' : '❌'} ${r.what}${r.detail ? ' — ' + r.detail : ''}`), '',
  '## Heure relevée chez A et B (jour, minute)', '', '| s | A | B |', '|---|---|---|', ...samples.filter((_, i) => i % 3 === 0).map(s => `| ${s.t} | j${s.A[0]} ${s.A[1]} | j${s.B[0]} ${s.B[1]} |`)];
writeFileSync(new URL('../docs/DUO.md', import.meta.url), L.join('\n') + '\n');
process.exit(fails.length ? 1 : 0);
