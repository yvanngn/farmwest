// Marché entre joueurs (serveur de jeu, 25/11 ; avant : Supabase). Les objets mis en vente quittent le sac (séquestre) ;
// l'achat passe par une fonction SQL atomique ; le vendeur « encaisse » ses ventes ensuite.
import { add, has, canAdd } from '../systems/inventory.js';
import { MSG, fill } from '../data/messages.js';

export function createPlayerMarket(api, uid, g) {   // 25/11 : marché sur le serveur de jeu
  const S = () => g.S;
  const fail = msg => { g.bus.emit('sfx', 'denied'); g.bus.emit('toast', msg); return false; };
  return {
    uid,
    async list() { return api.req('market_list').catch(() => []); },
    async mine() { return api.req('market_mine').catch(() => []); },
    async sell(item, qty, price) {
      qty = Math.floor(qty); price = Math.floor(price);
      if (!(qty > 0 && price > 0)) return fail(MSG.marche.invalide);
      if (!has(S(), item, qty)) return fail(MSG.marche.pasAssez);
      add(g, item, -qty);
      try { await api.req('market_sell', { item, qty, price, name: S().name }); } catch (e) { add(g, item, qty); return fail(fill(MSG.marche.venteKo, { erreur: e.message })); }
      g.bus.emit('sfx', 'coin'); g.bus.emit('toast', MSG.marche.publiee);
      return true;
    },
    async buy(l) {
      const total = l.qty * l.price;
      if (S().money < total) return fail(MSG.marche.argent);
      if (!canAdd(S(), l.item, l.qty)) return fail(MSG.marche.sacPlein);
      try { await api.req('market_buy', { id: l.id }); } catch { return fail(MSG.marche.dejaVendue); }
      S().money -= total; add(g, l.item, l.qty);
      g.bus.emit('sfx', 'buy'); g.bus.emit('toast', fill(MSG.marche.achete, { nom: l.seller_name }));
      return true;
    },
    async cancel(l) {
      if (!canAdd(S(), l.item, l.qty)) return fail(MSG.marche.placeSac);
      try { await api.req('market_cancel', { id: l.id }); } catch { return fail(MSG.marche.annulKo); }
      add(g, l.item, l.qty); g.bus.emit('toast', MSG.marche.retiree);
      return true;
    },
    async claim() {
      let n; try { n = await api.req('market_claim'); } catch { return fail(MSG.marche.encaisseKo); }
      if (n > 0) { S().money += n; g.bus.emit('sfx', 'coin'); }
      g.bus.emit('toast', n > 0 ? fill(MSG.marche.encaisse, { n }) : MSG.marche.rien);
      return n;
    }
  };
}
