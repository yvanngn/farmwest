// 02/12 (patch 0.5.0) : la mairie — registre de la ville, permis, salle des fêtes (concours), grands projets.
import { ITEMS } from '../data/items.js';
import { MAIRIE_TEXTS as TX } from '../data/mairietexts.js';
import { iconHTML } from './icons.js';
import { mairie, concours, deposit, PROJETS, projetLeft, projetDone, giveProjet, records } from '../systems/mairie.js';
import { catOf } from '../systems/collection.js';
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function createMairiePanel(g, audio) {
  const ov = document.createElement('div'); ov.id = 'ovMairie'; ov.className = 'overlay';
  ov.innerHTML = `<div class="panel box"><div class="row" style="justify-content:space-between;margin:0"><h2>${esc(TX.titre)}</h2><button id="mrClose" aria-label="Fermer">✕</button></div><div id="mrTabs" class="tabs"></div><div id="mrBody"></div></div>`;
  document.body.appendChild(ov);
  const body = ov.querySelector('#mrBody'), tabsEl = ov.querySelector('#mrTabs'); let tab = 'registre';
  ov.querySelector('#mrClose').onclick = () => { audio.play('ui'); ov.classList.remove('on'); };
  const views = {
    registre() {
      const S = g.S, r = records(S), an = S.year || 1;
      return `<p class="info">${esc(TX.histoire)}</p><p>${esc(fill(TX.plaque, { nom: S.name, an }))}</p><h3>${esc(TX.records)}</h3><ul>`
        + [fill(TX.recVente, { v: r.vente }), fill(TX.recCollection, { n: r.collection }), fill(TX.recRecolte, { n: r.recolte }), fill(TX.recMonstres, { n: r.monstres }), fill(TX.recGagne, { v: r.gagne }), fill(TX.rubans, { n: r.rubans }), fill(TX.projetsFaits, { n: r.projets })].map(t => `<li>${esc(t)}</li>`).join('') + '</ul>';
    },
    permis() { return `<p class="info">${esc(TX.permisInfo)}</p>`; },
    fetes() {
      const S = g.S, C = concours(g), nom = TX.concours[C.cat];
      const cands = Object.keys(S.inv).filter(id => S.inv[id] > 0 && ITEMS[id] && catOf(id) === C.cat).sort((a, b) => ITEMS[b].p - ITEMS[a].p).slice(0, 12);
      return `<h3>${esc(fill(TX.concoursTitre, { nom }))}</h3><p class="info">${esc(TX.concoursInfo)}</p><p>${esc(fill(TX.concoursPrix, { v: Math.max(C.score, C.rivalScore) * 3 }))}</p>`
        + (C.rival ? `<p>${iconHTML(C.rival)} ${esc(fill(TX.concoursRival, { who: C.rivalWho, objet: ITEMS[C.rival].n }))}</p>` : '')
        + `<p>${C.mine ? iconHTML(C.mine) + ' ' + esc(fill(TX.concoursToi, { objet: ITEMS[C.mine].n })) : esc(TX.concoursRien)}</p>`
        + '<div class="grid">' + cands.map(id => `<div class="card"><div class="t">${iconHTML(id)} ${esc(ITEMS[id].n)} <small>${ITEMS[id].p} $</small></div><button data-dep="${id}" class="mini primaire">${esc(TX.concoursDeposer)}</button></div>`).join('') + '</div>';
    },
    projets() {
      const S = g.S;
      return `<p class="info">${esc(TX.projetInfo)}</p>` + PROJETS.map(p => { const done = projetDone(S, p.id), left = projetLeft(S, p);
        return `<div class="card" style="margin:6px 0"><div class="t"><b>${esc(TX.projets[p.id])}</b> ${done ? esc(TX.projetFait) : '· ' + p.reward + ' $'}</div>`
          + (done ? '' : Object.entries(p.need).map(([id, n]) => `<div class="row" style="margin:2px 0">${iconHTML(id)} ${esc(ITEMS[id].n)} : ${n - left[id]} / ${n} ${left[id] && (S.inv[id] || 0) > 0 ? `<button data-pj="${p.id}" data-it="${id}" class="mini">${esc(TX.projetDonner)} ${Math.min(left[id], S.inv[id])}</button>` : ''}</div>`).join('')) + '</div>'; }).join('');
    }
  };
  function render() {
    tabsEl.innerHTML = Object.keys(views).map(k => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${esc(TX.onglets[k])}</button>`).join('');
    body.innerHTML = views[tab]();
  }
  ov.addEventListener('click', e => {
    const b = e.target instanceof Element && e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tab) { tab = d.tab; audio.play('ui'); render(); }
    else if (d.dep) { deposit(g, d.dep); render(); }
    else if (d.pj) { giveProjet(g, d.pj, d.it, 1e9); render(); }
  });
  return { open() { mairie(g.S); ov.classList.add('on'); render(); } };
}
