// 18/12 : début au rythme du joueur : petits tests sans dépendance (évite les imports circulaires entre week1, repair et debut).
const dayNo = S => ((S.year || 1) - 1) * 120 + (S.season || 0) * 30 + (S.day || 1);
export const debut2 = S => !!(S.week1 && S.week1.v === 2);   // partie au rythme du joueur (les vieilles gardent une lettre par jour)
// La pioche n'est contre la grange que le lendemain de la première vente (vieilles parties : dès le début).
export const pickVisible = S => !debut2(S) || (S.debut && S.debut.pickDay != null && dayNo(S) > S.debut.pickDay);
