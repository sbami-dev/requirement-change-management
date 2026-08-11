#!/bin/bash
set -e

# Logging
exec > >(tee -a /var/log/cloud-init-medinfo.log) 2>&1
echo "Starting MedInfo HIS Cloud-Init Provisioning..."

# Update packages
apt-get update -y
apt-get install -y curl git build-essential

# Install Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs

# Install PM2 process manager
npm install -g pm2

# Clone repository
cd /var/www || mkdir -p /var/www && cd /var/www
git clone https://github.com/ranjanyash10/requirement-change-management.git medinfo-app
cd medinfo-app

# Install npm dependencies & build frontend assets
npm ci || npm install
npm run build

# Start Express REST server with PM2
pm2 start server/index.js --name "medinfo-his"
pm2 save
pm2 startup systemd -u root --hp /root || true

echo "MedInfo HIS App deployed successfully on Bangalore Droplet!"
