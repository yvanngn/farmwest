// Fenêtre d'un coffre : le sac à gauche, le coffre à droite ; toucher une case déplace une pile (ou tout, avec « Tout »).
import { ITEMS } from '../data/items.js';
import { invOrder, stackSize } from '../systems/inventory.js';
import { store, takeOut, pickUpChest, CHEST_CELLS, CHEST_COLORS, CHEST_TITLE_MAX, styleChest } from '../systems/chests.js';
import { withView } from '../systems/farmview.js';
import { iconHTML } from './icons.js';

export function createChestPanel(g, audio) {
  const ov = document.createElement('div');
  ov.id = 'ovChest'; ov.className = 'overlay';
  ov.innerHTML = '<div class="panel box chest-panel"><div class="row" style="justify-content:space-between;margin:0"><h2 id="chTitleH">📦 Coffre</h2><button id="chClose" aria-label="Fermer">✕</button></div><div id="chBody"></div></div>';
  document.body.appendChild(ov);
  const body = ov.querySelector('#chBody');
  let cur = null, all = false;
  // 25/11 : chez un voisin, le coffre est le SIEN : chaque geste se joue sur sa ferme (withView) et lui est envoyé ;
  // on retrouve le coffre par sa place (la vue peut avoir été refaite entre deux gestes).
  const live = () => cur && ((cur.placard && g.S.placards) || (g.S.scene === 'manu_cache' && g.S.cachette && g.S.cachette.chest) || (g.S.chests || []).find(c => c.x === cur.x && c.y === cur.y) || null);   // (le coffre en or de la cachette de Manu)
  const onChest = fn => withView(g, () => { const c = live(); if (c) { cur = c; fn(c); } });
  const close = () => { ov.classList.remove('on'); cur = null; };
  ov.querySelector('#chClose').onclick = () => { audio.play('ui'); close(); };
  const cell = (id, n, side) => `<button class="inv-cell" data-s="${side}" data-id="${id}" aria-label="${ITEMS[id]?.n || id}"><span>${iconHTML(id)}</span><b>${n}</b></button>`;
  function render() {
    let c = null; withView(g, () => { c = live(); }); const S = g.S; if (!c) return; cur = c;
    const esc = t => String(t || '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    ov.querySelector('#chTitleH').textContent = c.placard ? '🗄️ Placards' : c.gold ? '🧰 Coffre en or' : '📦 Coffre';
    const colors = Object.entries(CHEST_COLORS).filter(([k]) => k !== 'or' || c.gold).map(([k, v]) => `<button class="ch-col${(c.color || 'bois') === k ? ' on' : ''}" data-col="${k}" title="${k}" style="background:${v[1]};width:26px;height:26px;border-radius:6px;${(c.color || 'bois') === k ? 'outline:3px solid #ffd24a' : ''}"></button>`).join('');
    const bag = invOrder(S).filter(id => !c.placard || (ITEMS[id] && ITEMS[id].eat)).map(id => cell(id, S.inv[id], 'sac')).join('');
    const box = Object.entries(c.items).map(([id, n]) => cell(id, n, 'coffre')).join('');
    const used = Object.values(c.items).reduce((a, n) => a + Math.ceil(n / stackSize(S)), 0);
    const visit = /^farm:\d$/.test(g.S.scene || '');
    body.innerHTML = `${visit ? '<p class="info">⚠️ Ce coffre est à ton voisin. Tu peux y prendre des objets… mais mieux vaut lui demander !</p>' : ''}<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 6px"><input id="chTitle" maxlength="${CHEST_TITLE_MAX}" placeholder="Titre (ex. bois)" value="${esc(c.title)}" style="width:10em"> ${colors}</div><p class="info">Touche une case pour la déplacer (une pile de ${stackSize(S)}). <label><input type="checkbox" id="chAll" ${all ? 'checked' : ''}> tout d’un coup</label></p>
      <div class="chest-cols"><div><h3>🎒 Sac</h3><div class="inv-grid">${bag || '<small>Vide</small>'}</div></div>
      <div><h3>📦 Coffre <small>${used}/${c.cells || CHEST_CELLS} cases</small></h3><div class="inv-grid">${box || '<small>Vide</small>'}</div></div></div>
      <div class="sell-foot"><span></span>${c.placard ? '' : `<button id="chPick" ${Object.keys(c.items).length ? 'disabled' : ''}>Reprendre le coffre</button>`}</div>`;
  }
  body.addEventListener('change', e => { if (e.target.id === 'chTitle') onChest(c => styleChest(c, { title: e.target.value })); });
  body.addEventListener('click', e => {
    if (e.target.id === 'chAll') { all = e.target.checked; return; }
    const col = e.target.closest('[data-col]'); if (col) { audio.play('ui'); onChest(c => styleChest(c, { color: col.dataset.col })); render(); return; }
    if (e.target.closest('#chPick')) { audio.play('ui'); let ok = false; onChest(c => { ok = pickUpChest(g, c); }); if (ok) close(); return; }
    const b = e.target.closest('.inv-cell[data-id]'); if (!b || !cur) return;
    const id = b.dataset.id; let moved = 0;
    onChest(c => { const st = stackSize(g.S); moved = b.dataset.s === 'sac' ? store(g, c, id, all ? g.S.inv[id] : st) : takeOut(g, c, id, all ? c.items[id] : st); });
    audio.play(moved ? 'collect' : 'denied'); g.bus.emit('inv'); render();
  });
  return { open(c) { cur = c; render(); ov.classList.add('on'); }, isOpen: () => ov.classList.contains('on') };
}
