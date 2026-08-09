# DigitalOcean Deployment Guide - MedInfo HIS Change Manager

This guide walks you through deploying the full-stack MedInfo HIS Change Management system (Express REST API Backend + Vite React Frontend) on **DigitalOcean** with minimum resource specifications ($4 to $5 per month).

---

## Deployment Option 1: DigitalOcean App Platform ($5/month) - **Easiest & Recommended**

DigitalOcean App Platform handles build steps, SSL certificates, HTTPS, and automatic deployments directly from GitHub.

### Step-by-Step Instructions:

1. **Log in to DigitalOcean**:
   Go to [cloud.digitalocean.com](https://cloud.digitalocean.com/) and navigate to **Apps**.

2. **Create a New App**:
   - Click **Create App**.
   - Select **GitHub** as the source code provider.
   - Choose repository: `sbami-dev/requirement-change-management`
   - Branch: `main`
   - Check **Auto-deploy on code push**.

3. **Configure Service**:
   - Component Type: **Web Service**
   - Environment: **Node.js**
   - Build Command: `npm run build`
   - Run Command: `npm start`
   - HTTP Port: `5000`

4. **Select Size**:
   - Instance Size: **Basic ($5.00 / month)** — 512MB RAM, 1 vCPU.

5. **Launch App**:
   - Click **Launch App**. DigitalOcean will build your app and provision a live secure URL: `https://your-app.ondigitalocean.app`.

---

## Deployment Option 2: DigitalOcean Droplet ($4 - $6/month)

If you prefer full control over an Ubuntu Linux virtual machine:

### Minimum Specs:
- **Droplet Size**: $4/mo (512MB RAM, 1 vCPU, 10GB SSD) or $6/mo (1GB RAM, 1 vCPU, 25GB SSD).
- **OS**: Ubuntu 24.04 LTS.

### Setup Instructions on Droplet (via SSH):

1. **Connect to Droplet**:
   ```bash
   ssh root@YOUR_DROPLET_IP
   ```

2. **Install Node.js & Git**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
   sudo apt-get install -y nodejs git build-essential
   ```

3. **Clone Repository & Build**:
   ```bash
   git clone https://github.com/sbami-dev/requirement-change-management.git
   cd requirement-change-management
   npm install
   npm run build
   ```

4. **Run Backend with PM2 Process Manager**:
   ```bash
   sudo npm install -g pm2
   pm2 start server/index.js --name "medinfo-app"
   pm2 save
   pm2 startup
   ```

5. **Expose App (Port 5000)**:
   Your application is now live at `http://YOUR_DROPLET_IP:5000`!

---

## Local Verification Commands

To test the Express production server locally before deploying:

```bash
# Build frontend static assets
npm run build

# Start Express server (serves REST API + React SPA on http://localhost:5000)
npm start
```
