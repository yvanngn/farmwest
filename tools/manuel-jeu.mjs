// 04/12 (chantier 4, lot U5, accord de l'utilisateur : manuel dans le jeu) : docs/MANUEL.md → src/data/manuel.gen.js, lu par
// l'onglet ❓ Aide du menu. On garde le texte du manuel (une seule source) ; on retire ce qui n'est pas pour le joueur
// (mode god, notes de serveur, valeurs 💡). Mise en forme minimale : gras, listes, tableaux.
// Usage : node tools/manuel-jeu.mjs   (tests/completion.test.js vérifie que le fichier généré est à jour)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/chrome.mjs';

export function genManuelJeu(md) {
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '$1').replace(/\s*\(💡[^)]*\)/g, '').replace(/💡\s*/g, '');
  const secs = []; let cur = null;
  for (const l of md.split('\n')) {
    const h = /^## (\d+)\. (.+)$/.exec(l);
    if (h) { cur = { t: h[2].trim(), l: [] }; secs.push(cur); continue; }
    if (cur) cur.l.push(l);
  }
  const garde = secs.filter(s => !/mode god/i.test(s.t));
  const html = s => {
    const out = []; let liste = false, table = false;
    const ferme = () => { if (liste) out.push('</ul>'); if (table) out.push('</table>'); liste = table = false; };
    for (const raw of s.l) {
      const l = raw.trimEnd();
      if (!l.trim() || /^⚠️ Serveur/.test(l)) { ferme(); continue; }
      if (/^\|/.test(l)) { if (/^\|[-| ]+\|$/.test(l)) continue; if (!table) { ferme(); out.push('<table>'); table = true; } out.push('<tr>' + l.split('|').slice(1, -1).map(c => '<td>' + inl(c.trim()) + '</td>').join('') + '</tr>'); continue; }
      const li = /^\s*- (.+)$/.exec(l);
      if (li) { if (!liste) { ferme(); out.push('<ul>'); liste = true; } out.push('<li>' + inl(li[1]) + '</li>'); continue; }
      ferme(); out.push('<p>' + inl(l) + '</p>');
    }
    ferme(); return out.join('');
  };
  const data = garde.map(s => ({ t: s.t, h: html(s) }));
  return '// FICHIER GÉNÉRÉ par tools/manuel-jeu.mjs depuis docs/MANUEL.md : ne pas modifier à la main (onglet ❓ Aide du menu).\n'
    + 'export const MANUEL = ' + JSON.stringify(data, null, 0).replace(/\},\{/g, '},\n{') + ';\n';
}
if (import.meta.url === 'file://' + process.argv[1]) {
  writeFileSync(join(ROOT, 'src/data/manuel.gen.js'), genManuelJeu(readFileSync(join(ROOT, 'docs/MANUEL.md'), 'utf8')));
  console.log('écrit src/data/manuel.gen.js');
}
