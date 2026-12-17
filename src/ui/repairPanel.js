// Fenêtre « réparation » pendant qu'on répare un bâtiment délabré : jauges de bois et de pierres, coche verte quand c'est plein.
import { REPAIRS } from '../data/repairs.js';
import { repairNear, repairState, isRepaired, needOf, isPlankPile } from '../systems/repair.js';
import { siteRows, coopNear } from '../systems/chantier.js';

const ICON = { wood: '🪵', stone: '🪨' }, NAME = { wood: 'Bois', stone: 'Pierres' };

export const SHOW_MS = 3500;   // 💡 durée d'affichage après le dernier coup

export function createRepairPanel(g) {
  const el = document.createElement('div');
  el.id = 'repairPanel'; el.hidden = true; document.body.appendChild(el);
  let doneUntil = 0, tryId = null, tryUntil = 0;
  g.bus.on('repaired', id => { doneUntil = performance.now() + 2500; render(id, true); });
  // 17/12 (l'utilisateur : « un peu envahissant ») : plus de fenêtre en passant devant ; seulement après un coup de marteau, quelques secondes
  g.bus.on('repairTry', id => { doneUntil = 0; tryId = id; tryUntil = performance.now() + SHOW_MS; });
  // 27/11 (lot 5, [1]) : pour chaque matériau : ce qu'il faut en tout, ce qu'il reste à mettre, ce qu'on a sur soi
  const rowsHTML = (rows, done) => rows.map(r => `<div class="rp-row"><span>${ICON[r.k]} ${NAME[r.k]}</span><div class="rp-bar"><i style="width:${r.put / r.need * 100}%"></i></div>`
    + `<span class="rp-n">${r.left ? `${r.put}/${r.need}` : '<em>✔</em>'}</span><span class="rp-rest" title="Reste à mettre">${r.left ? `reste ${r.left}` : ''}</span><span class="rp-sac" title="Sur toi">🎒 ${r.bag}</span></div>`).join('')
    + '';   // 03/12 (l'utilisateur) : légende retirée (trop verbeuse)
  function render(id, done) {
    const R = REPAIRS[id], st = repairState(g.S, id);
    el.innerHTML = `<b>${done ? '✅ ' : '🔨 '}${(id === 'house' || id === 'grange') && isPlankPile(g.S) ? `Le tas de planches (${id === 'house' ? 'cabane' : 'grange'})` : R.n} ${done ? 'est réparée !' : ''}</b>`
      + rowsHTML(siteRows(needOf(g.S, id), st, g.S.inv), done)
      ;   // 28/11 : plus d'indice « prends le marteau » devant la cabane ou la grange
    el.classList.toggle('done', done); el.hidden = false;
  }
  function renderSite(site) { el.innerHTML = `<b>🔨 ${site.n}</b>` + rowsHTML(site.rows, false); el.classList.remove('done'); el.hidden = false; }
  return {
    update(active) {
      if (performance.now() < doneUntil) return;
      const near = active && performance.now() < tryUntil ? repairNear(g.S) : null, id = near === tryId ? near : null;
      if (!id || isRepaired(g.S, id)) { const site = active && coopNear(g.S); if (site) { renderSite(site); return; } el.hidden = true; return; }
      render(id, false);
    }
  };
}
