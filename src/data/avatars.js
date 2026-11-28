// 28/11 : portraits proposés pour les profils (« Qui joue ? »). L'avatar « look » = le personnage du joueur dans le jeu.
export const AVATARS = [
  { id: 'cowboy', e: '🤠' }, { id: 'cactus', e: '🌵' }, { id: 'cheval', e: '🐴' }, { id: 'poule', e: '🐔' },
  { id: 'vache', e: '🐄' }, { id: 'renard', e: '🦊' }, { id: 'ours', e: '🐻' }, { id: 'aigle', e: '🦅' },
  { id: 'chien', e: '🐶' }, { id: 'chat', e: '🐱' }, { id: 'mouton', e: '🐑' }, { id: 'coyote', e: '🐺' }
];
export const avatarEmoji = id => (AVATARS.find(a => a.id === id) || {}).e || null;   // null : « look » (le personnage) ou inconnu
