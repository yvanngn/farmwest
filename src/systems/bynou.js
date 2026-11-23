// 23/11 (demande de l'utilisateur) : Bynou, le petit chat de la famille d'Ed (Ed, Suzie, Jade). Il traîne devant la maison
// à étages du quartier le jour, et rentre le soir. On peut le caresser. Logique pure (position selon l'heure, sans hasard).
export const BYNOU_HOME = { scene: 'quartier', x: 36.4, y: 17.2 };
export function bynouPos(S, now = 0) {
  if (S.minute < 420 || S.minute >= 1260) return null;           // 💡 dehors de 7 h à 21 h
  const t = (S.minute % 60) / 60, dx = Math.sin(t * Math.PI * 2) * 1.6;   // il fait les cent pas devant la maison
  return { scene: BYNOU_HOME.scene, x: BYNOU_HOME.x + dx, y: BYNOU_HOME.y, moving: Math.abs(Math.cos(t * Math.PI * 2)) > .3, f: Math.cos(t * Math.PI * 2) < 0 };
}
export function bynouAt(S, x, y) { const p = bynouPos(S); return !!p && p.scene === (S.scene || 'farm') && Math.floor(p.x) === x && Math.floor(p.y) === y; }
export const BYNOU_LINES = ['🐈 Bynou ronronne et se frotte contre tes jambes.', '🐈 Bynou s’étire, puis te regarde d’un air important.', '🐈 Bynou miaule. Il a l’air d’attendre une caresse de plus.'];
export function petBynou(g) {
  g.bus.emit('sfx', 'meow');
  g.bus.emit('toast', BYNOU_LINES[(g.S.minute / 7 | 0) % 3]);
  return 'bynou';
}
