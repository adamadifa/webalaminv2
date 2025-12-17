# 📋 Panduan Auto-Update Sitemap untuk Berita Baru

Dokumen ini menjelaskan cara setup agar sitemap otomatis ter-update saat ada berita baru.

## 🎯 Situasi Saat Ini

Saat ini, sitemap hanya ter-generate saat build time. Jika ada berita baru, sitemap perlu di-update agar Google bisa index berita baru tersebut.

## 🚀 Opsi Auto-Update

### **Opsi 1: Manual Regenerate (Paling Simple)**

Setelah ada berita baru, jalankan command:

```bash
npm run sitemap:regenerate
```

Atau:

```bash
node scripts/webhook-regenerate-sitemap.js
```

Sitemap akan otomatis di-update dengan berita terbaru dari API.

---

### **Opsi 2: Scheduled Regenerate (Cron Job)**

Setup cron job untuk regenerate sitemap secara berkala (misalnya setiap 1 jam atau setiap hari).

#### **Langkah Setup Cron:**

1. **Buka crontab:**
   ```bash
   crontab -e
   ```

2. **Tambahkan cron job:**
   ```bash
   # Regenerate sitemap setiap jam
   0 * * * * cd /path/to/websiprens && node scripts/webhook-regenerate-sitemap.js >> /var/log/sitemap-regenerate.log 2>&1

   # Atau regenerate setiap hari jam 2 pagi
   0 2 * * * cd /path/to/websiprens && node scripts/webhook-regenerate-sitemap.js >> /var/log/sitemap-regenerate.log 2>&1
   ```

3. **Pastikan path lengkap ke project folder**

4. **Set permission jika perlu:**
   ```bash
   chmod +x scripts/webhook-regenerate-sitemap.js
   ```

#### **Test Cron Job:**
```bash
# Test manual
node scripts/webhook-regenerate-sitemap.js

# Cek log
tail -f /var/log/sitemap-regenerate.log
```

---

### **Opsi 3: Webhook dari Backend (Recommended untuk Production)**

Setup webhook server yang bisa dipanggil dari backend saat ada berita baru.

#### **Langkah Setup:**

1. **Jalankan webhook server:**
   ```bash
   # Set secret key (optional tapi recommended)
   export SITEMAP_REGENERATE_SECRET=your-secret-key-here

   # Start webhook server
   npm run sitemap:webhook
   ```

   Atau:
   ```bash
   node scripts/webhook-regenerate-sitemap.js server
   ```

2. **Setup di Backend (Laravel/PHP/Node.js):**

   **Laravel Example:**
   ```php
   // Di model Post atau saat create post
   use Illuminate\Support\Facades\Http;

   // Setelah berita berhasil dibuat
   Http::withHeaders([
       'X-Secret-Key' => env('SITEMAP_REGENERATE_SECRET')
   ])->post('http://your-frontend-server:3001');
   ```

   **Node.js Example:**
   ```javascript
   const axios = require('axios');

   // Setelah berita berhasil dibuat
   await axios.post('http://your-frontend-server:3001', {}, {
     headers: {
       'X-Secret-Key': process.env.SITEMAP_REGENERATE_SECRET
     }
   });
   ```

3. **Setup di Production (PM2/Systemd):**

   **PM2:**
   ```bash
   pm2 start scripts/webhook-regenerate-sitemap.js --name sitemap-webhook -- server
   ```

   **Systemd Service:**
   ```ini
   [Unit]
   Description=Sitemap Regenerate Webhook
   After=network.target

   [Service]
   Type=simple
   User=your-user
   WorkingDirectory=/path/to/websiprens
   Environment="SITEMAP_REGENERATE_SECRET=your-secret-key"
   ExecStart=/usr/bin/node scripts/webhook-regenerate-sitemap.js server
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```

---

### **Opsi 4: GitHub Actions / CI/CD**

Jika menggunakan GitHub Actions, bisa auto-regenerate saat ada update di repo:

```yaml
# .github/workflows/update-sitemap.yml
name: Update Sitemap

on:
  schedule:
    - cron: '0 */6 * * *'  # Setiap 6 jam
  workflow_dispatch:  # Manual trigger

jobs:
  update-sitemap:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run sitemap:regenerate
      - name: Commit changes
        run: |
          git config user.name "GitHub Actions"
          git config user.email "actions@github.com"
          git add public/sitemap.xml
          git commit -m "Auto-update sitemap" || exit 0
          git push
```

---

## 🔐 Security

Untuk webhook server, **WAJIB** set secret key:

```bash
export SITEMAP_REGENERATE_SECRET=your-strong-secret-key-here
```

Jangan hardcode secret key di code. Gunakan environment variable.

---

## 📝 Checklist Setup

- [ ] Test regenerate sitemap manual: `npm run sitemap:regenerate`
- [ ] Pilih opsi auto-update yang cocok
- [ ] Setup cron job atau webhook server
- [ ] Test webhook dari backend (jika menggunakan opsi 3)
- [ ] Verify sitemap ter-update dengan berita baru
- [ ] Submit updated sitemap ke Google Search Console

---

## 🔍 Verify Sitemap Update

1. **Cek sitemap.xml:**
   ```bash
   cat public/sitemap.xml | grep news
   ```

2. **Akses via browser:**
   ```
   https://persis80alamin.com/sitemap.xml
   ```

3. **Cek di Google Search Console:**
   - Masuk ke Sitemaps section
   - Cek jumlah URLs ter-index

---

## 💡 Tips

1. **Monitor Logs:** Pastikan cron job atau webhook berjalan dengan baik
2. **Error Handling:** Backend harus handle error jika webhook gagal
3. **Rate Limiting:** Jangan regenerate terlalu sering (minimal 1 jam sekali)
4. **Notification:** Setup notification jika regenerate gagal

---

## ❓ FAQ

**Q: Apakah perlu rebuild full website?**  
A: Tidak, hanya regenerate sitemap.xml saja. File HTML berita sudah di-generate saat build via `getStaticPaths`.

**Q: Berapa sering sebaiknya regenerate?**  
A: Tergantung frekuensi update berita. Jika berita update sering, regenerate setiap jam. Jika jarang, setiap hari sudah cukup.

**Q: Apakah Google akan otomatis detect sitemap update?**  
A: Google akan crawl sitemap secara berkala. Atau bisa manual request indexing di Search Console.

**Q: Apakah sitemap perlu di-commit ke git?**  
A: Ya, setelah regenerate, commit dan push sitemap.xml agar ter-deploy ke production.

