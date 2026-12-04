// 25/11 (demande de l'utilisateur) : menu de test d'Yvan — se téléporter partout (même les zones pas encore ouvertes),
// argent, niveau, énergie, heure. Visible seulement en mode test, et seulement pour le joueur « Yvan ».
import { ADMIN, isTester, teleport, cheat, partieRapide } from '../systems/admin.js';
import { SCENES } from '../world/scenes.js';
import { enterScene } from '../systems/actions.js';
import { QUESTS, questVisible, questProgress } from '../systems/quests.js';
import { QUEST_INFO } from '../data/questinfo.js';
import { TENUES, TENUE_ZONES, TENUE_LABELS, TENUE_NUANCIER, TENUE_CHAPEAUX, TENUE_OUTILS, tenueSheet } from '../render/tenue.js';   // 04/12 : essai des tenues

const NAMES = { farm: 'Ma ferme', place: 'Place du panneau', carriere_haut: 'La carrière (haut)', carriere: 'Carrière', dedale: 'Dédale profond', route: 'Longue route', route_ville: 'Route du centre-ville', route_plage: 'Route de la plage', town: 'Centre-ville', plage: 'Cabane du pêcheur', parc: 'Fête foraine', quartier: 'Zone résidentielle', gare: 'Gare', resto: 'Restaurant', rondpoint: 'Rond-point', ranch: 'Ranch du Maire', ranch_maison: 'Maison du Maire', port: 'Zone portuaire', foret: 'Forêt', wild: 'Caverne sombre', montagne: 'Montagne', rouky: 'Chez Rouky', golgolas: 'Centre de Golgolas', musee: 'Musée', musee_int: 'Musée (intérieur)', zoo: 'Zoo', bar: 'Saloon', clinique: 'Clinique', house: 'Cabane', maison: 'Cabane agrandie', grange: 'Grange', coop: 'Poulailler', barn: 'Étable', pigsty: 'Porcherie', ed: 'Chez Ed', ed_etage: 'Chez Ed (étage)', myst: 'Chez Myst', luna: 'Chez Luna', franck: 'Chez Franck', hailey: 'Chez Hailey', remy: 'Chez Remy', sara: 'Animalerie de Sara' };
const BTN = [['money', '💰 +1000 $'], ['full', '⚡ Énergie et vie'], ['level', '⭐ +1 niveau'], ['wood', '🪵 +100 bois / pierres'], ['hour', '⏩ +1 h'], ['morning', '🌅 8 h'], ['evening', '🌙 20 h']];
export function createCheatPanel(g, audio, toast) {
  const fab = document.createElement('button'); fab.id = 'bCheat'; fab.textContent = '🧭'; fab.title = 'Menu de test';
  fab.style.cssText = 'position:fixed;right:8px;top:calc(50% - 110px);z-index:5;font-size:22px;padding:4px 8px;display:none';
  const ov = document.createElement('div'); ov.id = 'ovCheat'; ov.className = 'overlay';
  ov.innerHTML = '<div class="panel box"><div class="row" style="justify-content:space-between;margin:0"><h2>🧭 Mode god</h2><button id="chtClose" aria-label="Fermer">✕</button></div><div id="chtBody"></div></div>';
  document.body.append(fab, ov);
  const body = ov.querySelector('#chtBody'), close = () => ov.classList.remove('on');
  const zones = () => Object.keys(SCENES).filter(id => !id.startsWith('shop_') && !id.includes('@') && !/^farm:/.test(id)).sort((a, b) => (NAMES[a] || a).localeCompare(NAMES[b] || b, 'fr'));
  let view = null;   // 01/12 : « quests » = toutes les quêtes, niveau et déclencheur
  function questsView() {
    const S = g.S, ids = Object.keys(QUESTS);
    const rows = ids.map(id => { const q = QUESTS[id], I = QUEST_INFO[id] || QUEST_INFO[id.replace(/\d+$/, '')] || {}, vis = questVisible(S, id), p = questProgress(S, id), fin = p.cur >= q.steps.length;
      return `<details class="card" style="margin:4px 0"><summary>${fin ? '✅' : vis ? '🟢' : '🔒'} ${q.i || ''} <b>${q.n}</b> <small>${q.main ? 'principale' : 'secondaire'}${I.niv ? ' · niveau ' + I.niv : ''}</small></summary>`
        + `<p class="info">⚡ ${I.quand || 'Déclencheur : voir src/systems/quests.js'}</p><ol>${q.steps.map((st, k) => `<li>${p.done[k] ? '✔ ' : ''}${st.t}</li>`).join('')}</ol></details>`; }).join('');
    return `<div class="row" style="margin:0"><button data-back="1">← Retour</button></div><h3>📜 Toutes les quêtes (${ids.length})</h3><p class="info">✅ finie · 🟢 visible · 🔒 pas encore déclenchée</p><div style="max-height:65vh;overflow:auto">${rows}</div>`;
  }
  // 04/12 (demande de l'utilisateur) : essayer les tenues sur son propre personnage (aperçu dans le jeu, sauvegardé, vu en multi)
  function tenueView() {
    const T = g.S.look && g.S.look.tenue, cur = (T && T.c) || TENUES.vagabond.c;
    const opt = (o, v, k) => Object.entries(o).map(([id, n]) => `<button data-${k}="${id}"${v === id ? ' class="primaire"' : ''}>${n}</button>`).join('');
    return `<div class="row" style="margin:0"><button data-back="1">← Retour</button></div><h3>👕 Tenue (essai)</h3>
      <p class="info">${T ? 'Ton personnage porte la tenue ci-dessous.' : 'Ton personnage a sa planche habituelle. Choisis une tenue pour l’essayer.'}</p>${T ? apercuHtml() : ''}
      <div class="row" style="flex-wrap:wrap;gap:6px">${Object.entries(TENUES).map(([id, t]) => `<button data-tpre="${id}">${t.n}</button>`).join('')}${T ? '<button data-toff="1">Planche habituelle</button>' : ''}</div>
      ${T ? `<div style="max-height:45vh;overflow:auto">${TENUE_ZONES.map(z => `<div class="row" style="align-items:center;gap:4px;margin:4px 0"><b style="width:6em">${TENUE_LABELS[z]}</b>${TENUE_NUANCIER[z].map(h => `<button data-tz="${z}" data-th="${h}" aria-label="${TENUE_LABELS[z]} ${h}" style="width:26px;height:26px;padding:0;background:${h};${cur[z] === h ? 'outline:3px solid #fff' : ''}"></button>`).join('')}<input type="color" data-tzc="${z}" value="${cur[z]}"></div>`).join('')}
      <h3>Chapeau</h3><div class="row" style="flex-wrap:wrap;gap:6px">${opt(TENUE_CHAPEAUX, T.chapeau, 'tchap')}</div>
      <h3>Dans la main</h3><div class="row" style="flex-wrap:wrap;gap:6px">${opt(TENUE_OUTILS, T.outil, 'tout')}</div></div>` : ''}
      <p class="info" style="font-size:12px;opacity:.75">Atelier complet hors du jeu : atelier.html</p>`;
  }
  // 04/12 (demande de l'utilisateur) : aperçu de la tenue directement dans le panneau : le personnage qui marche, en grand,
  // de face, de dos ou de profil, et la planche entière en petit. Même moteur que le jeu (tenueSheet, planche mise en cache).
  let apDir = 0, apF = 0, apTimer = 0;
  const apercuHtml = () => `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:6px 0"><canvas id="tenueAp" width="43" height="55" style="width:129px;height:165px;image-rendering:pixelated;background:#8fb46a;border-radius:10px"></canvas>
      <div><div class="row" style="gap:4px;margin:0">${['Face', 'Dos', 'Profil'].map((n, i) => `<button data-apdir="${i}"${apDir === i ? ' class="primaire"' : ''}>${n}</button>`).join('')}</div>
      <canvas id="tenuePl" style="margin-top:6px;image-rendering:pixelated;background:#8fb46a;border-radius:6px;max-width:100%"></canvas></div></div>`;
  function apercu() {
    const T = g.S.look && g.S.look.tenue, c = body.querySelector('#tenueAp'); if (!c) { clearInterval(apTimer); apTimer = 0; return; }
    const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    if (!T) { x.fillStyle = '#2c3a1e'; x.font = '9px sans-serif'; x.fillText('—', 18, 30); return; }
    const R = tenueSheet(T); if (!R) return;   // mannequin pas encore chargé : on réessaie au tour suivant
    c.width = R.S.sw; c.height = R.S.sh; x.imageSmoothingEnabled = false;
    x.drawImage(R.img, (apF++ % 4) * R.S.sw, apDir * R.S.sh, R.S.sw, R.S.sh, 0, 0, R.S.sw, R.S.sh);
    const pl = body.querySelector('#tenuePl'); if (pl && pl.dataset.k !== R.key) { pl.dataset.k = R.key; pl.width = R.img.width; pl.height = R.img.height; pl.style.width = Math.min(R.img.width * 1.5, 320) + 'px'; const y = pl.getContext('2d'); y.clearRect(0, 0, pl.width, pl.height); y.drawImage(R.img, 0, 0); }
  }
  const lanceApercu = () => { clearInterval(apTimer); apercu(); apTimer = setInterval(apercu, 160); };
  const setTenue = f => { const L = g.S.look || (g.S.look = {}); f(L); g.bus.emit('saveNow'); g.bus.emit('look'); render(); };
  // 04/12 (chantier 5) : tableau de bord de l'administrateur : joueurs, parties, où les joueurs s'arrêtent, temps par zone
  // (statistiques anonymes), bugs signalés (avec capture) et erreurs des téléphones regroupées.
  let adm = null, admErr = '';
  const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  async function chargeAdmin() { const api = g.getApi && g.getApi(); if (!api) { admErr = 'Hors ligne : connecte-toi au serveur.'; render(); return; }
    try { adm = await api.req('admin_stats', { magic: 'yvan' }); admErr = ''; } catch (x) { admErr = x.message || 'erreur'; } render(); }
  function adminView() {
    const top = '<div class="row" style="margin:0"><button data-back="1">← Retour</button><button data-admrel="1">↻ Actualiser</button></div><h3>📊 Tableau de bord</h3>';
    if (admErr) return top + `<p class="info">${e(admErr)}</p>`;
    if (!adm) return top + '<p class="info">Chargement…</p>';
    const A = adm, jours = {}; for (const d of A.derniers || []) { const k = d.jour <= 7 ? 'jours 1-7' : d.jour <= 30 ? 'jours 8-30' : d.jour <= 60 ? 'jours 31-60' : d.jour <= 120 ? 'jours 61-120' : 'plus de 120'; jours[k] = (jours[k] || 0) + 1; }
    const niv = {}; for (const d of A.derniers || []) { const n = (d.info && d.info.niveau) || 0; niv[n] = (niv[n] || 0) + 1; }
    const zones = Object.entries(A.minutes || {}).sort((a, b) => b[1] - a[1]).slice(0, 12), tot = zones.reduce((a, [, m]) => a + m, 0) || 1;
    const barre = (l, n, max) => `<div style="display:flex;gap:6px;align-items:center;font-size:13px"><span style="width:8em">${e(l)}</span><i style="display:block;height:10px;background:#e8c46a;border-radius:3px;width:${Math.max(2, Math.round(160 * n / (max || 1)))}px"></i><b>${e(n)}</b></div>`;
    const maxJ = Math.max(1, ...Object.values(jours)), maxN = Math.max(1, ...Object.values(niv));
    return top + `<p class="info">🟢 En ligne : <b>${A.enLigne}</b> · 👤 Joueurs : <b>${A.joueurs}</b> · 🗺️ Parties : <b>${A.parties}</b> · 💾 Sauvegardes (7 j) : <b>${A.sauvegardes7j}</b> · Salons : ${(A.salons || []).map(s => e(s.id) + ' (' + s.joueurs + ')').join(', ') || '—'}</p>
      <h3>Où les joueurs s'arrêtent (dernière journée connue, statistiques anonymes)</h3>${Object.entries(jours).map(([k, n]) => barre(k, n, maxJ)).join('') || '<p class="info">Pas encore de données.</p>'}
      <h3>Niveau atteint</h3>${Object.entries(niv).sort((a, b) => a[0] - b[0]).map(([k, n]) => barre('niveau ' + k, n, maxN)).join('') || '<p class="info">—</p>'}
      <h3>Temps de jeu par zone (30 jours)</h3>${zones.map(([z, m]) => barre(z, Math.round(100 * m / tot) + ' %', 100)).join('') || '<p class="info">—</p>'}
      <h3>🐞 Bugs signalés (${(A.bugs || []).filter(b => !b.fait).length} à voir)</h3><div style="max-height:40vh;overflow:auto">${(A.bugs || []).map(b => `<details class="card" style="margin:4px 0${b.fait ? ';opacity:.5' : ''}"><summary>${b.fait ? '✅' : '🐞'} <b>${e(b.name || '?')}</b> · ${e(new Date(b.created_at).toLocaleString('fr-FR'))} · ${e(b.version)} — ${e(String(b.texte).slice(0, 60))}</summary><p>${e(b.texte)}</p><p class="info">${e(JSON.stringify(b.info))}</p>${b.capture ? `<img src="${e(b.capture)}" alt="capture" style="max-width:100%;border-radius:6px">` : ''}${b.fait ? '' : `<button data-bugfait="${b.id}">✅ Corrigé</button>`}</details>`).join('') || '<p class="info">Aucun.</p>'}</div>
      <h3>⚠️ Erreurs des téléphones (regroupées)</h3><div style="max-height:40vh;overflow:auto">${(A.erreurs || []).map(x => `<details class="card" style="margin:4px 0"><summary><b>×${x.nb}</b> (${x.joueurs} joueur${x.joueurs > 1 ? 's' : ''}) · ${e(x.ou)} · ${e(x.version)} — ${e(String(x.msg).split('\n')[0].slice(0, 70))}</summary><pre style="white-space:pre-wrap;font-size:11px">${e(x.msg)}</pre><small>${e(new Date(x.premier_at).toLocaleString('fr-FR'))} → ${e(new Date(x.dernier_at).toLocaleString('fr-FR'))}</small></details>`).join('') || '<p class="info">Aucune.</p>'}</div>`;
  }
  function render() {
    if (view === 'admin') { body.innerHTML = adminView(); return; }
    if (view === 'quests') { body.innerHTML = questsView(); return; }
    if (view === 'tenue') { body.innerHTML = tenueView(); lanceApercu(); return; }
    body.innerHTML = `<h3>Textes</h3><div class="row"><button data-texts="1" class="primaire">✏️ Éditer les textes du jeu</button><button data-qall="1">📜 Toutes les quêtes</button><button data-tenue="1">👕 Tenue (essai)</button><button data-admin="1">📊 Tableau de bord</button></div><h3>⏩ Partie rapide (tester la fin du jeu)</h3><div class="row" style="flex-wrap:wrap;gap:6px">${[30, 60, 90, 120].map(j => `<button data-rapide="${j}">Jour ${j}</button>`).join('')}</div><small>Niveau 10, tous les outils, 20 000 $, 999 bois et pierres, forêts ouvertes. La partie d’avant est mise de côté (⚙ → Version de secours).</small><div></div><h3>Actions</h3><div class="row" style="flex-wrap:wrap;gap:6px">${BTN.map(([k, t]) => `<button data-c="${k}">${t}</button>`).join('')}</div>
      <h3>Se téléporter</h3><div class="row" style="flex-wrap:wrap;gap:6px;max-height:45vh;overflow:auto">${zones().map(id => `<button data-tp="${id}">${NAMES[id] || id}</button>`).join('')}</div>
      <small>Le mode test ouvre déjà tous les outils et passages. Les magasins s'ouvrent depuis le centre-ville.</small>`;
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; audio && audio.play('ui');
    if (b.dataset.qall) { view = 'quests'; render(); return; }
    if (b.dataset.back) { view = null; render(); return; }
    if (b.dataset.tenue) { view = 'tenue'; render(); return; }
    if (b.dataset.rapide) { if (!confirm('Sauter au jour ' + b.dataset.rapide + ' avec tout débloqué ? La partie actuelle sera mise de côté (⚙ → Version de secours).')) return;
      g.bus.emit('miseDeCote'); const r = partieRapide(g, +b.dataset.rapide); if (r) { toast(r); g.bus.emit('saveNow'); close(); } return; }
    if (b.dataset.admin || b.dataset.admrel) { view = 'admin'; adm = null; render(); chargeAdmin(); return; }
    if (b.dataset.bugfait) { const api = g.getApi && g.getApi(); if (api) api.req('bug_fait', { magic: 'yvan', id: +b.dataset.bugfait }).then(chargeAdmin).catch(x => toast('⚠️ ' + x.message)); return; }
    if (b.dataset.apdir) { apDir = +b.dataset.apdir; render(); return; }
    if (b.dataset.tpre) { const P = TENUES[b.dataset.tpre]; setTenue(L => { L.tenue = { c: { ...P.c }, chapeau: P.chapeau, outil: P.outil, acc: P.acc || '#3b6fb0' }; }); return; }
    if (b.dataset.toff) { setTenue(L => { delete L.tenue; }); return; }
    if (b.dataset.tz) { setTenue(L => { L.tenue.c[b.dataset.tz] = b.dataset.th; }); return; }
    if (b.dataset.tchap) { setTenue(L => { L.tenue.chapeau = b.dataset.tchap; }); return; }
    if (b.dataset.tout) { setTenue(L => { L.tenue.outil = b.dataset.tout; }); return; }
    if (b.dataset.texts) { close(); g.bus.emit('open', 'texts'); return; }   // 27/11 (soir)
    if (b.dataset.c) { const r = cheat(g, b.dataset.c); if (r) toast(r); return; }
    if (b.dataset.tp && teleport(g, b.dataset.tp, enterScene)) { close(); toast('🧭 ' + (NAMES[b.dataset.tp] || b.dataset.tp)); }
  });
  body.addEventListener('change', e => { const z = e.target.dataset && e.target.dataset.tzc; if (z) setTenue(L => { L.tenue.c[z] = e.target.value; }); });
  ov.querySelector('#chtClose').onclick = close;
  fab.onclick = () => { view = null; render(); ov.classList.add('on'); };
  const sync = () => { fab.style.display = ADMIN.on && g.inGame && isTester(g.S) ? '' : 'none'; };
  g.bus.on('admin', sync); setInterval(sync, 1000);
  return { sync };
}
