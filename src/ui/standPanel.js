import { AIDE } from '../data/aide.js';
// 19/11 : l'étal (façon Hay Day), sur la place du panneau.
// 22/11 (demande de l'utilisateur) : disposition Hay Day — à gauche les objets du sac, à droite les étalages (une caisse
// par lot, une caisse vide « + » tant qu'il reste de la place). Toucher un objet puis une caisse vide ouvre le réglage
// (quantité, prix). Deux onglets : « Mes ventes » (mon étal, ventes du jour qui seront payées la nuit) et « Les habitants
// vendent » (les offres des autres).
import { ITEMS } from '../data/items.js';
import { invOrder } from '../systems/inventory.js';
import { sellable } from '../systems/economy.js';
import { iconHTML } from './icons.js';
import { stand, used, standCap, priceRange, listItem, unlist, ensureOffers, buyOffer, pendingTotal, waitLabel, leftLabel, STACK, coursOf, fairPrice, trend, priceTip, auctionNow, answerAuction, ensureMarket } from '../systems/stand.js';
import { ETAL_TEXTS as TX, fill } from '../data/etaltexts.js';
const raw = (S, id) => ITEMS[id].p * coursOf(S, id);   // 01/12 : juste prix du jour (cours), base du réglage du prix

export const SHELVES = 15;   // 01/12 : jusqu'à 15 étagères avec la réputation   // (25/11 : une caisse de plus au niveau 6)   // caisses affichées au plus (les lots en vente + une vide s'il reste de la place)
export function createStandPanel(g, audio) {
  const ov = document.createElement('div');
  ov.id = 'ovStand'; ov.className = 'overlay';
  ov.innerHTML = '<div class="panel box sell-panel etal-panel"><div class="row" style="justify-content:space-between;margin:0"><h2>🧺 L’étal</h2><button id="standClose" aria-label="Fermer">✕</button></div>'
    + '<div class="tabs etal-tabs"><button data-tab="moi" class="on">🧺 Mes ventes</button><button data-tab="eux">🛒 Les habitants vendent</button></div><div id="standBody"></div></div>';
  document.body.appendChild(ov);
  const body = ov.querySelector('#standBody'), tabs = ov.querySelector('.etal-tabs');
  let tab = 'moi', sel = null, n = 1, pu = 0, picking = false;   // prix à l'unité réglable (façon Hay Day)
  ov.querySelector('#standClose').onclick = () => { audio.play('ui'); ov.classList.remove('on'); };
  tabs.onclick = e => { const b = e.target.closest('button'); if (!b) return; audio.play('ui'); tab = b.dataset.tab; tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); render(); };
  const tuto = S => S.quests && S.quests.etal && S.quests.etal.met && !S.quests.etal.fin && !stand(S).lots.length && !(stand(S).log || []).length;
  // 01/12 (demande de l'utilisateur) : comme dans Hay Day. D'abord les étagères ; on touche une étagère vide, et un second
  // écran s'ouvre : à gauche la liste des produits du sac, à droite le réglage (quantité, prix, mise en vente).
  function mine() {
    const S = g.S, st = stand(S), free = standCap(S) - used(S), ids = invOrder(S).filter(sellable);
    if (sel && !(S.inv[sel] > 0)) sel = null;
    if (picking && free <= 0) picking = false;
    const max = sel ? Math.max(1, Math.min(STACK, S.inv[sel])) : 1; n = Math.min(Math.max(1, n), max);
    const hint = tuto(S);
    const pend = st.pending || [], tot = pendingTotal(S);
    const sold = pend.length ? `<h3>Vendu aujourd’hui · <b class="etal-tot">${tot} $</b></h3><p class="info">Franck, le coursier de nuit, t’apportera cet argent pendant la nuit.</p><ul class="sell-log">${pend.slice(-8).reverse().map(x => `<li>${x.who} : ${x.n} × ${ITEMS[x.id]?.n || x.id} → ${x.v} $</li>`).join('')}</ul>` : '';
    if (picking) {
      const rows = ids.map(id => `<button data-sel="${id}" class="etal-ligne${sel === id ? ' on' : ''}${hint && id === 'wood' && !sel ? ' tuto' : ''}">${iconHTML(id)}<span>${ITEMS[id].n}</span><small>×${S.inv[id]}</small></button>`).join('');
      let form = '<p class="info etal-vide">← Choisis un produit dans la liste.</p>';
      if (sel) { const [lo, hi] = priceRange(sel, S); if (!pu) pu = fairPrice(S, sel); const tr = trend(S, sel), arrow = tr === 'haut' ? '↑' : tr === 'bas' ? '↓' : '＝'; pu = Math.max(lo, Math.min(hi, pu));
        form = `<div class="st-form"><b>${iconHTML(sel)} ${ITEMS[sel].n}</b><small class="st-cours ${tr}">${arrow} ${tr === 'haut' ? TX.coursHaut : tr === 'bas' ? TX.coursBas : TX.coursJuste} : ${fairPrice(S, sel)} $</small><div class="st-prix"><span>Quantité</span><button data-q="-1">−</button><b class="st-n">${n}</b><button data-q="1">+</button></div>
      <div class="st-prix"><span>Prix</span><button data-p="-1">−</button><input type="range" min="${lo}" max="${hi}" value="${pu}" data-range><button data-p="1">+</button><b>${pu} $</b> / u</div>
      <div class="st-total">Total : <b>${pu * n} $</b> · <span class="st-wait">⏳ vendu ${waitLabel(pu / raw(S, sel))}</span></div><p class="info st-tip">${priceTip(pu / raw(S, sel))}</p>
      <div class="row" style="justify-content:flex-end;margin:0"><button data-cancel>Annuler</button><button data-list class="primaire${hint ? ' tuto' : ''}" ${free > 0 ? '' : 'disabled'}>Mettre en vente</button></div></div>`; }
      return `<p class="info">${hint ? AIDE.standHint : AIDE.standInfo}</p>
      <div class="etal-grille"><div class="etal-sac"><h3>Produits <small>de ton sac</small></h3><div class="etal-liste">${rows || '<p class="info">Rien à vendre dans ton sac.</p>'}</div></div>
      <div class="etal-etals"><h3>Étagère libre <small>${free} place${free > 1 ? 's' : ''}</small></h3>${form}${sel ? '' : '<div class="row" style="justify-content:flex-end;margin:6px 0 0"><button data-cancel>← Retour aux étagères</button></div>'}</div></div>`;
    }
    const crates = st.lots.slice(0, SHELVES).map((l, i) => { const a = auctionNow(S, l);   // 01/12 : acheteur intéressé, enchère en cours
      const extra = a ? (a.done ? `<small class="enchere">${fill(TX.enchereOffre, a)}</small><span class="row" style="margin:0"><button data-oui="${i}" class="mini primaire">${TX.accepter}</button><button data-non="${i}" class="mini">${TX.refuser}</button></span>` : `<small class="enchere">${fill(TX.enchereEnCours, a)}</small>`)
        : `<small>${l.dem != null ? '📌 ' : ''}${fill(TX.interesse, { who: l.who || '…' })}</small><button data-un="${i}" class="mini">Retirer</button>`;
      return `<div class="caisse pleine"><span class="caisse-ic">${iconHTML(l.id)}</span><b>${l.n} × ${ITEMS[l.id].n}</b><small>${l.price} $${a ? '' : ' · ⏳ ' + leftLabel(S, l)}</small>${extra}</div>`; });
    if (free > 0 && crates.length < SHELVES) crates.push(`<button class="caisse vide prete${hint ? ' tuto' : ''}" data-open><span>＋</span><small>Étagère libre : toucher pour vendre</small></button>`);
    return `<p class="info">${hint ? AIDE.standHint : AIDE.standInfo}</p>
      <div class="etal-etals"><h3>Tes étagères <small>${used(S)} / ${standCap(S)}</small></h3><div class="etal-caisses">${crates.join('')}</div></div>
      ${sold}`;
  }
  function theirs() {
    const S = g.S, offers = ensureOffers(g);
    const off = offers.map((o, i) => `<div class="caisse pleine eux"><span class="caisse-ic">${iconHTML(o.id)}</span><b>${o.n} × ${ITEMS[o.id].n}</b><small>${o.who} · ${o.price} $</small><button data-buy="${i}" class="mini" ${S.money >= o.price ? '' : 'disabled'}>Acheter</button></div>`).join('');
    return `<p class="info">Les habitants mettent aussi des choses en vente. C’est souvent cher, mais ça dépanne.</p>
      <div class="etal-caisses eux">${off || '<p class="info">Plus rien aujourd’hui. Repasse demain.</p>'}</div>`;
  }
  function render() { body.innerHTML = tab === 'moi' ? mine() : theirs(); }
  body.addEventListener('input', e => { if (e.target.dataset.range != null) { pu = +e.target.value; const b = e.target.parentElement.querySelector('b:last-of-type'); if (b) b.textContent = pu + ' $'; const t = body.querySelector('.st-total b'); if (t) t.textContent = pu * n + ' $'; const w = body.querySelector('.st-wait'); if (w && sel) w.textContent = '⏳ vendu ' + waitLabel(pu / raw(g.S, sel)); const tp = body.querySelector('.st-tip'); if (tp && sel) tp.textContent = priceTip(pu / raw(g.S, sel)); } });
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; audio.play('ui');
    if (d.open != null) { picking = true; sel = null; n = 1; pu = 0; }
    else if (d.sel) { sel = d.sel; n = 1; pu = 0; }
    else if (d.cancel != null) { if (sel) { sel = null; n = 1; pu = 0; } else picking = false; }
    else if (d.p) pu += +d.p;
    else if (d.q) n += +d.q;
    else if (d.list != null) { if (listItem(g, sel, n, pu / raw(g.S, sel))) { n = 1; sel = null; picking = false; } }
    else if (d.un) unlist(g, +d.un);
    else if (d.oui) answerAuction(g, +d.oui, true);
    else if (d.non) answerAuction(g, +d.non, false);
    else if (d.buy) buyOffer(g, +d.buy);
    render();
  });
  return { open() { ensureMarket(g); ov.classList.add('on'); render(); }, isOpen: () => ov.classList.contains('on') };
}
