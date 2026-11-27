// Fenêtre « réparation » devant un bâtiment délabré : jauges de bois et de pierres, coche verte quand c'est plein.
import { REPAIRS } from '../data/repairs.js';
import { repairNear, repairState, isRepaired, needOf, isPlankPile } from '../systems/repair.js';
import { siteRows, coopNear } from '../systems/chantier.js';

const ICON = { wood: '🪵', stone: '🪨' }, NAME = { wood: 'Bois', stone: 'Pierres' };

export function createRepairPanel(g) {
  const el = document.createElement('div');
  el.id = 'repairPanel'; el.hidden = true; document.body.appendChild(el);
  let shownId = null, doneUntil = 0;
  g.bus.on('repaired', id => { shownId = id; doneUntil = performance.now() + 2500; render(id, true); });
  // 27/11 (lot 5, [1]) : pour chaque matériau : ce qu'il faut en tout, ce qu'il reste à mettre, ce qu'on a sur soi
  const rowsHTML = (rows, done) => rows.map(r => `<div class="rp-row"><span>${ICON[r.k]} ${NAME[r.k]}</span><div class="rp-bar"><i style="width:${r.put / r.need * 100}%"></i></div>`
    + `<span class="rp-n">${r.left ? `${r.put}/${r.need}` : '<em>✔</em>'}</span><span class="rp-rest" title="Reste à mettre">${r.left ? `reste ${r.left}` : ''}</span><span class="rp-sac" title="Sur toi">🎒 ${r.bag}</span></div>`).join('')
    + (done ? '' : '<small class="rp-leg">en tout · reste à mettre · 🎒 sur toi</small>');
  function render(id, done) {
    const R = REPAIRS[id], st = repairState(g.S, id);
    el.innerHTML = `<b>${done ? '✅ ' : '🔨 '}${(id === 'house' || id === 'grange') && isPlankPile(g.S) ? `Le tas de planches (${id === 'house' ? 'cabane' : 'grange'})` : R.n} ${done ? 'est réparée !' : ''}</b>`
      + rowsHTML(siteRows(needOf(g.S, id), st, g.S.inv), done)
      + (done ? '' : ((g.S.tips && g.S.tips.hammer) ? '' : `<small>Prends le marteau 🔨 (roue des outils) et reste appuyé sur le bâtiment : il prend le bois et les pierres de ton sac.</small>`));
    el.classList.toggle('done', done); el.hidden = false;
  }
  function renderSite(site) { el.innerHTML = `<b>🔨 ${site.n}</b>` + rowsHTML(site.rows, false); el.classList.remove('done'); el.hidden = false; }
  return {
    update(active) {
      if (performance.now() < doneUntil) return;
      const id = active ? repairNear(g.S) : null;
      if (!id || isRepaired(g.S, id)) { const site = active && coopNear(g.S); if (site) { shownId = 'coop'; renderSite(site); return; } el.hidden = true; shownId = null; return; }
      shownId = id; render(id, false);
    }
  };
}
