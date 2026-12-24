// 25/12 : taille d'affichage la plus grande de chaque décor (en pixels du monde), mesurée dans le jeu, zone par zone, à chaque heure.
// Sert à réduire les images trop grandes sans perte visible (tools/decors-reduire.py). Écrit sorties/decors-taille.json. Hors jeu.
import { writeFileSync, mkdirSync } from 'node:fs';
import { launchChrome, serveGame, phone, newSoloGame, teleport, sleep, ROOT } from './lib/chrome.mjs';
const srv = serveGame(), chrome = await launchChrome(); if (!chrome) process.exit(0);
const T = chrome.tab; await phone(T, { w: 860, h: 400, dpr: 2, cpu: 1 });
const zones = await newSoloGame(T, srv.port, { stats: srv.stats });
await T.ev(`window.__mesureDecors = {}`); const parZone = {};
for (const z of zones) { await T.ev(`window.__mesureDecors = {}`); await teleport(T, z);
  for (const m of [480, 1080, 1320]) { await T.ev(`window.__g && (window.__g.S.minute = ${m})`); await sleep(900); }
  parZone[z] = JSON.parse(await T.ev(`JSON.stringify(window.__mesureDecors)`) || '{}'); }
const max = {}; for (const [z, M] of Object.entries(parZone)) for (const [n, w] of Object.entries(M)) { const k = z.startsWith('carriere') && z === 'carriere' ? 1.6 : 1; max[n] = Math.max(max[n] || 0, w * k); }
mkdirSync(ROOT + 'sorties', { recursive: true }); writeFileSync(ROOT + 'sorties/decors-taille.json', JSON.stringify({ max, parZone }, null, 1));
console.log(Object.keys(max).length, 'décors mesurés'); chrome.close(); srv.close(); process.exit(0);
