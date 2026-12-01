// 25/11 (demande de l'utilisateur) : menu de test d'Yvan — se téléporter partout (même les zones pas encore ouvertes),
// argent, niveau, énergie, heure. Visible seulement en mode test, et seulement pour le joueur « Yvan ».
import { ADMIN, isTester, teleport, cheat } from '../systems/admin.js';
import { SCENES } from '../world/scenes.js';
import { enterScene } from '../systems/actions.js';
import { QUESTS, questVisible, questProgress } from '../systems/quests.js';
import { QUEST_INFO } from '../data/questinfo.js';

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
  function render() {
    if (view === 'quests') { body.innerHTML = questsView(); return; }
    body.innerHTML = `<h3>Textes</h3><div class="row"><button data-texts="1" class="primaire">✏️ Éditer les textes du jeu</button><button data-qall="1">📜 Toutes les quêtes</button></div><h3>Actions</h3><div class="row" style="flex-wrap:wrap;gap:6px">${BTN.map(([k, t]) => `<button data-c="${k}">${t}</button>`).join('')}</div>
      <h3>Se téléporter</h3><div class="row" style="flex-wrap:wrap;gap:6px;max-height:45vh;overflow:auto">${zones().map(id => `<button data-tp="${id}">${NAMES[id] || id}</button>`).join('')}</div>
      <small>Le mode test ouvre déjà tous les outils et passages. Les magasins s'ouvrent depuis le centre-ville.</small>`;
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; audio && audio.play('ui');
    if (b.dataset.qall) { view = 'quests'; render(); return; }
    if (b.dataset.back) { view = null; render(); return; }
    if (b.dataset.texts) { close(); g.bus.emit('open', 'texts'); return; }   // 27/11 (soir)
    if (b.dataset.c) { const r = cheat(g, b.dataset.c); if (r) toast(r); return; }
    if (b.dataset.tp && teleport(g, b.dataset.tp, enterScene)) { close(); toast('🧭 ' + (NAMES[b.dataset.tp] || b.dataset.tp)); }
  });
  ov.querySelector('#chtClose').onclick = close;
  fab.onclick = () => { view = null; render(); ov.classList.add('on'); };
  const sync = () => { fab.style.display = ADMIN.on && g.inGame && isTester(g.S) ? '' : 'none'; };
  g.bus.on('admin', sync); setInterval(sync, 1000);
  return { sync };
}
