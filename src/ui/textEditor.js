// 27/11 (soir, demande de l'utilisateur) : éditeur des textes du jeu, en mode god (l'équivalent du tableau Excel, mais dans le
// jeu et en direct). À gauche les personnages (et les autres textes), à droite leurs répliques ; « 📊 Résumé » compte les
// répliques de chacun pour voir ceux qui n'en ont pas assez. Enregistrer envoie au serveur : tous les joueurs voient le
// changement tout de suite. Téléphone : une colonne à la fois (liste → textes → retour).
import { registry, summary, label, applyText, PERSOS, ENOUGH, isNewText, checkable, newLines, newCount, markMine, validatedList, VALID_KEY } from '../systems/texts.js';
import { textHash } from '../core/hash.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function createTextEditor(g, { save, toast }) {
  const ov = document.createElement('div'); ov.id = 'ovTexts'; ov.className = 'overlay';
  ov.innerHTML = `<div class="te"><div class="te-top"><b>✏️ Textes du jeu</b><input id="teFind" type="search" placeholder="🔎 Chercher un mot…"><button id="teNew">🆕 À valider</button><button id="teSum">📊 Résumé</button><button id="teClose" aria-label="Fermer">✕</button></div>
    <div class="te-body"><nav id="teList"></nav><section id="teMain"></section></div></div>`;
  document.body.appendChild(ov);
  const $ = s => ov.querySelector(s), list = $('#teList'), main = $('#teMain');
  let group = null, find = '', dirty = new Map();   // clé → valeur en cours de frappe (pas encore enregistrée)
  const groups = () => { const seen = new Map(); for (const e of registry()) { if (!seen.has(e.group)) seen.set(e.group, { name: e.group, npc: e.npc, n: 0 }); seen.get(e.group).n++; } return [...seen.values()]; };
  const sum = () => new Map(summary().map(s => [s.name, s]));
  function renderList() {
    const S = sum();
    list.innerHTML = groups().map(G => { const s = S.get(G.name);
      const nw = newCount(e => e.group === G.name);
      return `<button data-g="${esc(G.name)}" class="${G.name === group ? 'on' : ''}">${G.npc ? '🧑' : '📄'} ${esc(G.name)}${s ? ` <small>${s.chat + s.story} répl.${s.low ? ' ⚠️' : ''}</small>` : ''}${nw ? ` <em class="te-nw">🆕 ${nw}</em>` : ''}</button>`; }).join('');
    $('#teNew').textContent = `🆕 À valider (${newCount()})`;
  }
  const val = e => dirty.has(e.key) ? dirty.get(e.key) : e.get();
  const changed = e => JSON.stringify(e.get()) !== e.base;
  function field(e) {
    const v = val(e), mod = changed(e) ? ' <i title="Modifié depuis la version du jeu">✳️ modifié</i>' : '', pend = dirty.has(e.key);
    const head = `<div class="te-lab">${esc(label(e))}${mod}</div>`;
    const btns = `<div class="te-btns"><button data-save="${esc(e.key)}" class="primaire" ${pend ? '' : 'disabled'}>💾 Enregistrer</button>${changed(e) ? `<button data-reset="${esc(e.key)}">↩️ Texte d’origine</button>` : ''}</div>`;
    const nw = t => checkable(e) && isNewText(t), okb = (t, i) => nw(t) ? `<button class="te-ok" data-ok="${esc(e.key)}" data-i="${i}" title="Je valide ce texte">✅</button>` : '';
    const all = newLines(e).length > 1 ? `<button class="te-okall" data-okall="${esc(e.key)}">✅ Tout valider (${newLines(e).length})</button>` : '';
    if (e.kind === 'str') return `<div class="te-f${pend ? ' pend' : ''}${nw(v) ? ' nouveau' : ''}">${head}<div class="te-line one">${nw(v) ? '<b class="te-new">🆕</b>' : '<span></span>'}<textarea data-k="${esc(e.key)}" rows="${Math.min(6, 1 + Math.ceil(v.length / 60))}">${esc(v)}</textarea>${okb(v, -1)}</div>${btns}</div>`;
    return `<div class="te-f${pend ? ' pend' : ''}${newLines(e).length ? ' nouveau' : ''}">${head}${v.map((t, i) => `<div class="te-line${nw(t) ? ' new' : ''}"><span>${nw(t) ? '<b class="te-new">🆕</b>' : i + 1}</span><textarea data-k="${esc(e.key)}" data-i="${i}" rows="${Math.min(6, 1 + Math.ceil(t.length / 60))}">${esc(t)}</textarea>${okb(t, i)}<button data-del="${esc(e.key)}" data-i="${i}" title="Supprimer">🗑️</button></div>`).join('')}
      <button data-add="${esc(e.key)}">＋ Ajouter une ligne</button>${all}${btns}</div>`;
  }
  function renderMain() {
    if (group === '📊') return renderSummary();
    if (group === '🆕') { const items = registry().filter(e => newLines(e).length);
      main.innerHTML = `<button class="te-back" data-back="1">◀ Liste</button><h3>🆕 Textes à valider (${newCount()})</h3><p class="info">Écrits par Claude, pas encore relus. Corrige si besoin et enregistre, puis ✅ pour valider (ou ✅ Tout valider).</p>`
        + (items.length ? items.map(e => `<small class="te-grp">${esc(e.group)}</small>` + field(e)).join('') : '<p class="info">🎉 Tout est validé.</p>'); return; }
    const f = find.trim().toLowerCase();
    const items = registry().filter(e => f ? JSON.stringify(val(e)).toLowerCase().includes(f) || e.group.toLowerCase().includes(f) : e.group === group);
    const PRIO = ['presentation', 'chat', 'attente', 'chatAway', 'story', 'topics', 'questions', 'react', 'traits', 'taste', 'name', 'title'], rk = e => { const i = e.path[0] === 'bio' ? 8.5 : PRIO.indexOf(e.path[2]); return i < 0 ? 50 : i; };
    items.sort((a, b) => rk(a) - rk(b));   // les répliques de tous les jours d'abord
    if (!items.length) { main.innerHTML = `<p class="info">${f ? 'Aucun texte ne contient ce mot.' : 'Choisis un personnage ou un groupe de textes.'}</p>`; return; }
    const s = sum().get(group);
    main.innerHTML = `<button class="te-back" data-back="1">◀ Liste</button><h3>${esc(f ? `« ${find} » (${items.length})` : group)}</h3>${s ? `<p class="info">${s.presentation ? '✅' : '⚠️'} présentation · ${s.chat} conversations · ${s.story} histoire · ${s.quest} questions · ${s.topics} sujets · bio ${s.bio}/10${s.low ? ` · ⚠️ moins de ${ENOUGH} répliques` : ''}</p>` : ''}`
      + items.map(e => (f ? `<small class="te-grp">${esc(e.group)}</small>` : '') + field(e)).join('');
  }
  function renderSummary() {
    const rows = summary().sort((a, b) => (a.chat + a.story) - (b.chat + b.story));
    main.innerHTML = `<button class="te-back" data-back="1">◀ Liste</button><h3>📊 Répliques par personnage</h3><p class="info">Trié du moins au plus fourni. ⚠️ = moins de ${ENOUGH} conversations et histoires : il risque vite de n’avoir plus rien à dire (chaque réplique n’est dite qu’une fois).</p>
      <div class="te-sum"><table><thead><tr><th>Personnage</th><th>Présent.</th><th>Conv.</th><th>Histoire</th><th>Quest.</th><th>Sujets</th><th>Bio</th><th>Total</th></tr></thead><tbody>`
      + rows.map(r => `<tr class="${r.low ? 'low' : ''}" data-g="${esc(r.name)}"><td>${r.low ? '⚠️ ' : ''}${esc(r.name)}</td><td>${r.presentation ? '✅' : '—'}</td><td>${r.chat}</td><td>${r.story}</td><td>${r.quest}</td><td>${r.topics}</td><td>${r.bio}/10</td><td>${r.total}</td></tr>`).join('') + '</tbody></table></div>';
  }
  const render = () => { renderList(); renderMain(); ov.classList.toggle('detail', !!group || !!find); };
  const entry = k => registry().find(e => e.key === k);
  ov.addEventListener('input', e => {
    const t = e.target; if (t.id === 'teFind') { find = t.value; renderMain(); ov.classList.toggle('detail', !!group || !!find); return; }
    const k = t.dataset.k; if (!k) return; const E = entry(k);
    if (E.kind === 'str') dirty.set(k, t.value); else { const a = val(E).slice(); a[+t.dataset.i] = t.value; dirty.set(k, a); }
    const f = t.closest('.te-f'); f.classList.add('pend'); f.querySelector('[data-save]').disabled = false;
  });
  ov.addEventListener('click', async e => {
    const b = e.target.closest('button, tr[data-g]'); if (!b) return; const d = b.dataset;
    if (b.id === 'teClose') { if (dirty.size && !confirm('Des textes ne sont pas enregistrés. Fermer quand même ?')) return; dirty.clear(); ov.classList.remove('on'); return; }
    if (b.id === 'teNew') { group = '🆕'; find = ''; $('#teFind').value = ''; render(); return; }
    if (d.ok != null || d.okall) { const E = entry(d.ok || d.okall), lines = d.okall ? newLines(E) : [d.i === '-1' ? E.get() : E.get()[+d.i]];
      markMine(lines); try { await save(VALID_KEY, validatedList()); toast(`✅ ${lines.length > 1 ? lines.length + ' textes validés' : 'Texte validé'}`); } catch (err) { toast('⚠️ ' + (err.message || 'Échec')); } render(); return; }
    if (b.id === 'teSum') { group = '📊'; find = ''; $('#teFind').value = ''; render(); return; }
    if (d.back) { group = null; find = ''; $('#teFind').value = ''; render(); return; }
    if (d.g) { group = d.g; find = ''; $('#teFind').value = ''; render(); main.scrollTop = 0; return; }
    if (d.add) { const E = entry(d.add), a = val(E).slice(); a.push(''); dirty.set(d.add, a); renderMain(); const last = main.querySelectorAll(`textarea[data-k="${CSS.escape(d.add)}"]`); last[last.length - 1]?.focus(); return; }
    if (d.del) { const E = entry(d.del), a = val(E).slice(); a.splice(+d.i, 1); dirty.set(d.del, a); renderMain(); return; }
    if (d.save || d.reset) {
      const k = d.save || d.reset, E = entry(k), v = d.reset ? null : E.kind === 'list' ? val(E).map(x => x.trim()).filter(Boolean) : val(E);
      if (d.reset && !confirm('Revenir au texte d’origine ?')) return;
      b.disabled = true;
      try { await save(k, v); applyText(k, v, g.npcs); if (!d.reset) markMine(v); dirty.delete(k); toast(d.reset ? '↩️ Texte d’origine remis' : '💾 Enregistré : tout le monde le voit déjà'); }
      catch (err) { toast('⚠️ ' + (err.message || 'Échec de l’enregistrement')); b.disabled = false; return; }
      render();
    }
  });
  g.bus.on('texts', k => { if (ov.classList.contains('on') && !(k && dirty.has(k)) && !ov.contains(document.activeElement && document.activeElement.tagName === 'TEXTAREA' ? document.activeElement : null)) render(); });
  return { open() { group = group || (PERSOS[0] && PERSOS[0].name); render(); ov.classList.add('on'); }, isOpen: () => ov.classList.contains('on') };
}
