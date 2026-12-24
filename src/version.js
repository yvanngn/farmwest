// Version du jeu (semver horodaté). Fichier écrit par `node tools/version.mjs` : ne pas modifier à la main.
// Patch = automatique à chaque publication ; mineure et majeure = seulement quand l'utilisateur le demande.
export const VERSION = { major: 0, minor: 6, patch: 260, date: '2026-12-24T19:17' };
export const versionLabel = (v = VERSION) => `v${v.major}.${v.minor}.${v.patch} · ${v.date.slice(8, 10)}/${v.date.slice(5, 7)}/${v.date.slice(0, 4)} ${v.date.slice(11, 16)}`;
