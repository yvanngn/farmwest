// 19/11 : l'étal (façon Hay Day), sur la place du panneau.
// 22/11 (demande de l'utilisateur) : disposition Hay Day — à gauche les objets du sac, à droite les étalages (une caisse
// par lot, une caisse vide « + » tant qu'il reste de la place). Toucher un objet puis une caisse vide ouvre le réglage
// (quantité, prix). Deux onglets : « Mes ventes » (mon étal, ventes du jour qui seront payées la nuit) et « Les habitants
// vendent » (les offres des autres).
import { ITEMS } from '../data/items.js';
import { invOrder } from '../systems/inventory.js';
import { sellable } from '../systems/economy.js';
import { iconHTML } from './icons.js';
import { stand, used, standCap, priceRange, listItem, unlist, ensureOffers, buyOffer, pendingTotal, waitLabel, leftLabel } from '../systems/stand.js';

export const SHELVES = 7;   // (25/11 : une caisse de plus au niveau 6)   // caisses affichées au plus (les lots en vente + une vide s'il reste de la place)
export function createStandPanel(g, audio) {
  const ov = document.createElement('div');
  ov.id = 'ovStand'; ov.className = 'overlay';
  ov.innerHTML = '<div class="panel box sell-panel etal-panel"><div class="row" style="justify-content:space-between;margin:0"><h2>🧺 L’étal</h2><button id="standClose" aria-label="Fermer">✕</button></div>'
    + '<div class="tabs etal-tabs"><button data-tab="moi" class="on">🧺 Mes ventes</button><button data-tab="eux">🛒 Les habitants vendent</button></div><div id="standBody"></div></div>';
  document.body.appendChild(ov);
  const body = ov.querySelector('#standBody'), tabs = ov.querySelector('.etal-tabs');
  let tab = 'moi', sel = null, n = 1, pu = 0, formFor = '';   // prix à l'unité réglable (façon Hay Day)
  ov.querySelector('#standClose').onclick = () => { audio.play('ui'); ov.classList.remove('on'); };
  tabs.onclick = e => { const b = e.target.closest('button'); if (!b) return; audio.play('ui'); tab = b.dataset.tab; tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); render(); };
  const tuto = S => S.quests && S.quests.etal && S.quests.etal.met && !S.quests.etal.fin && !stand(S).lots.length && !(stand(S).log || []).length;
  function mine() {
    const S = g.S, st = stand(S), free = standCap(S) - used(S), ids = invOrder(S).filter(sellable);
    if (sel && !(S.inv[sel] > 0)) sel = null;
    const max = sel ? Math.max(1, Math.min(free, S.inv[sel])) : 1; n = Math.min(Math.max(1, n), max);
    const hint = tuto(S);
    const pick = ids.map(id => `<button data-sel="${id}" class="etal-it${sel === id ? ' on' : ''}${hint && id === 'wood' && !sel ? ' tuto' : ''}" title="${ITEMS[id].n}">${iconHTML(id)}<small>×${S.inv[id]}</small></button>`).join('');
    const crates = st.lots.slice(0, SHELVES).map((l, i) => `<div class="caisse pleine"><span class="caisse-ic">${iconHTML(l.id)}</span><b>${l.n} × ${ITEMS[l.id].n}</b><small>${l.price} $ · ⏳ ${leftLabel(S, l)}</small><button data-un="${i}" class="mini">Retirer</button></div>`);
    if (free > 0 && crates.length < SHELVES) crates.push(`<button class="caisse vide${sel ? ' prete' : ''}${hint && sel ? ' tuto' : ''}" data-form>${sel ? iconHTML(sel) + '<small>Poser ici</small>' : '<span>＋</span><small>Choisis un objet à gauche</small>'}</button>`);
    let form = '';
    if (sel && formFor === sel) { const [lo, hi] = priceRange(sel); if (!pu) pu = ITEMS[sel].p; pu = Math.max(lo, Math.min(hi, pu));
      form = `<div class="st-form"><b>${iconHTML(sel)} ${ITEMS[sel].n}</b><div class="st-prix"><span>Quantité</span><button data-q="-1">−</button><b class="st-n">${n}</b><button data-q="1">+</button></div>
      <div class="st-prix"><span>Prix</span><button data-p="-1">−</button><input type="range" min="${lo}" max="${hi}" value="${pu}" data-range><button data-p="1">+</button><b>${pu} $</b> / u</div>
      <div class="st-total">Total : <b>${pu * n} $</b> · <span class="st-wait">⏳ vendu ${waitLabel(pu / ITEMS[sel].p)}</span></div>
      <div class="row" style="justify-content:flex-end;margin:0"><button data-cancel>Annuler</button><button data-list class="primaire${hint ? ' tuto' : ''}" ${free > 0 ? '' : 'disabled'}>Mettre en vente</button></div></div>`; }
    const pend = st.pending || [], tot = pendingTotal(S);
    const sold = pend.length ? `<h3>Vendu aujourd’hui · <b class="etal-tot">${tot} $</b></h3><p class="info">Franck, le coursier de nuit, t’apportera cet argent pendant la nuit.</p><ul class="sell-log">${pend.slice(-8).reverse().map(x => `<li>${x.who} : ${x.n} × ${ITEMS[x.id]?.n || x.id} → ${x.v} $</li>`).join('')}</ul>` : '';
    return `<p class="info">${hint ? '👉 Choisis ton bois à gauche, puis touche la caisse vide pour le poser.' : 'Tout finit par se vendre : pas cher, ça part vite et la caisse se libère ; cher, il faut patienter, mais ça rapporte plus. L’argent arrive la nuit, avec Franck.'}</p>
      <div class="etal-grille"><div class="etal-sac"><h3>Ton sac</h3><div class="etal-objets">${pick || '<p class="info">Rien à vendre dans ton sac.</p>'}</div></div>
      <div class="etal-etals"><h3>Tes étalages <small>${used(S)} / ${standCap(S)}</small></h3><div class="etal-caisses">${crates.join('')}</div></div></div>
      ${form}${sold}`;
  }
  function theirs() {
    const S = g.S, offers = ensureOffers(g);
    const off = offers.map((o, i) => `<div class="caisse pleine eux"><span class="caisse-ic">${iconHTML(o.id)}</span><b>${o.n} × ${ITEMS[o.id].n}</b><small>${o.who} · ${o.price} $</small><button data-buy="${i}" class="mini" ${S.money >= o.price ? '' : 'disabled'}>Acheter</button></div>`).join('');
    return `<p class="info">Les habitants mettent aussi des choses en vente. C’est souvent cher, mais ça dépanne.</p>
      <div class="etal-caisses eux">${off || '<p class="info">Plus rien aujourd’hui. Repasse demain.</p>'}</div>`;
  }
  function render() { body.innerHTML = tab === 'moi' ? mine() : theirs(); }
  body.addEventListener('input', e => { if (e.target.dataset.range != null) { pu = +e.target.value; const b = e.target.parentElement.querySelector('b:last-of-type'); if (b) b.textContent = pu + ' $'; const t = body.querySelector('.st-total b'); if (t) t.textContent = pu * n + ' $'; const w = body.querySelector('.st-wait'); if (w && sel) w.textContent = '⏳ vendu ' + waitLabel(pu / ITEMS[sel].p); } });
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; audio.play('ui');
    if (d.sel) { sel = d.sel; n = 1; pu = 0; formFor = ''; }
    else if (d.form != null) { if (sel) formFor = sel; }
    else if (d.cancel != null) { formFor = ''; }
    else if (d.p) pu += +d.p;
    else if (d.q) n += +d.q;
    else if (d.list != null) { if (listItem(g, sel, n, pu / ITEMS[sel].p)) { n = 1; formFor = ''; sel = null; } }
    else if (d.un) unlist(g, +d.un);
    else if (d.buy) buyOffer(g, +d.buy);
    render();
  });
  return { open() { ov.classList.add('on'); render(); }, isOpen: () => ov.classList.contains('on') };
}
