#!/usr/bin/env bash
# Farmwest — préparation du VPS Ubuntu (à lancer UNE fois, en root : sudo bash setup-vps.sh "ssh-ed25519 AAAA... github-deploy")
# Installe : Nginx, Certbot (HTTPS), pare-feu, PostgreSQL, Node.js LTS ; crée l'utilisateur « deploy » (déploiement depuis GitHub)
# et le dossier du jeu /var/www/zedtk/farmwest, servi sur https://zedtk.com/farmwest/.
set -euo pipefail
DOMAIN=zedtk.com
WEB=/var/www/zedtk
DEPLOY_KEY="${1:-}"
[ "$(id -u)" = 0 ] || { echo "Lance ce script avec sudo."; exit 1; }
[ -n "$DEPLOY_KEY" ] || { echo "Donne la clé publique de déploiement en argument (voir deploy/README.md)."; exit 1; }

export DEBIAN_FRONTEND=noninteractive
apt-get update -y && apt-get upgrade -y
apt-get install -y nginx certbot python3-certbot-nginx ufw rsync git curl postgresql unattended-upgrades fail2ban
# Node.js LTS (serveur de jeu WebSocket, étape suivante)
curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs

# Pare-feu : SSH, HTTP, HTTPS seulement (PostgreSQL reste local)
ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw --force enable

# Utilisateur de déploiement (clé SSH seulement, pas de mot de passe)
id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos "" deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
echo "$DEPLOY_KEY" > /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys && chmod 600 /home/deploy/.ssh/authorized_keys

# Dossier du site
install -d -o deploy -g www-data -m 755 "$WEB" "$WEB/farmwest"
[ -f "$WEB/index.html" ] || echo '<!doctype html><meta charset="utf-8"><title>zedtk</title><p><a href="/farmwest/">Farmwest</a></p>' > "$WEB/index.html"

# Nginx
cp "$(dirname "$0")/nginx-zedtk.conf" /etc/nginx/sites-available/zedtk.conf
ln -sf /etc/nginx/sites-available/zedtk.conf /etc/nginx/sites-enabled/zedtk.conf
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Base de données (vide pour l'instant ; le serveur de jeu s'y connectera en local)
DBPASS=$(openssl rand -hex 16)
sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='farmwest'" | grep -q 1 || sudo -u postgres psql -c "CREATE ROLE farmwest LOGIN PASSWORD '$DBPASS';"
sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='farmwest'" | grep -q 1 || sudo -u postgres createdb -O farmwest farmwest
install -d -o deploy -g deploy -m 700 /etc/farmwest
[ -f /etc/farmwest/env ] || { echo "DATABASE_URL=postgres://farmwest:$DBPASS@localhost:5432/farmwest" > /etc/farmwest/env; chown deploy:deploy /etc/farmwest/env; chmod 600 /etc/farmwest/env; }

# Sauvegarde de la base chaque nuit (7 jours gardés)
cat > /etc/cron.daily/farmwest-backup <<'CRON'
#!/bin/sh
install -d -o postgres /var/backups/farmwest
sudo -u postgres pg_dump farmwest | gzip > /var/backups/farmwest/farmwest-$(date +%F).sql.gz
find /var/backups/farmwest -name '*.sql.gz' -mtime +7 -delete
CRON
chmod +x /etc/cron.daily/farmwest-backup

echo
echo "✅ VPS prêt. Quand $DOMAIN pointe vers ce serveur (DNS), active le HTTPS :"
echo "   sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN"
