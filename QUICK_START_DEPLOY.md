# 🚀 Quick Start: Deploy ke Shared Hosting dengan Node.js

## ⚡ Langkah Cepat (5 Menit)

### 1. Update Konfigurasi
Edit `next.config.ts`, **hapus** atau comment baris ini:
```typescript
output: 'export', // ← HAPUS INI
```

### 2. Build Project
```bash
npm run build
```

### 3. Upload ke Hosting
Upload folder/file berikut:
- ✅ `.next/` (production build)
- ✅ `node_modules/` (dependencies)
- ✅ `public/` (static files)
- ✅ `package.json`
- ✅ `package-lock.json`
- ✅ `server.js` (optional, untuk custom server)
- ✅ `ecosystem.config.js` (untuk PM2)
- ✅ `.env.production` (environment variables)

### 4. Install & Run di Hosting
```bash
# Install dependencies
npm install --production

# Setup PM2 (recommended)
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# Atau jalankan langsung
npm start
```

### 5. Setup Environment Variables
Buat file `.env.production` atau set di control panel:
```env
NODE_ENV=production
PORT=3000
BASE_API_URL=https://siprenpas.my.id/api
```

### 6. Setup Reverse Proxy (jika diperlukan)
Buat file `.htaccess` (rename dari `.htaccess.example`):
```apache
RewriteEngine On
RewriteRule ^(.*)$ http://localhost:3000/$1 [P,L]
```

## ✅ Done!

Website sudah bisa diakses. Pastikan:
- ✅ Port sudah dibuka di firewall hosting
- ✅ Domain sudah di-point ke folder project
- ✅ SSL certificate sudah di-setup

---

**Masalah?** Lihat `DEPLOY_SHARED_HOSTING.md` untuk troubleshooting lengkap.











