// 19/12 : petites aides communes aux histoires des habitants (Igor, Ed ; même principe que Remy). Logique pure.
export const jourNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const aTout = (S, d) => !d || Object.entries(d).every(([k, n]) => (S.inv[k] || 0) >= n);
export const prend = (S, d) => { for (const [k, n] of Object.entries(d)) { S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; } };
export const donne = (S, id, n = 1) => { S.inv[id] = (S.inv[id] || 0) + n; };
export const etapeDe = (E, etapes, coeurs) => etapes.find(e => coeurs >= e.h && !E.fait[e.id]) || null;
export const apprend = (S, ids = []) => { const R = (S.recipes ||= []); for (const id of ids) if (!R.includes(id)) R.push(id); };
export const pres = (S, o, r = 1.2) => Math.hypot(o.x + .5 - S.x, o.y + .6 - S.y) < r;
