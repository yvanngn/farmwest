// 05/12 (demande de l'utilisateur) : l'XP et les passages de niveau ne passent plus par la bulle d'info du bas (elle cachait
// les autres messages) : ils s'affichent à part, en petit, juste sous la barre d'XP (en haut à droite), et s'effacent seuls.
// Le passage de niveau y est plus gros, en doré. Tout reste noté dans le journal (journal.js écoute « xpinfo »).
export function createXpFeed(g) {
  const box = document.createElement('div'); box.id = 'xpFeed'; document.body.appendChild(box);
  const place = () => { const r = document.getElementById('hXpRow'); if (!r || r.hidden) { box.style.top = ''; box.style.right = ''; return; }
    const b = r.getBoundingClientRect(); box.style.top = Math.round(b.bottom + 4) + 'px'; box.style.right = Math.round(window.innerWidth - b.right) + 'px'; };
  // 13/12 (l'utilisateur : « 3 ou 4 notifications d'un coup à droite sans savoir ce qui a été dit ») : une seule ligne à la fois,
  // dans l'ordre, chacune le temps d'être lue (3 s, 4,5 s pour un niveau) ; « (+n) » dit combien attendent derrière.
  const file = []; let occupe = false;
  // 18/12 (l'utilisateur : « on est bombardé d'informations ») : une seule chose à la fois à l'écran : l'XP attend que le dialogue
  // et la bulle d'info soient partis ; les gains d'XP qui attendent se regroupent en un seul « +n XP ».
  const autreChose = () => { const d = document.getElementById('dlg'), t = document.getElementById('toast'); return (d && d.classList.contains('on')) || (t && t.style.display === 'block'); };
  const suivant = () => {
    if (file.length && autreChose()) { occupe = true; setTimeout(suivant, 400); return; }
    const e = file.shift(); if (!e) { occupe = false; return; } occupe = true;
    place(); box.textContent = ''; const d = document.createElement('div'); d.className = 'xpLine' + (e.big ? ' big' : '');
    d.textContent = e.text + (file.length ? '  (+' + file.length + ')' : ''); box.appendChild(d);
    const ms = e.big ? 4500 : 3000; setTimeout(() => d.classList.add('out'), ms - 400); setTimeout(() => { d.remove(); suivant(); }, ms);
  };
  g.bus.on('xpinfo', e => {
    const { text, big } = typeof e === 'string' ? { text: e } : e; if (!text) return;
    const m = /^⭐ \+(\d+) XP/.exec(text), der = file[file.length - 1], md = der && !der.big && /^⭐ \+(\d+) XP/.exec(der.text);
    if (m && md && !big) der.text = der.text.replace(/^⭐ \+\d+ XP/, '⭐ +' + (+md[1] + +m[1]) + ' XP');
    else if (file.length < 8) file.push({ text, big }); if (!occupe) suivant();
  });
}
