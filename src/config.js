// Configuration globale du moteur.
export const CFG = {
  SERVER_URL: '',            // 25/11 : serveur de jeu (WebSocket). Vide = à côté du jeu (https://zedtk.com/farmwest/ → wss://zedtk.com/farmwest/ws)
  TABLE: 'ferme_',           // préfixe des tables (base du serveur de jeu)
  WORLD: 'monde-principal',  // salon multijoueur par défaut (sinon : l'id de la partie)
  T: 16,                     // taille d'une tuile (px)
  W: 72, H: 54,              // taille de la carte (tuiles) — 27/11 (lot 7 du patch 0.3.0) : fermes 1,5 × plus larges et plus hautes (avant 48 × 36)
  AUTOSAVE_MS: 30000,        // sauvegarde auto
  NET_MS: 100,               // 10 envois réseau / s max
  MS_PER_MIN: 780,           // 19/11 : un peu plus rapide (1 min de jeu = 0,78 s ; une journée ≈ 15 min)
  MONTH_DAYS: 30,            // 19/11 : un mois (une saison) dure 30 jours
  WEEKDAYS: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
  DAY_START: 360,            // 6h00
  DAY_END: 1560,             // 2h00 : évanouissement
  SLEEP_FROM: 1080,
  BED_LIMIT: 1500,           // 1h00 : pas couché → infirmerie (frais 10 %)          // dormir possible dès 18h
  NIGHT_FROM: 1200,          // monstres dès 20h
  INV_SLOTS: 12,             // places du sac au départ
  INV_MAX: 36,               // places max après agrandissements
  BOARD_OPEN: false,         // panneau d'affichage vide au début (les demandes existent, gardées de côté)
  CAVE_OPEN: true,           // 25/11 : la caverne s'ouvre avec la clé de Jojo (niveau 5)
  HIT_MS: 650,               // délai entre deux coups de hache / pioche (ms) : un meilleur outil casse en moins de coups, donc plus vite
  ACCES_TEST: false,          // TEST : portail des Caverne sombre ouvert dès le début + épée posée devant (mettre false pour le jeu normal)
  VERSION: 1,
  LSKEY: 'ferme_save_v1'
};
