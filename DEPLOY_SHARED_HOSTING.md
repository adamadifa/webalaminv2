# Panduan Deploy Next.js ke Shared Hosting dengan Node.js

## 📋 Penjelasan Dasar

### Perbedaan Static Export vs Node.js Runtime

**Static Export (`output: 'export'`):**

- ❌ Membuat file HTML statis saja
- ❌ Tidak bisa menggunakan SSR (Server-Side Rendering)
- ❌ Tidak bisa menggunakan API Routes (`/pages/api/*`)
- ❌ Tidak bisa menggunakan `getServerSideProps` dengan data dinamis
- ✅ Cocok untuk hosting statis (Netlify, GitHub Pages, dll)

**Node.js Runtime (tanpa `output: 'export'`):**

- ✅ Bisa menggunakan SSR dan ISR
- ✅ Bisa menggunakan API Routes
- ✅ Bisa menggunakan `getServerSideProps` dengan data real-time
- ✅ Image Optimization bekerja
- ✅ Cocok untuk shared hosting dengan Node.js support

## 🚀 Langkah-langkah Deployment

### 1. Persiapan Konfigurasi

#### A. Update `next.config.ts`

Hapus atau comment `output: 'export'` dan sesuaikan konfigurasi:

```typescript
const nextConfig: NextConfig = {
  // output: 'export', // ← HAPUS INI untuk Node.js runtime
  trailingSlash: true,
  images: {
    // unoptimized: true, // ← HAPUS atau set ke false untuk enable image optimization
    remotePatterns: [
      // ... konfigurasi existing
    ],
  },
};
```

#### B. Pastikan Port Dinamis

Next.js akan otomatis menggunakan port dari environment variable `PORT` jika tersedia.

### 2. Build Project

```bash
npm run build
```

Ini akan menghasilkan:

- `.next/` folder (production build)
- `node_modules/` (jangan lupa upload)

### 3. Upload ke Shared Hosting

File/folder yang perlu di-upload:

```
✅ .next/              (production build)
✅ node_modules/       (dependencies)
✅ public/             (static files)
✅ package.json
✅ package-lock.json
✅ server.js           (jika menggunakan custom server)
✅ .env.production     (environment variables - jangan commit ke git)
✅ eco.json           (jika menggunakan PM2)
```

File/folder yang TIDAK perlu di-upload:

```
❌ .git/
❌ src/               (hanya diperlukan saat development)
❌ tsconfig.json      (optional, tapi biasanya tidak diperlukan di production)
❌ next.config.ts      (optional untuk reference)
❌ node_modules/.cache/
```

### 4. Setup di Shared Hosting

#### A. Install Dependencies

Setelah upload, jalankan di hosting:

```bash
npm install --production
```

#### B. Setup Environment Variables

Buat file `.env.production` atau set di control panel hosting:

```env
NODE_ENV=production
PORT=3000
BASE_API_URL=https://siprenpas.my.id/api
```

#### C. Jalankan Server

**Opsi 1: Menggunakan PM2 (Recommended - jika tersedia)**

```bash
npm install -g pm2
pm2 start npm --name "nextjs-app" -- start
pm2 save
pm2 startup  # Untuk auto-start saat server restart
```

**Opsi 2: Menggunakan Forever (Alternatif untuk Shared Hosting)**

```bash
npm install -g forever
forever start -a -l forever.log -o out.log -e err.log npm start
forever list  # Verifikasi berjalan
```

**Opsi 3: Menggunakan Control Panel Hosting**

- Login ke cPanel/Plesk
- Gunakan Node.js Selector/Node.js App
- Setup dari control panel (Recommended untuk shared hosting)

**Opsi 4: Menggunakan node langsung**

```bash
node_modules/.bin/next start
```

**Opsi 5: Menggunakan npm script**

```bash
npm start
```

**⚠️ Note:** Jika shared hosting tidak support PM2, gunakan **Opsi 2 (Forever)** atau **Opsi 3 (Control Panel)**. Lihat `DEPLOY_SHARED_HOSTING_NO_PM2.md` untuk panduan lengkap.

### 5. Setup Reverse Proxy (Jika diperlukan)

Jika shared hosting memerlukan reverse proxy ke Node.js, buat file `.htaccess` di root:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On

  # Redirect ke Node.js server (sesuaikan port)
  RewriteRule ^(.*)$ http://localhost:3000/$1 [P,L]
</IfModule>
```

**ATAU** jika hosting menyediakan konfigurasi untuk Node.js app, set:

- Document Root: `/` atau `/public` (tergantung hosting)
- Entry Point: `server.js` atau `npm start`
- Port: `3000` atau sesuai dengan yang disediakan hosting

### 6. Setup Domain & SSL

- Point domain ke folder project di hosting
- Setup SSL certificate (Let's Encrypt biasanya tersedia di control panel)
- Update base URL di environment variables

## 🔧 Troubleshooting

### Problem: Port sudah digunakan

**Solusi:** Set port berbeda di `.env.production`:

```env
PORT=3001
```

### Problem: App tidak bisa diakses

**Check:**

1. Pastikan Node.js app berjalan (`pm2 list` atau `ps aux | grep node`)
2. Pastikan firewall/security group membuka port yang digunakan
3. Pastikan reverse proxy dikonfigurasi dengan benar

### Problem: 404 pada dynamic routes

**Solusi:** Pastikan `trailingSlash: true` di `next.config.ts` atau setup rewrite rules

### Problem: Image tidak ter-load

**Solusi:**

1. Pastikan `unoptimized: false` di `next.config.ts`
2. Atau gunakan CDN untuk images
3. Pastikan path ke `/public` folder benar

### Problem: Memory limit

**Solusi:**

1. Gunakan PM2 dengan memory limit
2. Optimasi dependencies (hapus yang tidak diperlukan)
3. Consider upgrade hosting plan

## 📝 Checklist Deployment

- [ ] Update `next.config.ts` (hapus `output: 'export'`)
- [ ] Build project (`npm run build`)
- [ ] Upload file yang diperlukan ke hosting
- [ ] Install dependencies di hosting (`npm install --production`)
- [ ] Setup environment variables
- [ ] Setup PM2 atau process manager
- [ ] Setup reverse proxy (jika diperlukan)
- [ ] Test akses ke website
- [ ] Setup SSL certificate
- [ ] Test semua fitur (SSR, API routes, images)

## 🎯 Tips Optimasi

1. **Gunakan PM2 cluster mode** untuk load balancing:

   ```bash
   pm2 start npm --name "nextjs-app" -- start -i max
   ```

2. **Setup caching** jika hosting menyediakan

3. **Gunakan CDN** untuk static assets jika memungkinkan

4. **Monitor logs**:

   ```bash
   pm2 logs nextjs-app
   ```

5. **Restart otomatis** jika crash:
   ```bash
   pm2 start npm --name "nextjs-app" -- start --max-memory-restart 300M
   ```
