# Mettre Farmwest sur le VPS (zedtk.com/farmwest)

## 1. Nom de domaine (chez le registrar)
Créer deux enregistrements DNS de type **A** : `zedtk.com` → IP du VPS, et `www` → IP du VPS. La propagation prend de quelques minutes à quelques heures.

## 2. Clé de déploiement (sur ton PC)
    ssh-keygen -t ed25519 -f farmwest_deploy -N "" -C github-deploy
Cela crée `farmwest_deploy` (privée, pour GitHub) et `farmwest_deploy.pub` (publique, pour le VPS).

## 3. Préparer le VPS (une seule fois)
    scp -r deploy root@IP_DU_VPS:/root/
    ssh root@IP_DU_VPS
    sudo bash /root/deploy/setup-vps.sh "$(cat farmwest_deploy.pub)"   # coller le contenu de la clé publique
Puis, quand le DNS répond : `sudo certbot --nginx -d zedtk.com -d www.zedtk.com` (HTTPS, renouvelé tout seul).

## 4. Brancher GitHub
Dans le dépôt : Settings → Secrets and variables → Actions → New repository secret :
- `VPS_HOST` : l'IP du VPS (ou zedtk.com) ;
- `VPS_SSH_KEY` : tout le contenu du fichier `farmwest_deploy` (clé privée).
Ensuite, chaque `git push` sur main lance les tests puis copie le jeu sur le VPS (onglet Actions). Premier déploiement : Actions → « Déploiement VPS » → Run workflow.

Le dépôt peut passer en privé : le VPS n'a pas besoin d'accéder à GitHub, c'est GitHub qui envoie les fichiers.

## 5. Serveur de jeu (WebSocket + PostgreSQL)
Le code est dans `server/` (Node.js : `server.js`, `db.js`, `schema.sql`). Une seule fois, sur le VPS :

    scp -i ~/.ssh/farmwest deploy/setup-server.sh ubuntu@IP_DU_VPS:~/
    ssh -i ~/.ssh/farmwest ubuntu@IP_DU_VPS "sudo bash ~/setup-server.sh"

Ensuite chaque `git push` met à jour le site ET le serveur de jeu (tests du serveur avec une vraie base dans GitHub, copie dans `/srv/farmwest-server`, `npm ci`, redémarrage du service `farmwest`). Les tables sont créées toutes seules au démarrage.
- Messages du serveur : `sudo journalctl -u farmwest -f` · état : `systemctl status farmwest`
- Base : `farmwest` (identifiants dans `/etc/farmwest/env`), sauvegarde chaque nuit dans `/var/backups/farmwest`.
- Le jeu se connecte tout seul à `wss://zedtk.com/farmwest/ws` ; ailleurs (GitHub Pages, fichier local) il joue hors ligne, avec la sauvegarde de l'appareil.

## Profils (« Qui joue ? »)
- Code famille : ajouter `FAMILY_CODE=le-code-choisi` dans `/etc/farmwest/env` puis `sudo systemctl restart farmwest`. Sans cette variable, la liste des profils est visible sans code.
- Le code famille sert seulement à **voir** les profils existants ; un ami peut toujours créer son profil sans code. Le code PIN (4 chiffres, facultatif) n'est demandé que sur un appareil qui ne connaît pas encore le profil (jeton gardé dans `ferme_profils`).
