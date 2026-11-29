// 29/11 : coquillages et crabes de la plage (dessinés par code, petits). Le crabe se dandine un peu sur le côté.
const T = 16;
export function drawBeachLoot(c, x, y, id, now = 0) {
  const R = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x * T + a), Math.round(y * T + b), w, h); };
  if (id === 'shell_spiral') {   // coquillage en spirale, rosé
    R(4, 11, 9, 2, 'rgba(80,60,30,.25)'); R(5, 5, 7, 7, '#f0b8b0'); R(6, 4, 5, 1, '#f0b8b0'); R(7, 6, 4, 4, '#e08a86'); R(8, 7, 2, 2, '#fbe0d8'); R(5, 5, 7, 1, '#fde8e0'); R(11, 8, 2, 3, '#d8807a');
  } else if (id === 'shell_fan') {   // coquille en éventail, blanc nacré à côtes
    R(3, 11, 11, 2, 'rgba(80,60,30,.25)'); R(4, 6, 9, 5, '#f4ead2'); R(5, 5, 7, 1, '#f4ead2'); R(6, 4, 5, 1, '#f4ead2'); R(7, 11, 3, 1, '#c8b48c');
    for (let k = 5; k <= 11; k += 2) R(k, 5, 1, 6, '#d4bf94'); R(4, 6, 9, 1, '#fff8e8');
  } else {   // crabe : corps rouge, pinces, pattes ; il se dandine
    const o = Math.round(Math.sin(now / 420 + x * 3.1) * 1.5), pinc = Math.floor(now / 380 + y) % 2;
    R(3 + o, 12, 11, 2, 'rgba(80,60,30,.25)'); R(5 + o, 7, 7, 5, '#d8482e'); R(6 + o, 6, 5, 1, '#e8683e'); R(6 + o, 7, 2, 2, '#f08a62');
    R(6 + o, 5, 1, 2, '#2a1a14'); R(10 + o, 5, 1, 2, '#2a1a14'); R(3 + o, 5 - pinc, 3, 3, '#e0583a'); R(11 + o, 4 + pinc, 3, 3, '#e0583a'); R(4 + o, 8, 1, 3, '#b8381e'); R(12 + o, 8, 1, 3, '#b8381e');
    for (const a of [4, 6, 9, 11]) R(a + o, 12, 1, 2, '#b8381e');
  }
}
