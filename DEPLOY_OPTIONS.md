# Pilihan Deploy Next.js: Static Export vs Node.js Runtime

## 🎯 Dua Opsi Deployment

Anda bisa menggunakan **KEDUA** cara ini tergantung kebutuhan:

### Opsi 1: Static Export (`output: 'export'`) ✅ **Saat ini aktif**

**Konfigurasi:** `next.config.ts` dengan `output: 'export'`

**Kapan digunakan:**
- ✅ Hosting statis (Netlify, Vercel, GitHub Pages, Cloudflare Pages)
- ✅ Shared hosting tanpa Node.js support
- ✅ CDN hosting
- ✅ Website yang semua datanya di-build saat build time
- ✅ Tidak perlu SSR real-time
- ✅ Tidak perlu API Routes

**Cara deploy:**
```bash
npm run build
# Upload folder /out ke hosting
```

**File yang di-upload:**
- Folder `out/` (static files)
- File `.htaccess` untuk routing (jika diperlukan)

**Keuntungan:**
- ✅ Sangat cepat (static files)
- ✅ Mudah deploy
- ✅ Bisa di-host di mana saja (CDN, FTP, dll)
- ✅ Murah (hosting statis biasanya gratis/lebih murah)
- ✅ Tidak perlu server running 24/7

**Keterbatasan:**
- ❌ Tidak bisa SSR real-time
- ❌ Tidak bisa API Routes (`/pages/api/*`)
- ❌ Harus rebuild untuk update konten
- ❌ Tidak bisa `getServerSideProps` dengan data real-time

---

### Opsi 2: Node.js Runtime (tanpa `output: 'export'`) ✅ **Untuk shared hosting dengan Node.js**

**Konfigurasi:** `next.config.ts` TANPA `output: 'export'`

**Kapan digunakan:**
- ✅ Shared hosting dengan Node.js support
- ✅ Perlu SSR real-time
- ✅ Perlu API Routes
- ✅ Konten yang sering update tanpa rebuild
- ✅ Perlu `getServerSideProps` dengan data real-time

**Cara deploy:**
```bash
npm run build
# Upload .next/, node_modules/, dll ke hosting
npm start
```

**File yang di-upload:**
- Folder `.next/` (production build)
- Folder `node_modules/`
- Folder `public/`
- `package.json`, `server.js`, `ecosystem.config.js`

**Keuntungan:**
- ✅ Bisa SSR real-time
- ✅ Bisa API Routes
- ✅ Dynamic routes lebih fleksibel
- ✅ Image Optimization aktif
- ✅ Data bisa fetch real-time tanpa rebuild

**Keterbatasan:**
- ❌ Perlu server Node.js running 24/7
- ❌ Lebih kompleks setup
- ❌ Lebih banyak resource (memory, CPU)

---

## 🔄 Cara Switch Antara Dua Opsi

### Switch ke Static Export:
```typescript
// next.config.ts
const nextConfig: NextConfig = {
  output: 'export', // ← ENABLE INI
  // ... config lainnya
};
```

### Switch ke Node.js Runtime:
```typescript
// next.config.ts
const nextConfig: NextConfig = {
  // output: 'export', // ← HAPUS/COMMENT INI
  // ... config lainnya
};
```

---

## 📊 Perbandingan

| Fitur | Static Export | Node.js Runtime |
|-------|--------------|-----------------|
| SSR Real-time | ❌ | ✅ |
| API Routes | ❌ | ✅ |
| `getServerSideProps` | ❌ | ✅ |
| `getStaticProps` | ✅ | ✅ |
| Image Optimization | ❌ (harus unoptimized) | ✅ |
| Deploy ke static hosting | ✅ | ❌ |
| Perlu server running | ❌ | ✅ |
| Update konten tanpa rebuild | ❌ | ✅ |
| Kecepatan load | ⚡⚡⚡ (sangat cepat) | ⚡⚡ (cukup cepat) |
| Biaya hosting | 💰 (sering gratis) | 💰💰 (perlu hosting berbayar) |

---

## 🎯 Rekomendasi Berdasarkan Skenario

### Gunakan Static Export jika:
1. Website Anda sudah di-build dengan data lengkap
2. Konten tidak sering berubah
3. Tidak perlu API Routes
4. Hosting di static hosting/CDN
5. Budget terbatas (hosting gratis)

### Gunakan Node.js Runtime jika:
1. Perlu data real-time (misal: berita terbaru setiap hari)
2. Perlu API Routes untuk backend
3. Konten sering update tanpa rebuild
4. Shared hosting dengan Node.js support
5. Perlu SSR untuk SEO yang lebih baik

---

## 💡 Tips

**Untuk proyek Anda:**
- Jika semua data bisa di-fetch saat build time → **Static Export** ✅ (saat ini)
- Jika perlu update berita tanpa rebuild → **Node.js Runtime** ✅

**Bisa juga kombinasi:**
- Gunakan Static Export untuk halaman yang jarang berubah
- Gunakan Node.js Runtime hanya untuk bagian yang perlu real-time

---

## 🔧 Quick Switch

Ingin switch? Edit `next.config.ts`:

```typescript
// Untuk Static Export
output: 'export',

// Untuk Node.js Runtime  
// output: 'export', ← comment/hapus ini
```

Lalu build ulang dan deploy sesuai metode yang dipilih!











