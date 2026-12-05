// 05/12 (demande de l'utilisateur) : l'XP et les passages de niveau ne passent plus par la bulle d'info du bas (elle cachait
// les autres messages) : ils s'affichent à part, en petit, juste sous la barre d'XP (en haut à droite), et s'effacent seuls.
// Le passage de niveau y est plus gros, en doré. Tout reste noté dans le journal (journal.js écoute « xpinfo »).
export function createXpFeed(g) {
  const box = document.createElement('div'); box.id = 'xpFeed'; document.body.appendChild(box);
  const place = () => { const r = document.getElementById('hXpRow'); if (!r || r.hidden) { box.style.top = ''; box.style.right = ''; return; }
    const b = r.getBoundingClientRect(); box.style.top = Math.round(b.bottom + 4) + 'px'; box.style.right = Math.round(window.innerWidth - b.right) + 'px'; };
  g.bus.on('xpinfo', e => {
    const { text, big } = typeof e === 'string' ? { text: e } : e; if (!text) return;
    place(); const d = document.createElement('div'); d.className = 'xpLine' + (big ? ' big' : ''); d.textContent = text; box.appendChild(d);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => d.classList.add('out'), big ? 3200 : 2200); setTimeout(() => d.remove(), big ? 3700 : 2700);
  });
}
