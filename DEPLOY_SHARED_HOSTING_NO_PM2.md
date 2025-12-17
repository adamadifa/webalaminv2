# 🚀 Deploy Next.js ke Shared Hosting TANPA PM2

## 📋 Masalah: Shared Hosting Tidak Ada PM2

PM2 biasanya tidak tersedia di shared hosting standar. Berikut alternatif untuk menjalankan Next.js di shared hosting:

---

## 🔧 Alternatif untuk Menjalankan Next.js

### Opsi 1: Menggunakan Control Panel Hosting (Recommended) ✅

Kebanyakan shared hosting dengan Node.js support punya process manager di control panel:

#### A. cPanel dengan Node.js Selector

1. Login ke cPanel
2. Cari "Setup Node.js App" atau "Node.js Selector"
3. Create new application:
   - **Node.js version:** Pilih versi yang support (18+)
   - **Application mode:** Production
   - **Application root:** `/public_html` atau `/home/username/domain.com`
   - **Application startup file:** `server.js` atau `package.json`
   - **Application URL:** Domain Anda
4. Set environment variables di control panel
5. Start application dari control panel

#### B. Plesk dengan Node.js

1. Login ke Plesk
2. Pilih domain → **Node.js**
3. Enable Node.js untuk domain
4. Set:
   - **Node.js version:** 18+
   - **Application root:** Path ke project
   - **Application startup file:** `server.js`
   - **Application mode:** Production
5. Set environment variables
6. Deploy application

#### C. Custom Process Manager dari Hosting

Banyak shared hosting menyediakan process manager mereka sendiri. Check documentation hosting Anda.

---

### Opsi 2: Menggunakan `nohup` (Basic) ⚠️

Jika hosting menyediakan SSH access dan tidak ada process manager:

```bash
# Install dependencies
npm install --production

# Run dengan nohup (akan terus berjalan setelah logout)
nohup npm start > app.log 2>&1 &

# Cek proses
ps aux | grep node

# Stop proses
pkill -f "next start"
```

**Keterbatasan:**

- ❌ Tidak ada auto-restart jika crash
- ❌ Tidak ada monitoring
- ❌ Sulit manage multiple apps
- ⚠️ Proses bisa mati jika server restart

---

### Opsi 3: Menggunakan `forever` (Better) ✅

`forever` lebih ringan dari PM2 dan mudah diinstall:

```bash
# Install forever secara global
npm install -g forever

# Run aplikasi
forever start -a -l forever.log -o out.log -e err.log npm start

# Stop aplikasi
forever stop npm start

# List running apps
forever list

# Restart aplikasi
forever restart npm start
```

**Keuntungan:**

- ✅ Auto-restart jika crash
- ✅ Logging ke file
- ✅ Lebih ringan dari PM2
- ✅ Tidak perlu root access

**Setup forever di shared hosting:**

```bash
# 1. Install forever
npm install -g forever

# 2. Start aplikasi
forever start -a -l forever.log -o out.log -e err.log npm start

# 3. Setup auto-start saat server restart (jika bisa)
# Tambahkan ke crontab atau startup script hosting
```

---

### Opsi 4: Menggunakan `screen` atau `tmux` (Manual)

Untuk testing atau development:

```bash
# Install screen (jika belum ada)
# Screen sudah built-in di kebanyakan Linux

# Create new screen session
screen -S nextjs-app

# Run aplikasi
npm start

# Detach: Ctrl+A, kemudian D

# Reattach ke session
screen -r nextjs-app

# List sessions
screen -ls

# Kill session
screen -X -S nextjs-app quit
```

**Keterbatasan:**

- ❌ Tidak auto-restart
- ❌ Manual management
- ❌ Bisa mati saat logout jika tidak detach dengan benar

---

### Opsi 5: Menggunakan Systemd (VPS/Root Access Only)

Jika hosting adalah VPS dengan root access:

```bash
# Create service file
sudo nano /etc/systemd/system/nextjs-app.service
```

Isi file service:

```ini
[Unit]
Description=Next.js App
After=network.target

[Service]
Type=simple
User=your-username
WorkingDirectory=/path/to/your/app
Environment=NODE_ENV=production
Environment=PORT=3000
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable dan start:

```bash
sudo systemctl enable nextjs-app
sudo systemctl start nextjs-app
sudo systemctl status nextjs-app
```

**Note:** Ini hanya untuk VPS dengan root access, tidak untuk shared hosting biasa.

---

## 🎯 Rekomendasi untuk Shared Hosting

### Jika Control Panel Support Node.js:

**Gunakan Opsi 1** - Control Panel Process Manager ✅

- Mudah digunakan
- Terintegrasi dengan hosting
- Auto-restart biasanya sudah di-handle

### Jika Tidak Ada Control Panel Process Manager:

**Gunakan Opsi 3** - Forever ✅

- Ringan dan mudah
- Auto-restart jika crash
- Tidak perlu root access
- Cocok untuk shared hosting

### Jika Forever Tidak Bisa Diinstall:

**Gunakan Opsi 2** - Nohup ⚠️

- Basic tapi bisa jalan
- Hati-hati karena tidak auto-restart

---

## 📝 Setup Forever di Shared Hosting (Step by Step)

### 1. Install Forever

```bash
# SSH ke hosting
npm install -g forever

# Verifikasi install
forever --version
```

### 2. Setup Application

```bash
# Masuk ke folder aplikasi
cd /path/to/your/app

# Install dependencies
npm install --production

# Build aplikasi
npm run build
```

### 3. Start dengan Forever

```bash
# Start aplikasi
forever start -a -l forever.log -o out.log -e err.log npm start

# Verifikasi berjalan
forever list

# Cek logs
tail -f out.log
```

### 4. Setup Auto-Start (jika hosting support crontab)

```bash
# Edit crontab
crontab -e

# Tambahkan line ini (start saat boot)
@reboot cd /path/to/your/app && /usr/bin/forever start -a -l forever.log -o out.log -e err.log npm start
```

**Atau** buat startup script di hosting (jika ada opsi startup script).

---

## 🔄 Update `ecosystem.config.js` untuk Forever

Buat file `forever.json` untuk konfigurasi forever:

```json
{
  "uid": "nextjs-app",
  "append": true,
  "watch": false,
  "script": "npm",
  "args": ["start"],
  "sourceDir": "/path/to/your/app",
  "logFile": "./logs/forever.log",
  "outFile": "./logs/out.log",
  "errFile": "./logs/err.log"
}
```

Jalankan:

```bash
forever start forever.json
```

---

## 🛠️ Troubleshooting

### Problem: Forever tidak terinstall

**Solusi:**

```bash
# Install di project folder (jika global gagal)
npm install forever --save-dev

# Jalankan dengan npx
npx forever start npm start
```

### Problem: Aplikasi tidak auto-restart setelah crash

**Solusi:**

1. Pastikan menggunakan `forever` atau process manager dari hosting
2. Setup crontab atau startup script untuk restart otomatis

### Problem: Port sudah digunakan

**Solusi:**

1. Check port yang digunakan:
   ```bash
   lsof -i :3000
   ```
2. Kill process lama:
   ```bash
   kill -9 <PID>
   ```
3. Atau ubah PORT di `.env.production`:
   ```env
   PORT=3001
   ```

### Problem: Permission denied

**Solusi:**

```bash
# Pastikan folder aplikasi bisa diakses
chmod -R 755 /path/to/your/app

# Pastikan bisa execute npm
chmod +x /usr/bin/npm
```

---

## ✅ Checklist Deployment Tanpa PM2

- [ ] Cek apakah hosting punya Node.js process manager di control panel
- [ ] Install forever (jika tidak ada process manager)
- [ ] Build aplikasi (`npm run build`)
- [ ] Setup environment variables (`.env.production`)
- [ ] Start aplikasi (forever atau process manager)
- [ ] Test akses ke website
- [ ] Setup auto-start (crontab atau startup script)
- [ ] Monitor logs untuk memastikan aplikasi berjalan
- [ ] Setup reverse proxy (jika diperlukan)
- [ ] Test restart aplikasi untuk memastikan auto-restart bekerja

---

## 📚 Referensi Command

### Forever Commands:

```bash
# Start
forever start npm start

# Stop
forever stop npm start

# Restart
forever restart npm start

# List
forever list

# Logs
forever logs

# Stop all
forever stopall
```

### Nohup Commands:

```bash
# Start
nohup npm start > app.log 2>&1 &

# Stop (cari PID dulu)
ps aux | grep node
kill -9 <PID>
```

---

## 💡 Tips

1. **Monitor Logs:** Selalu monitor log aplikasi untuk memastikan tidak ada error
2. **Resource Monitoring:** Pastikan aplikasi tidak menggunakan terlalu banyak memory/CPU
3. **Auto-Start:** Setup auto-start agar aplikasi restart otomatis setelah server restart
4. **Backup:** Backup aplikasi dan environment variables secara berkala
5. **Update:** Update dependencies dan Next.js secara berkala untuk security patches
