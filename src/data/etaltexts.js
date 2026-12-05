// 01/12 (patch 0.4.0, l'étal vivant) : textes de l'étal, de Suzie la messagère et de ses pigeons (éditeur de textes).
// Variables : {who} (habitant), {n} (quantité), {objet}, {v} (prix), {noms}, {niv}, {places}.
export const ETAL_TEXTS = {
  vente: '🕊️ {who} a pris {n} × {objet} à ton étal ({v} $, versés cette nuit)',
  venteDemande: '📌 Demande de {who} remplie : {n} × {objet} ({v} $ avec le bonus, versés cette nuit)',
  interesse: '{who} a l’œil sur ce lot',
  bonPrix: 'Suzie : « Bon prix ! Ça va partir vite. »',
  prixMoyen: 'Suzie : « Prix correct. Un peu de patience. »',
  tropCher: 'Suzie : « Un peu cher… il faudra attendre. »',
  coursHaut: 'Demandé en ce moment',
  coursBas: 'Beaucoup en vente en ce moment',
  coursJuste: 'Juste prix du jour',
  demandeTitre: '🕊️ Demandes de l’étal (Suzie)',
  demandeInfo: 'Suzie note ce que les gens cherchent. Mets-le à l’étal : ça part plus vite et ça rapporte plus.',
  demande: '{who} cherche {n} × {objet}',
  demandeVide: 'Pas de demande aujourd’hui. Repasse demain !',
  // 05/12 : première lecture du panneau des demandes, et courrier du 2e jour si on ne l'a jamais lu
  demandeTuto: '📌 Comment ça marche : chaque matin, des habitants épinglent ici ce qu’ils cherchent. Mets l’objet demandé à l’étal : il part plus vite, se vend plus cher, et ta réputation monte. Les demandes changent chaque jour.',
  courrierDemandesTitre: 'Lettre de Hailey',
  courrierDemandes: ['« Coucou ! Tu as vu le panneau des demandes, juste à côté de l’étal ?', 'Les habitants y épinglent ce qu’ils cherchent : si tu leur vends ça, ils paient mieux. Va y jeter un œil ! — Hailey »'],
  enchereDebut: '🔨 Enchère à l’étal ! {noms} veulent ton lot de {objet}. Elle se termine dans une heure.',
  enchereFin: '🔨 Enchère terminée : {who} offre {v} $ pour ton lot de {objet}. Viens accepter ou refuser à l’étal.',
  enchereEnCours: '🔨 Enchère : {who} propose {v} $',
  enchereOffre: '🔨 {who} offre {v} $',
  enchereAccepte: '🔨 Vendu à {who} pour {v} $ (versés cette nuit).',
  enchereRefus: 'Enchère refusée : ton lot reste à l’étal.',
  accepter: 'Accepter',
  refuser: 'Refuser',
  marche: '🎪 Jour de marché ! Plus de demandes, et les pigeons volent plus vite.',
  marcheCal: '🎪 Jour de marché (samedi)',
  reputation: '🧺 Réputation de l’étal : niveau {niv}',
  reputationInfo: '{places} étagères à l’étal (15 au plus). Chaque vente fait monter ta réputation ; les demandes remplies comptent plus.',
  nuitClient: 'Meilleur client : {who}',
  nuitStar: 'Produit star : {objet}',
  plein: '🧺 L’étal est plein ({n} étagères). Ta réputation en débloquera d’autres.'
};
export const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : m));
