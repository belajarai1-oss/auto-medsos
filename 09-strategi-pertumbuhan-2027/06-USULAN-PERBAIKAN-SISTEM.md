# 06 · Status Perbaikan Sistem & Kanal YouTube (Dieksekusi 1 Jan 2027)

Seluruh 5 prioritas teknis lokal di bawah telah **dieksekusi atas persetujuan pemilik pada 1 Januari 2027** (branch backup: `backup-lokal-2027-01-01`). Perubahan profil/upload di YouTube Studio disiapkan di [07-CEKLIS-YOUTUBE-STUDIO-5-MENIT.md](./07-CEKLIS-YOUTUBE-STUDIO-5-MENIT.md), dan `git push` ke GitHub menunggu persetujuan pemilik agar bot cloud ikut aktif memakai sistem baru.

| Prioritas | Status | Ringkasan Eksekusi |
| --- | --- | --- |
| **#1 Bersihkan sisa "Pak Arif" & `(perlu dicek)`** | ✅ Selesai (lokal) · ⬜ Manual 5 mnt di YT Studio | `caption-dan-tagar.md` lulus QA 100%; `naskah-12-video.md` dibersihkan; panduan YT Studio siap salin di `07-CEKLIS-YOUTUBE-STUDIO-5-MENIT.md` |
| **#2 Rem Auto-Panjang AI & Ritme 5 Short/Minggu** | ✅ Selesai | `antrean-jadwal.json`: `panjang.aktif = false`, `short.hari = Sen–Jum`, `nomorBerikutnya = 25` (`J01`); bug potong judul diperbaiki di `caption.mjs` |
| **#3 Sinkronisasi Repo Lokal vs `origin/main`** | ✅ Selesai | Backup branch `backup-lokal-2027-01-01` dibuat; fast-forward 33 commit `origin/main` sukses 0 konflik, 0 file hilang |
| **#4 Upgrade Mesin Short (Pak Hadi 3D, Dual-Voice, Hook Kuat)** | ✅ Selesai & Lulus QA | `ShortsPaket.tsx` + `buat-video.mjs` + `buat-storyboard.mjs` + 3 SFX komedi (`gagal`, `derit`, `gedebuk`); TypeScript 0 error; still QA `J01` & `J05` terverifikasi |
| **#5 Selaraskan Skill Global AI Usang** | ✅ Selesai | Banner pembaruan resmi 2027 ditambahkan di `mejaguru-konten` & `style-mejaguru`; `CLAUDE.md` & `.agents/rules/pegangan-karakter.md` tersinkron |

---

*(Detail rancangan awal per prioritas disimpan di bawah sebagai dokumentasi jejak perubahan.)*

---

## Prioritas 1 · Bersihkan Identitas Kanal YouTube & Sisa Nama "Pak Arif" (WAJIB SEGERA)
1. **Manual di YouTube Studio (`@dari.mejaguru`) — 5 menit:**
   - **Foto Profil Kanal:** Ganti avatar 2D lama (mata terlihat) dengan avatar 3D kacamata putih berkilat terbaru yang sudah jadi di `02-mesin-video-pak-arif/out/foto-profil-hijau.png` (atau varian krem/kuning) agar 100% selaras dengan video.
   - **Deskripsi About:** Hapus teks lama *"ikut cerita Pak Arif"* → ganti menjadi kisah **guru baru di Kelas 3B**, dan perbarui tautan `mejaguru.pages.dev` → `https://dari-mejaguru.pages.dev/`.
   - **Nama Tampilan Kanal:** Ubah `dari.mejaguru` menjadi **`Meja Guru`** (handle tetap `@dari.mejaguru`).
   - **Perbaiki Judul Terpotong:** Video `X8hkbitwCI0` (`"...Tanpa Alat Cangg"` → `"Pembelajaran Mendalam Kelas 3: Mengajar Perkalian Tanpa Alat Canggih"`).
   - **Buat 4 Playlist Resmi** dan masukkan 22 video yang sudah tayang:
     1. `Misi 16 Murid Kelas 3B`
     2. `Komedi & Keseharian Guru Baru (Shorts)`
     3. `Tingkah Lucu Murid Kelas 3B (Shorts)`
     4. `Serial Belajar Mengajar & Panduan Guru SD/MI`
2. **Otomatis di file naskah lokal (`03-episode-dan-naskah/paket-bulan-1/`):**
   - Bersihkan 21 temuan dari `cek-kualitas-naskah.mjs` di `caption-dan-tagar.md` dan `naskah-12-video.md` (sisa *"Pak Arif"* pada Video 10, 12, 16, 18 serta penanda `(perlu dicek)` yang terbawa ke deskripsi YouTube).

## Prioritas 2 · Rem Auto-Render Video Panjang AI & Optimalkan Ritme Shorts
- **Temuan audit:** Dua Video Panjang auto-AI terakhir (`008lLFdMAH0`, `X8hkbitwCI0`) mendapat **0 dan 1 view** (judul terpotong), sementara video panjang terkurasi `08-kampanye-jam-pertama` (`yA9ajwCJczc`) langsung meraih **47 views** dalam <24 jam.
- **Usulan perubahan di `07-otomasi-cloud/antrean-jadwal.json` & `scripts/lib/caption.mjs`:**
  - Ubah `jadwal.panjang.aktif` → `false` sementara selama Januari 2027 (video panjang/kompilasi hanya dibuat manual dengan kualitas tinggi dari serial Shorts yang terbukti ramai).
  - Ubah `jadwal.short.hari` → `["Sen", "Sel", "Rab", "Kam", "Jum"]` (5 YouTube Shorts unggulan/minggu; Sabtu untuk *Reply with a Short* / Polling, Minggu untuk evaluasi).
  - Perbaiki pemotongan judul YouTube di `caption.mjs` agar tidak memotong tengah kata (batas rapi ≤65 karakter).

## Prioritas 3 · Sinkronisasi Aman Repo Lokal vs `origin/main` (24 Commit Tertinggal)
- **Temuan audit:** Lokal tertinggal 24 commit dari `origin/main` (hasil kerja bot GitHub Actions 26–30 Des), sementara lokal memiliki folder baru `08-kampanye-jam-pertama/`, `PakHadi.tsx`, dan website terbaru `04-aplikasi-web/`.
- **Usulan aman:** Buat branch cadangan lokal dulu, lalu lakukan `git pull --rebase` secara hati-hati sehingga `PakHadi.tsx` dan `08-kampanye-jam-pertama/` menyatu bersih ke `origin/main` tanpa kehilangan satu file pun.

## Prioritas 4 · Upgrade Mesin `ShortsPaket` & Prompt `buat-storyboard.mjs` ke Gaya Komedi 2027
- Integrasikan **`PakHadi.tsx`** (3D) + suara kedua **Algenib** ke pipeline Short (`ShortsPaket.tsx` + `buat-video.mjs`) agar naskah dialog Guru Baru + Pak Hadi (`J05`, `J11`, `J14`, `J22`) bisa dirender otomatis di cloud.
- Tambahkan dukungan **tanpa sapaan wajib detik ke-5** di `buat-storyboard.mjs` agar eksperimen retensi **EXP-01** bisa dijalankan mulus.
- Opsional: integrasikan sinkronisasi kata `faster-whisper` (seperti di `08-kampanye-jam-pertama`) agar subtitle akurat 0,00 detik.

## Prioritas 5 · Selaraskan Skill Global AI yang Usang
- Perbarui catatan di skill global `mejaguru-konten` dan `style-mejaguru` agar tidak lagi memicu karakter 2D lama / Bu Laras / nama "Pak Arif", melainkan selalu mengacu pada `02-mesin-video-pak-arif/CLAUDE.md` dan `09-strategi-pertumbuhan-2027/`.
