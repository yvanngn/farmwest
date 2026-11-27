// Barre d'outils toujours visible en bas de l'écran (comme Stardew) : un appui = l'outil en main.
// Touches 1 à 8 au clavier. Se met à jour quand les outils ou l'objet en main changent.
import { $ } from './dom.js';
import { TOOLS, ITEMS } from '../data/items.js';
import { TIER_NAMES } from '../data/tools.js';
import { toolTier, hasTool } from '../systems/skills.js';
import { iconHTML } from './icons.js';
import { useQuickItem as useQuick } from '../systems/camp.js';   // 27/11 : la tente se déploie depuis la barre

export function createHotbar(g, audio) {
  const bar = $('#hotbar');
  let last = '';
  const owned = () => TOOLS.filter(t => hasTool(g.S, t.id));
  // 25/11 (demande de l'utilisateur) : en mode outil automatique, la barre montre les objets choisis (☆ Barre rapide, dans le
  // sac) au lieu des outils ; en mode manuel, les outils comme avant.
  function render() {
    const S = g.S;
    if (g.autoTools !== false) {
      const q = (S.quick || []), key = 'q|' + q.map(id => id + ':' + (S.inv[id] || 0)).join() + '|' + S.sel;
      if (key === last) return; last = key;
      bar.innerHTML = q.map((id, i) => `<button data-quick="${id}" class="${S.sel === id ? 'on' : ''}${S.inv[id] > 0 ? '' : ' vide'}" title="${(ITEMS[id] || {}).n || id} (${i + 1})">${iconHTML(id)}<small>${S.inv[id] || 0}</small></button>`).join('')
        + `<button data-addquick="1" class="ajout" title="Choisir les objets de la barre (dans le sac : ☆ Barre rapide)">＋</button>`;
      return;
    }
    const list = owned(), key = list.map(t => t.id + toolTier(S, t.id)).join() + '|' + S.sel;
    if (key === last) return; last = key;
    bar.innerHTML = list.map((t, i) => `<button data-tool="${t.id}" class="${S.sel === t.id ? 'on' : ''}" title="${t.n} (${i + 1})" aria-label="${t.n}">${iconHTML(t.id)}<small>${i + 1}</small></button>`).join('');
  }
  bar.addEventListener('pointerdown', e => {
    const qb = e.target.closest('button[data-quick]'); if (qb) { e.preventDefault(); audio.play('ui'); if (useQuick(g, qb.dataset.quick) === 'eat') audio.play('feed'); render(); return; }
    if (e.target.closest('button[data-addquick]')) { e.preventDefault(); audio.play('ui'); g.bus.emit('open', 'sac'); return; }
    const b = e.target.closest('button[data-tool]'); if (!b) return;
    e.preventDefault(); g.S.sel = b.dataset.tool; audio.play('ui'); g.bus.emit('inv'); render();
  });
  g.bus.on('inv', render);
  return {
    render,
    pick(i) { if (g.autoTools !== false) { const id = (g.S.quick || [])[i]; if (!id) return false; useQuick(g, id); render(); return true; }
      const t = owned()[i]; if (!t) return false; g.S.sel = t.id; audio.play('ui'); g.bus.emit('inv'); render(); return true; },
    show() { bar.hidden = false; last = ''; render(); document.body.classList.add('bande'); dispatchEvent(new Event('resize')); }   // lot 8 : bande sous la scène
  };
}
