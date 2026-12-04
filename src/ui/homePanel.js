// 27/11 (lot 8 du patch 0.3.0, [18]) : choix de la forme de la nouvelle pièce, sur une grille simple.
import { SHAPES, pendingShape, chooseShape, floorOf, applyHome } from '../systems/home.js';
import { MSG, fill } from '../data/messages.js';   // 04/12 : textes du registre (modifiables dans l'éditeur)

const WHERE = { maison: 'au rez-de-chaussée', maison_etage: 'à l’étage', maison_cave: 'à la cave' };
export function createHomePanel(g) {
  const el = document.createElement('div');
  el.id = 'homePanel'; el.hidden = true; document.body.appendChild(el);
  const grid = sh => `<div class="hp-grid">${SHAPES[sh].g.map(r => [...r].map(c => `<i class="${c === '.' ? 'f' : ''}"></i>`).join('')).join('')}</div>`;
  function open() {
    if (!pendingShape(g.S)) return;
    const lvl = g.S.home.rooms.length + 2;
    el.innerHTML = `<b>🏠 Nouvelle pièce ${WHERE[floorOf(lvl)]} (niveau ${lvl})</b><small>Choisis sa forme :</small><div class="hp-list">`
      + Object.keys(SHAPES).map(k => `<button data-k="${k}">${grid(k)}<span>${SHAPES[k].n}</span></button>`).join('') + '</div>';
    el.hidden = false;
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button[data-k]'); if (!b) return;
    if (chooseShape(g.S, b.dataset.k)) { applyHome(g.S); g.bus.emit('sfx', 'levelup'); g.bus.emit('toast', fill(MSG.homePanel.nouvellePieceConstruite, { dataset: SHAPES[b.dataset.k].n.toLowerCase() })); }
    el.hidden = true;
  });
  g.bus.on('homeLevel', () => setTimeout(open, 400));
  return { open, update() { if (el.hidden && pendingShape(g.S) && /^maison/.test(g.S.scene || '')) open(); } };
}
