// 27/11 (lot 3 du patch 0.3.0, [8], demande de l'utilisateur) : statistiques du joueur (menu → 📊 Statistiques).
// Tout est gardé dans S.stats ; chaque compteur avance par bump() (qui émet aussi « stat » sur le bus). Ce que le jeu garde
// déjà ailleurs n'est pas recompté : poissons (S.fishLog), objets du musée (S.museum), jours passés (la date). Logique pure.
export const defaultStats = () => ({ playMs: 0, dist: 0, harvest: {}, wood: 0, stone: 0, crafted: {}, monsters: 0, earned: 0, spent: 0, ballWin: 0, ballLose: 0, nights: 0, demandes: 0, baies: 0 });   // 24/12 : baies cueillies (lettre 3 du Maire)   // 03/12 : demandes remplies (panneau, habitants)
export const stats = S => (S.stats = { ...defaultStats(), ...(S.stats || {}) });
export function bump(g, k, n = 1, sub) {
  const T = stats(g.S);
  if (sub != null) { T[k] = { ...(T[k] || {}) }; T[k][sub] = (T[k][sub] || 0) + n; } else T[k] = (T[k] || 0) + n;
  g.bus.emit('stat', { k, n, sub });
}
// Appelé par la boucle du jeu (temps réel de jeu, pas pendant les pauses) : temps de jeu et argent gagné / dépensé
// (comparé à la dernière fois : on attrape ainsi toutes les recettes et toutes les dépenses, d'où qu'elles viennent).
export function statsTick(g, dtMs) {
  const S = g.S, T = stats(S); T.playMs += dtMs;
  if (g.lastMoney != null && S.money !== g.lastMoney) { const d = S.money - g.lastMoney; if (d > 0) T.earned += d; else T.spent -= d; }
  g.lastMoney = S.money;
}
// Lignes affichées (libellé, valeur), dans l'ordre demandé par l'utilisateur.
export function statLines(S, { ITEMS = {}, FISH = {}, museumCount = 0, recipeName = id => id } = {}) {
  const T = stats(S), name = id => (ITEMS[id] ? ITEMS[id].i + ' ' + ITEMS[id].n : id), h = Math.floor(T.playMs / 3600000), m = Math.floor(T.playMs / 60000) % 60;
  const days = ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
  const list = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1]);
  return [
    ['⏱️ Temps de jeu', `${h} h ${String(m).padStart(2, '0')}`],
    ['🌾 Récoltes', list(T.harvest).map(([id, n]) => `${name(id)} ×${n}`).join(' · ') || '—'],
    ['🏛️ Objets du musée trouvés', `${museumCount} / 40`],
    ['🪵 Bois ramassé', T.wood], ['🪨 Pierre ramassée', T.stone],
    ['🛠️ Fabriqué', list(T.crafted).map(([id, n]) => `${recipeName(id)} ×${n}`).join(' · ') || '—'],
    ['🐟 Poissons pêchés', list(Object.fromEntries(Object.entries(S.fishLog || {}).map(([id, f]) => [id, f.n || 0]))).map(([id, n]) => `${FISH[id] ? FISH[id].i + ' ' + FISH[id].n : id} ×${n}`).join(' · ') || '—'],
    ['👣 Distance parcourue', `${(T.dist / 1000).toFixed(2).replace('.', ',')} km`],
    ['👾 Monstres battus', T.monsters],
    ['💰 Argent gagné', `${T.earned} $`], ['💸 Argent dépensé', `${T.spent} $`],
    ['📅 Jours passés', days],
    ['⚽ Farm Ball', `${T.ballWin} gagné${T.ballWin > 1 ? 's' : ''} · ${T.ballLose} perdu${T.ballLose > 1 ? 's' : ''}`],
    ['🌙 Nuits dormies', T.nights]
  ];
}
