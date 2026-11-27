// 27/11 (nuit, demande de l'utilisateur) : fenêtre d'échange entre deux joueurs (logique : src/systems/trade.js).
import { setOffer, okTrade, cancelTrade } from '../systems/trade.js';
import { ITEMS } from '../data/items.js';
import { tt } from '../data/tradetexts.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function createTradePanel(g) {
  const ov = document.createElement('div'); ov.id = 'ovTrade'; ov.className = 'overlay';
  ov.innerHTML = '<div class="box tr-box"></div>'; document.body.appendChild(ov);
  const box = ov.querySelector('.tr-box');
  const name = id => ITEMS[id] ? `${ITEMS[id].i || ''} ${esc(ITEMS[id].n)}` : esc(id);
  const list = (o, mine) => {
    const rows = Object.entries(o.items).map(([id, n]) => `<li>${name(id)} × ${n}${mine ? ` <button data-less="${id}">−</button>` : ''}</li>`);
    if (o.money) rows.push(`<li>💰 ${o.money} $</li>`);
    return rows.length ? `<ul>${rows.join('')}</ul>` : `<p class="info">${esc(tt('rien'))}</p>`;
  };
  function render() {
    const T = g.trade; if (!T) { ov.classList.remove('on'); return; }
    const S = g.S, bag = Object.keys(S.inv || {}).filter(id => S.inv[id] > 0 && ITEMS[id] && !ITEMS[id].tool && (T.mine.items[id] || 0) < S.inv[id]);
    box.innerHTML = `<h2>${esc(tt('titre', T.name))}</h2>
      <div class="tr-cols"><section><h3>${esc(tt('donnes'))} ${T.okMe ? '✅' : ''}</h3>${list(T.mine, true)}
        <label>💰 <input type="number" min="0" max="${S.money || 0}" step="1" value="${T.mine.money}" data-money> $</label></section>
      <section><h3>${esc(tt('recois'))} ${T.okThem ? '✅' : ''}</h3>${list(T.theirs, false)}</section></div>
      <h3>${esc(tt('sac'))}</h3><div class="tr-bag">${bag.map(id => `<button data-more="${id}">${name(id)} <small>${S.inv[id] - (T.mine.items[id] || 0)}</small></button>`).join('') || `<p class="info">${esc(tt('sacVide'))}</p>`}</div>
      <div class="tr-act"><button class="primaire" data-ok ${T.okMe ? 'disabled' : ''}>${esc(tt('valider'))}</button><button data-cancel>${esc(tt('annuler'))}</button></div>
      <p class="info">${esc(tt('aide'))}</p>`;
    ov.classList.add('on');
  }
  box.addEventListener('click', e => {
    const T = g.trade; if (!T) return; const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.more) setOffer(g, b.dataset.more, (T.mine.items[b.dataset.more] || 0) + 1);
    else if (b.dataset.less) setOffer(g, b.dataset.less, (T.mine.items[b.dataset.less] || 0) - 1);
    else if (b.hasAttribute('data-ok')) okTrade(g);
    else if (b.hasAttribute('data-cancel')) cancelTrade(g);
    render();
  });
  box.addEventListener('change', e => { if (e.target.hasAttribute('data-money')) { setOffer(g, '$', +e.target.value); render(); } });
  g.bus.on('trade', render);
  return { render };
}
