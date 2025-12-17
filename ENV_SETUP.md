# 📝 Setup Environment Variables

## 📋 File yang Tersedia

1. **`env.example`** - Template untuk development (copy menjadi `.env`)
2. **`env.production.example`** - Template untuk production (copy menjadi `.env.production`)
3. **`env.local.example`** - Template untuk local override (copy menjadi `.env.local`)

---

## 🚀 Quick Setup

### 1. Development Setup (Local)

```bash
# Copy template
cp env.example .env

# Edit .env sesuai kebutuhan
# BASE_API_URL=http://localhost:8000/api
```

### 2. Production Setup

```bash
# Copy template
cp env.production.example .env.production

# Edit .env.production sesuai kebutuhan
# BASE_API_URL=https://siprenpas.my.id/api
# SITEMAP_REGENERATE_SECRET=<generate-random-string>
```

### 3. Local Override (Optional)

```bash
# Copy template jika perlu override .env
cp env.local.example .env.local
```

---

## 🔑 Environment Variables yang Tersedia

### 📡 API Configuration
```env
BASE_API_URL=http://localhost:8000/api
```
- **Development:** `http://localhost:8000/api`
- **Production:** `https://siprenpas.my.id/api`

### 🖥️ Node.js Runtime
```env
NODE_ENV=development  # atau production
PORT=3000
```
- Hanya diperlukan jika menggunakan Node.js runtime (tanpa static export)

### 🗺️ Sitemap & Webhook
```env
SITEMAP_REGENERATE_SECRET=your-secret-key-here
WEBHOOK_PORT=3001
```
- `SITEMAP_REGENERATE_SECRET`: Generate dengan `openssl rand -hex 32`
- `WEBHOOK_PORT`: Port untuk webhook server (default: 3001)

### 🌐 Public Variables (Client-side)
```env
NEXT_PUBLIC_API_URL=https://siprenpas.my.id/api
```
- Variables dengan prefix `NEXT_PUBLIC_` akan diekspos ke browser
- ⚠️ **Jangan expose sensitive data!**

---

## 🔒 Security Best Practices

1. ✅ **JANGAN commit file `.env` ke git**
   - Sudah di-ignore di `.gitignore`
   
2. ✅ **Gunakan random string yang kuat untuk secrets**
   ```bash
   openssl rand -hex 32
   ```

3. ✅ **Gunakan HTTPS di production**
   ```env
   BASE_API_URL=https://siprenpas.my.id/api
   ```

4. ✅ **Jangan expose secrets sebagai NEXT_PUBLIC_**
   - Secrets hanya untuk server-side

5. ✅ **Setup environment variables di hosting secara manual**
   - Jangan upload file `.env` ke hosting
   - Setup via control panel hosting atau `.env.production` di server

---

## 📦 Prioritas Load Environment Variables

Next.js akan load environment variables dengan urutan berikut (dari prioritas terendah ke tertinggi):

1. `.env` - Default untuk semua environments
2. `.env.development` - Development only
3. `.env.production` - Production only
4. `.env.local` - Local overrides (highest priority, tidak di-commit)

**Contoh:**
- `.env` → `BASE_API_URL=http://localhost:8000/api`
- `.env.local` → `BASE_API_URL=http://127.0.0.1:8000/api` ✅ (akan digunakan)

---

## 🧪 Testing Environment Variables

Cek apakah environment variables ter-load dengan benar:

```javascript
// Di server-side (getServerSideProps, API routes)
console.log(process.env.BASE_API_URL)

// Di client-side (harus prefix NEXT_PUBLIC_)
console.log(process.env.NEXT_PUBLIC_API_URL)
```

---

## 📝 Checklist Setup

- [ ] Copy `env.example` menjadi `.env` untuk development
- [ ] Copy `env.production.example` menjadi `.env.production` untuk production
- [ ] Update `BASE_API_URL` sesuai environment
- [ ] Generate `SITEMAP_REGENERATE_SECRET` yang kuat (production)
- [ ] Setup environment variables di hosting (jika Node.js runtime)
- [ ] Pastikan file `.env` tidak di-commit ke git
- [ ] Test aplikasi dengan environment variables yang baru

---

## ❓ Troubleshooting

### Problem: Environment variable tidak ter-load
**Solusi:**
1. Pastikan file `.env` ada di root project
2. Restart development server setelah update `.env`
3. Pastikan tidak ada typo di nama variable
4. Untuk `NEXT_PUBLIC_*`, harus restart server

### Problem: Variable undefined di client-side
**Solusi:**
1. Pastikan variable menggunakan prefix `NEXT_PUBLIC_`
2. Pastikan rebuild setelah menambah variable baru
3. Pastikan tidak ada typo

### Problem: Secret ter-expose di browser
**Solusi:**
1. Jangan gunakan prefix `NEXT_PUBLIC_` untuk secrets
2. Hanya gunakan secrets di server-side (API routes, getServerSideProps)
3. Pastikan `.env` tidak di-upload ke hosting

---

## 🔗 Reference

- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [Environment Variables Best Practices](https://nextjs.org/docs/basic-features/environment-variables#best-practices)











