# Panduan Setup Otomasi Cloud Meja Guru (100% Gratis · Jalan Saat Laptop Mati)

Sistem ini membuat alur **Storyboard → Persetujuan HP → Render Cloud → Persetujuan HP → Upload Terjadwal 17:00 WIB** berjalan otomatis **24/7 walaupun laptop mati**, tanpa biaya bulanan (Rp0):

- **Short:** setiap hari pukul **17:00 WIB** (YouTube Shorts, Instagram Reels, Facebook Reels)
- **Video Panjang (16:9):** seminggu 2x (**Selasa & Jumat**) pukul **17:00 WIB** (YouTube & Facebook Video)
- **Kendali HP:** Bot Telegram (tinggal klik tombol `✅ Setuju & Mulai Render` dan `🚀 Setuju Upload`)

---

## Ringkasan 4 Layanan Gratis yang Dipakai
1. **Telegram Bot** (gratis selamanya) → tombol persetujuan & pratinjau langsung di HP.
2. **GitHub Actions** (gratis) → jadwal 08:00 & 17:00 WIB, generate storyboard Gemini, render Remotion, dan upload ke 4 platform.
3. **Cloudflare Workers** (gratis 100.000 request/hari) → penerima klik tombol dari HP 24/7 walaupun laptop mati.
4. **Google Gemini API + API Resmi YT/Meta/TikTok** (gratis).

> **Tips Kuota Gratis:** Jika repo GitHub dibuat **Private**, kuota gratis GitHub Actions adalah **2.000 menit/bulan**. Jika repo dibuat **Public** (semua kunci API tetap 100% aman di menu *GitHub Secrets* dan tidak pernah masuk kode), menit GitHub Actions **UNLIMITED gratis** dan URL video rilis sementara otomatis bisa dibaca langsung oleh Instagram Graph API!

---

## Langkah 1 · Buat Bot Telegram di HP (2 Menit)
1. Buka Telegram di HP → cari **@BotFather** → ketik `/newbot`.
2. Beri nama (misal `Asisten Meja Guru`) dan username (misal `mejaguru_auto_bot`).
3. Simpan **`TELEGRAM_BOT_TOKEN`** yang diberikan BotFather.
4. Cari bot **@userinfobot** di Telegram → klik Start → catat angka **Id** kamu sebagai **`TELEGRAM_CHAT_ID`** (agar hanya HP kamu yang bisa menyetujui render/upload).

---

## Langkah 2 · Upload Proyek ke GitHub (5 Menit)
1. Buat repository baru di [github.com/new](https://github.com/new) (misal nama: `meja-guru-auto`).
2. Di terminal folder `d:\Internet\02_MEJA-GURU`, jalankan:
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "Setup otomasi cloud Meja Guru"
   git remote add origin https://github.com/USERNAME_KAMU/meja-guru-auto.git
   git push -u origin main
   ```
   *(File `.env` dan video `.mp4` besar otomatis diabaikan oleh `.gitignore`, aman!)*
3. Di halaman repo GitHub → **Settings → Secrets and variables → Actions → New repository secret**, masukkan secret wajib dulu:
   - `GEMINI_API_KEY` (dari [aistudio.google.com](https://aistudio.google.com))
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
4. Buat **GitHub Personal Access Token** (sekali saja untuk Cloudflare Worker):
   - Buka GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   - Pilih repo `meja-guru-auto` saja → Permissions: **Actions (Read and write)** & **Contents (Read-only)**.
   - Simpan token ini sebagai `GITHUB_TOKEN` (untuk Langkah 3).

---

## Langkah 3 · Deploy Jembatan Persetujuan HP ke Cloudflare Workers (3 Menit)
1. Buka terminal di `d:\Internet\02_MEJA-GURU\07-otomasi-cloud\bot-telegram-worker`:
   ```powershell
   npm install
   npx wrangler login
   npx wrangler deploy
   ```
2. Simpan alamat Worker yang muncul (misal `https://mejaguru-bot-persetujuan.USERNAME.workers.dev`).
3. Isi secret Worker (jalankan satu per satu):
   ```powershell
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler secret put GITHUB_REPO
   npx wrangler secret put TELEGRAM_WEBHOOK_SECRET
   ```
   - `GITHUB_REPO` diisi format `username/meja-guru-auto`
   - `TELEGRAM_WEBHOOK_SECRET` bebas isi kata sandi acak (misal `mejaguru2026rahasia`)
4. Aktifkan webhook sekali klik — buka di browser:
   ```
   https://mejaguru-bot-persetujuan.USERNAME.workers.dev/setup-webhook?key=mejaguru2026rahasia
   ```
5. Coba kirim `/menu` ke bot Telegram kamu di HP! Sekarang tombol persetujuan aktif 24/7 walau laptop mati.

---

## Langkah 4 · Hubungkan 4 Platform Upload Gratis (Bisa Bertahap!)
Kamu **tidak wajib** mengisi keempatnya sekaligus. Platform yang belum diisi tidak akan error — bot Telegram otomatis mengirim file video + caption siap salin ke HP untuk platform yang belum dihubungkan!

### 1. YouTube (Shorts & Video Panjang — Jadwal 17:00 WIB Otomatis)
1. Buka [console.cloud.google.com](https://console.cloud.google.com) → buat project baru → aktifkan **YouTube Data API v3**.
2. Menu **OAuth consent screen** → External → tambahkan email akun YouTube Meja Guru di *Test users*.
3. Menu **Credentials → Create Credentials → OAuth client ID → Web application** → tambahkan Authorized redirect URI: `http://localhost:53682/callback`.
4. Salin `YOUTUBE_CLIENT_ID` dan `YOUTUBE_CLIENT_SECRET` ke `07-otomasi-cloud/.env`, lalu jalankan sekali di laptop:
   ```powershell
   node 07-otomasi-cloud/scripts/dapatkan-token-youtube.mjs
   ```
5. Masukkan 3 nilai ke **GitHub Secrets**: `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`.

### 2. Facebook Page & Instagram Reels (Meta Graph API — Gratis)
1. Pastikan akun **Instagram Profesional (Business/Creator)** sudah terhubung ke **Facebook Page** Meja Guru.
2. Buka [developers.facebook.com](https://developers.facebook.com) → buat App (Business) → tambahkan **Facebook Login for Business** / **Facebook Login** → di *Valid OAuth Redirect URIs* masukkan:
   ```
   https://mejaguru-bot-persetujuan.belajarai124.workers.dev/oauth/callback
   ```
3. Jalankan sekali di laptop (skrip akan meminta `META_APP_ID` & `META_APP_SECRET`, membuka browser Login → Allow, lalu otomatis menghasilkan Never-Expiring Page Token + ID FB & IG):
   ```powershell
   node 07-otomasi-cloud/scripts/dapatkan-token-meta.mjs
   ```
4. Masukkan 3 nilai hasil skrip ke **GitHub Secrets**:
   - `META_PAGE_ACCESS_TOKEN`
   - `FACEBOOK_PAGE_ID`
   - `INSTAGRAM_ACCOUNT_ID`
   *(Facebook langsung dijadwalkan 17:00 WIB saat kamu klik setuju; Instagram otomatis dipublish oleh cron cloud tepat jam 17:00 WIB!)*

### 2B. Instagram & Facebook lewat Buffer (disarankan, tidak perlu token Meta)
Kalau secret `BUFFER_API_KEY` terisi, Instagram dan Facebook ditayangkan lewat Buffer. Jadwalnya disimpan di Buffer, jadi tetap tayang pukul 17.00 WIB walaupun cron GitHub terlambat. Kalau kosong, otomasi memakai token Meta di atas.
1. Di [buffer.com](https://buffer.com), hubungkan Instagram `@dari.mejaguru` (harus Kreator atau Bisnis) dan Halaman Facebook Meja Guru. Paket gratis maksimal 3 akun medsos.
2. Buka [Settings → API](https://publish.buffer.com/settings/api), lalu buat kunci dengan izin `account:read`, `posts:read`, `posts:write`, `assets:read`, `assets:write`.
3. Simpan di **GitHub Secrets** repo `auto-medsos` dengan nama `BUFFER_API_KEY`. Jangan kirim lewat chat.
4. Di tab **Actions**, jalankan **05 - Cek Sambungan Buffer**. Hasilnya masuk ke Telegram dan tidak ada yang ditayangkan.

Nama akun yang dicari ada di `akunBuffer` pada `antrean-jadwal.json`. Kalau nama Halaman Facebook berbeda, ubah di sana.

**Pemicu cadangan:** bot Cloudflare ikut memicu jadwal tayang setiap pukul 17.05 WIB. Dipasang dengan `npx wrangler deploy --keep-vars` di folder `bot-telegram-worker`.

### 3. TikTok (TikTok Content Posting API — Gratis) · DIMATIKAN sejak 26 Des 2026
> Lewati bagian ini. Kalau mau menyalakan lagi: ikuti langkah di bawah, lalu tambahkan `"tiktok"` ke `jadwal.short.platform` di `antrean-jadwal.json`.

1. Buka [developers.tiktok.com](https://developers.tiktok.com) → buat App (Sandbox) → aktifkan **Login Kit** & **Content Posting API** → tambahkan akun TikTok Meja Guru di **Target Users**.
2. Di pengaturan App / Login Kit (Web), masukkan URL HTTPS berikut (sudah aktif di Cloudflare Worker):
   - **Redirect URI:** `https://mejaguru-bot-persetujuan.belajarai124.workers.dev/oauth/callback`
   - **Terms of Service URL:** `https://mejaguru-bot-persetujuan.belajarai124.workers.dev/terms`
   - **Privacy Policy URL:** `https://mejaguru-bot-persetujuan.belajarai124.workers.dev/privacy`
3. Jalankan sekali di laptop (skrip akan meminta `TIKTOK_CLIENT_KEY` & `TIKTOK_CLIENT_SECRET`, membuka browser Login → Authorize, lalu mencetak 4 secret siap salin):
   ```powershell
   node 07-otomasi-cloud/scripts/dapatkan-token-tiktok.mjs
   ```
4. Masukkan 4 nilai ke **GitHub Secrets**: `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `TIKTOK_REFRESH_TOKEN`, `TIKTOK_PUBLISH_MODE` (`INBOX`).
   Mode `INBOX` membuat video masuk ke **Inbox/Draft aplikasi TikTok di HP kamu tepat jam 17:00 WIB** (langsung jalan gratis tanpa harus menunggu audit app). Setelah app lolos audit TikTok, ubah `TIKTOK_PUBLISH_MODE` menjadi `DIRECT` (dan jalankan skrip ulang dengan `--direct`).

---

## Cara Pakai Sehari-hari (Dari HP Saja, Laptop Boleh Mati)
- **Jam 08:00 WIB:** Bot Telegram kirim storyboard Short hari ini (+ Video Panjang tiap Selasa & Jumat).
- **Dari HP:** Klik `✅ Setuju & Mulai Render` (atau `🔄 Buat Ulang AI`, atau balas `/revisi_short ganti pembukaannya`).
- **Selesai Render:** Bot kirim pratinjau video ke HP → kamu klik `🚀 Setuju Upload (Jadwal 17:00 WIB)`.
- **Jam 17:00 WIB:** Video otomatis tayang di YouTube, Facebook, dan Instagram, lalu bot kirim laporan link ke HP!
- Video yang sudah disetujui tetapi belum tayang pindah ke `menungguTayang` di `antrean-jadwal.json` saat storyboard berikutnya dibuat, jadi tetap dicoba ulang dan dilaporkan pukul 17.05.
- Satu Short per hari: kalau tanggalnya sudah terisi, video berikutnya otomatis memakai tanggal kosong terdekat. Tanggal pastinya tertulis di pesan Telegram.
- Ingin ubah hari Video Panjang atau nomor antrean? Cukup edit [antrean-jadwal.json](file:///d:/Internet/02_MEJA-GURU/07-otomasi-cloud/antrean-jadwal.json).
- Kalau bot mengirim `❌ Gagal menyiapkan storyboard`, balas `/buat_short` atau `/buat_panjang` untuk mencoba lagi. Kalau semua model Gemini gagal, perbarui daftar `MODEL_TEKS` di `scripts/buat-storyboard.mjs`.
