#!/usr/bin/env bash
# Farmwest — mise en route du SERVEUR DE JEU sur le VPS (à lancer UNE fois, après setup-vps.sh et certbot) :
#   sudo bash setup-server.sh
# Crée /srv/farmwest-server (rempli ensuite par GitHub à chaque déploiement), le service systemd « farmwest »,
# autorise l'utilisateur deploy à le redémarrer, et active le passage WebSocket /farmwest/ws dans Nginx.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Lance ce script avec sudo."; exit 1; }
APP=/srv/farmwest-server
install -d -o deploy -g deploy -m 755 "$APP"

cat > /etc/systemd/system/farmwest.service <<UNIT
[Unit]
Description=Farmwest - serveur de jeu (WebSocket + PostgreSQL)
After=network.target postgresql.service

[Service]
User=deploy
WorkingDirectory=$APP
EnvironmentFile=/etc/farmwest/env
Environment=PORT=3000 HOST=127.0.0.1 NODE_ENV=production
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable farmwest

# deploy peut redémarrer le service (et rien d'autre) sans mot de passe
echo 'deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart farmwest, /usr/bin/systemctl status farmwest' > /etc/sudoers.d/farmwest
chmod 440 /etc/sudoers.d/farmwest && visudo -cf /etc/sudoers.d/farmwest

# Nginx : décommente le bloc « location /farmwest/ws » préparé dans zedtk.conf
CONF=/etc/nginx/sites-available/zedtk.conf
if grep -q '# location /farmwest/ws' "$CONF"; then
  sed -i '/# location \/farmwest\/ws/,/# }/ s/^\(\s*\)# /\1/' "$CONF"
fi
nginx -t && systemctl reload nginx
echo
echo "✅ Serveur de jeu prêt. Il démarrera au prochain déploiement GitHub (git push)."
echo "   Suivre ses messages : sudo journalctl -u farmwest -f"
