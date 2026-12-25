// 23/12 : relevé des messages et fenêtres visibles, et de leurs recouvrements (tools/superpositions.mjs, tools/robot.mjs)
// le relevé, exécuté dans la page : les messages et fenêtres visibles, avec leur cadre
export const RELEVE = `(()=>{
  const SEL = ['#toast','#dlg','#hearts','#coffret','#xpFeed','#majDispo','#homePanel','#repairPanel','#parcGame','#kbBar','#ovNight','#fadeNoir','#guideMain'];
  const vu = el => { if (!el || el.hidden) return false; const c = getComputedStyle(el); if (c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05) return false; const r = el.getBoundingClientRect(); return r.width>2 && r.height>2 && r.bottom>0 && r.right>0 && r.top<innerHeight && r.left<innerWidth; };
  const out = [];
  for (const s of SEL) { const el = document.querySelector(s); if (!vu(el)) continue; if ((s==='#xpFeed' || s==='#hearts') && getComputedStyle(el).visibility==='hidden') continue; if (s==='#xpFeed' && (!el.textContent.trim() || getComputedStyle(el).visibility==='hidden')) continue; if (s==='#fadeNoir' && !el.textContent.trim()) continue; if (s==='#dlg' && !el.classList.contains('on')) continue; const r = el.getBoundingClientRect(); out.push({ id: s, t: el.textContent.trim().slice(0,60), r: [r.left|0, r.top|0, r.right|0, r.bottom|0] }); }
  for (const o of document.querySelectorAll('.overlay.on')) { if (o.id==='ovTitle') continue; const p = o.firstElementChild && vu(o.firstElementChild) ? o.firstElementChild : o; const r = p.getBoundingClientRect(); out.push({ id: '#'+o.id, t: p.textContent.trim().slice(0,60), r: [r.left|0, r.top|0, r.right|0, r.bottom|0], fen: 1 }); }
  return out; })()`;
export function recouvrements(L) {
  const bad = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    if (L[i].fen && L[j].fen) continue;   // une fenêtre ouverte depuis une autre (menu → sac) : voulu
    const a = L[i].r, b = L[j].r, w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
    if (w > 4 && h > 4) bad.push(L[i].id + ' « ' + L[i].t + ' » ⟷ ' + L[j].id + ' « ' + L[j].t + ' »');
  }
  return bad;
}

