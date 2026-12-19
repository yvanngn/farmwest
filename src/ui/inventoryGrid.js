import { AIDE } from '../data/aide.js';
import { ED_TXT } from '../data/ed.js';
import { toggleMonture } from '../systems/ed.js';
import { ouvrirPochette } from '../systems/fetes.js';
import { gratter } from '../systems/grattage.js';   // 04/12 : ticket à gratter   // 04/12 (fêtes)
// Sac en cases (remplace la roue des objets) : on range à la main en faisant glisser une case sur une autre,
// « Tri auto » range par type. Toucher une case : son nom et ses actions (prendre en main, utiliser, déployer).
import { ITEMS } from '../data/items.js';
import { slots, usedSlots, stackSize, orderedCells, moveItem, autoSort, catOf, SORT_CATS } from '../systems/inventory.js';
import { sacCost, sacConnu, canGrowSac, growSac } from '../systems/chariots.js';
import { SAC_STEP } from '../data/chariots.js';
import { consume } from '../systems/player.js';
import { deployTent } from '../systems/camp.js';
import { iconHTML } from './icons.js';
import { TOOLS } from '../data/items.js';
import { OUTILS_TXT } from '../data/outils.js';
import { toolsOwned } from '../systems/tooltuto.js';
import { genre } from '../core/genre.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

export function createInventoryGrid(g, audio) {
  const ov = document.createElement('div');
  ov.id = 'ovInv'; ov.className = 'overlay';
  ov.innerHTML = `<div class="panel box inv-panel">
    <div class="row" style="justify-content:space-between;margin:0"><h2>🎒 Sac</h2><div class="inv-tabs"><button data-v="obj">🎒 Objets</button><button data-v="outils">🛠️ Outils</button></div><button id="invClose" aria-label="Fermer">✕</button></div>
    <div class="inv-tools" id="invTools" hidden></div>
    <div class="inv-main"><div class="inv-grid" id="invGrid"></div>
      <div class="inv-side"><button id="invSort" title="Ranger par type">🔀<br>Tri auto</button><small id="invInfo"></small></div></div>
    <div class="inv-sac" id="invSac" hidden></div>
    <div class="inv-detail" id="invDetail"></div></div>`;
  document.body.appendChild(ov);
  const grid = ov.querySelector('#invGrid'), detail = ov.querySelector('#invDetail');
  let picked = null, drag = null, view = 'obj', focus = null;   // 03/12 (lot 6) : onglet Objets / Outils
  const tools = ov.querySelector('#invTools'), main = ov.querySelector('.inv-main');
  ov.querySelector('.inv-tabs').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (!v) return; audio.play('ui'); view = v; focus = null; render(); };
  const close = () => { ov.classList.remove('on'); picked = null; };
  ov.querySelector('#invClose').onclick = () => { audio.play('ui'); close(); };
  ov.querySelector('#invSort').onclick = () => { autoSort(g.S); audio.play('ui'); render(); };

  function renderTools() {
    const S = g.S, ids = toolsOwned(S);
    tools.innerHTML = `<p class="info">${OUTILS_TXT.onglet}</p>` + ids.map(id => { const t = TOOLS.find(o => o.id === id) || { n: id, i: '🛠️' };
      return `<div class="inv-tool${focus === id ? ' vu' : ''}"><span class="ic">${iconHTML(id) || t.i}</span><div><b>${t.n}</b><small>${genre(OUTILS_TXT.aide[id], S)}</small></div></div>`; }).join('');
  }
  function render() {
    ov.querySelectorAll('.inv-tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
    tools.hidden = view !== 'outils'; main.hidden = view === 'outils'; detail.hidden = view === 'outils';
    const sac = ov.querySelector('#invSac'), cost = sacCost(g.S); sac.hidden = view === 'outils' || !cost || !sacConnu(g.S);   // 17/12 : agrandir avec les pièces de chariot
    if (!sac.hidden) sac.innerHTML = `<b>${fill(MSG.chariots.sacTitre, { n: SAC_STEP })}</b><span>${cost.map(p => `<i class="${p.have >= p.need ? 'ok' : ''}" title="${ITEMS[p.id].n}">${iconHTML(p.id)} ${p.have}/${p.need}</i>`).join('')}</span><button data-sac="1"${canGrowSac(g.S) ? ' class="primaire"' : ' disabled'}>${MSG.chariots.sacBouton}</button>`;
    if (view === 'outils') return renderTools();
    const S = g.S, cells = orderedCells(S), n = Math.max(slots(S), cells.length);
    grid.innerHTML = Array.from({ length: n }, (_, i) => {
      const c = cells[i];
      if (!c) return '<div class="inv-cell vide" data-i="' + i + '"></div>';
      return `<button class="inv-cell${S.sel === c.id ? ' sel' : ''}${picked === c.id ? ' vu' : ''}" data-i="${i}" data-id="${c.id}" data-cat="${catOf(c.id)}" aria-label="${ITEMS[c.id]?.n || c.id}"><span>${iconHTML(c.id)}</span><b>${c.n}</b></button>`;
    }).join('');
    ov.querySelector('#invInfo').textContent = `${usedSlots(S)}/${slots(S)} cases · piles de ${stackSize(S)}`;
    const it = picked && ITEMS[picked];
    detail.innerHTML = it ? `<div><strong>${it.n}</strong><small>×${S.inv[picked] || 0} · ${it.p} $/u · ${SORT_CATS[catOf(picked)]}</small></div>
      <div class="inv-acts"><button data-a="hand">✋ En main</button>${it.eat ? '<button data-a="eat">😋 Manger</button>' : ''}${it.pochette ? '<button data-a="ouvrir" class="primaire">🎁 Ouvrir</button>' : ''}${it.gratter ? '<button data-a="gratter" class="primaire">🪙 Gratter</button>' : ''}${it.tent ? '<button data-a="tent" class="primaire">⛺ Déployer</button>' : ''}${it.monture ? `<button data-a="monter" class="primaire">${ED_TXT.monter}</button>` : ''}${picked === 'chest' || picked === 'campfire' || picked === 'chaudron' ? '<button data-a="place" class="primaire">📍 Poser</button>' : ''}</div>`
      : `<small>${AIDE.bagHint}</small>`;
  }
  ov.querySelector('#invSac').onclick = e => { if (e.target.closest('[data-sac]') && growSac(g)) render(); };
  detail.onclick = e => {
    const a = e.target.closest('button')?.dataset.a; if (!a || !picked) return;
    audio.play('ui');
    if (a === 'hand') { g.S.sel = picked; g.bus.emit('inv'); close(); }
    else if (a === 'eat') { consume(g, picked); if (!g.S.inv[picked]) picked = null; render(); }
    else if (a === 'gratter') { const gain = gratter(g, g.rnd); if (gain != null) { g.bus.emit('inv'); g.bus.emit('minijeu', { jeu: 'grattage', titre: '🎟️ Ticket à gratter', gain, onFin: () => { if (gain) g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', gain ? `🎟️ Gagné : ${gain} $ !` : '🎟️ Perdu… la prochaine fois !'); } }); } if (!g.S.inv[picked]) picked = null; }
    else if (a === 'ouvrir') { const r = ouvrirPochette(g, g.rnd, picked); if (r) { g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.divers.pochette, { argent: r.argent, objets: r.objets.map(id => (ITEMS[id] && ITEMS[id].i) || '').join(' ') })); g.bus.emit('inv'); } if (!g.S.inv[picked]) picked = null; render(); }   // 04/12 : pochette surprise
    else if (a === 'tent') { if (deployTent(g)) close(); }
    else if (a === 'monter') { if (toggleMonture(g)) close(); }   // 19/12 : le cheval d'Ed
    else if (a === 'place') { g.S.sel = picked; g.bus.emit('inv'); g.bus.emit('toast', MSG.inventoryGrid.toucheUneCase); close(); }
  };
  // glisser-déposer (souris et doigt)
  grid.addEventListener('pointerdown', e => {
    const b = e.target.closest('.inv-cell[data-id]'); if (!b) return;
    drag = { id: b.dataset.id, x: e.clientX, y: e.clientY, moved: false, ghost: null };
    grid.setPointerCapture(e.pointerId);
  });
  grid.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
      drag.moved = true;
      drag.ghost = document.createElement('div'); drag.ghost.className = 'inv-ghost'; drag.ghost.innerHTML = iconHTML(drag.id); document.body.appendChild(drag.ghost);
    }
    if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; }
  });
  grid.addEventListener('pointerup', e => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.ghost) d.ghost.remove();
    if (!d.moved) { picked = d.id; audio.play('ui'); render(); return; }
    const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.inv-cell');
    if (over && over.dataset.id !== d.id) { moveItem(g.S, d.id, over.dataset.id || null); audio.play('ui'); }
    render();
  });
  grid.addEventListener('pointercancel', () => { if (drag?.ghost) drag.ghost.remove(); drag = null; });
  return { open(v, f) { picked = null; view = v || 'obj'; focus = f || null; render(); ov.classList.add('on'); }, close, isOpen: () => ov.classList.contains('on') };
}
