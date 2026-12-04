// 04/12 (chantier qualité, lot Q5) : banc d'essai multijoueur. Lance le VRAI serveur de jeu (server/server.js, base PostgreSQL
// donnée par DATABASE_URL) et un serveur de fichiers du jeu qui relaie /ws vers lui (comme nginx sur le VPS).
// Rien ici n'est chargé par le jeu.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { connect } from 'node:net';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { ROOT, sleep } from './chrome.mjs';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

/** Démarre le serveur de jeu (port libre) puis le serveur de fichiers avec relais WebSocket. */
export async function startBanc({ db = process.env.DATABASE_URL, log = false } = {}) {
  if (!db) throw new Error('DATABASE_URL manquant (base PostgreSQL de test)');
  const gamePort = 20000 + Math.floor(Math.random() * 20000);
  const out = [];
  const game = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'server'), env: { ...process.env, DATABASE_URL: db, PORT: String(gamePort), HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  game.stdout.on('data', d => { out.push(String(d)); if (log) process.stdout.write('[serveur] ' + d); });
  game.stderr.on('data', d => { out.push(String(d)); if (log) process.stdout.write('[serveur] ' + d); });
  for (let i = 0; i < 100 && !out.join('').includes('serveur de jeu sur'); i++) { if (game.exitCode != null) break; await sleep(100); }
  if (!out.join('').includes('serveur de jeu sur')) { game.kill(); throw new Error('le serveur de jeu ne démarre pas : ' + out.join('').slice(-600)); }
  const http = createServer(async (q, r) => {
    const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    try { const b = await readFile(join(ROOT, p === '/' ? 'play.html' : p)); r.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); r.end(b); }
    catch { r.writeHead(404); r.end(); }
  });
  // /ws : relais brut vers le serveur de jeu (la poignée de main WebSocket est rejouée telle quelle)
  http.on('upgrade', (req, sock, head) => {
    const up = connect(gamePort, '127.0.0.1', () => {
      up.write(`${req.method} / HTTP/1.1\r\n` + Object.entries(req.headers).map(([k, v]) => `${k}: ${v}`).join('\r\n') + '\r\n\r\n');
      if (head && head.length) up.write(head);
      up.pipe(sock); sock.pipe(up);
    });
    const end = () => { sock.destroy(); up.destroy(); }; up.on('error', end); sock.on('error', end);
  });
  await new Promise(r => http.listen(0, '127.0.0.1', r));
  return { port: http.address().port, serverLog: out, close: () => { http.close(); game.kill(); } };
}
