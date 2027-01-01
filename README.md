# Meja Guru (@dari.mejaguru)

Konten untuk guru SD/MI dengan host **guru baru** kelas 3B berkacamata putih berkilat (nama kerja di kode: Pak Arif, tidak disebut di video). Tagline: "Sekolah Kita, Cerita Kita".
Aturan karakter dan konten ada di **`02-mesin-video-pak-arif/CLAUDE.md`**. Baca itu dulu.

## Isi folder
| Folder | Isinya | Status |
|---|---|---|
| `01-karakter-dan-aset/character-sheet/` | Gambar semua tokoh (Bima, Dimas, Nara, Sasa, kepsek, ibu Dimas) dan acuan semua tokoh | ✅ Selesai |
| `01-karakter-dan-aset/Paket-Awal-Mejaguru/` | Paket awal: `MULAI-DI-SINI.md`, `PROMPT-ASET.md`, acuan, tokoh dasar | ✅ Selesai |
| `01-karakter-dan-aset/Aset-Mejaguru-karakter/` | Aset tambahan: tokoh tampak belakang, murid, contoh adegan | ✅ Selesai |
| `02-mesin-video-pak-arif/` | **Kode** video Remotion 3D guru baru + Pak Hadi + 20 murid (`Murid-Model`, `Kelas-Penuh`, `ShortsPaket`) + foto profil 3D | ✅ Jalan · 🔧 Upgrade Hook 2027 & Dual-Voice |
| `03-episode-dan-naskah/format-serial-3-bagian.md` | Format serial: 3 bagian + gabungan YouTube | ✅ |
| `03-episode-dan-naskah/ide-youtube-10-menit.md` | 10 ide video YouTube 10 menit beralur, dari kebijakan sampai cara mengajar di kelas (16:9) | ✅ Ide siap |
| `03-episode-dan-naskah/paket-bulan-1/` | Naskah & caption Shorts + `rujukan-riset.md`, Video 1–10 sudah tayang; dilanjutkan batch pertumbuhan Januari 2027 (`J01` dst.) | ✅ Aktif |
| `03-episode-dan-naskah/episode-01/` | Episode 1 + cover | ✅ Selesai |
| `03-episode-dan-naskah/rekaman-suara/` | 4 rekaman suara (30 Nov dan 2 Des) | 🔧 Belum jadi video |
| `03-episode-dan-naskah/youtube-dari-kebijakan-ke-kelas/` | Seri YouTube 10 menit "Dari Kebijakan ke Kelas" (visual campuran 3D + buku tulis 2D) | ✅ Video 1–3 dirender (auto-panjang dijeda Jan 2027) |
| `03-episode-dan-naskah/youtube-kurikulum-MI/` | Video YouTube "5 salah paham kurikulum MI" + thumbnail, deskripsi, subtitle | ✅ Selesai |
| `04-aplikasi-web/` | Aplikasi web kecil Meja Guru. Tayang di https://dari-mejaguru.pages.dev (akun Cloudflare yang terhubung ke laptop, sejak 31 Des 2026). `mejaguru.pages.dev` masih versi lama, akunnya belum ketemu | ✅ |
| `05-produk-digital/` | Paket Main Perkalian Kelas 3 (PDF v2) | ✅ Selesai |
| `06-dokumen-dan-skill-claude/dokumen/` | Salinan Word 6 dokumen dari Claude: Konsep Final, Konsep, Panduan Identitas, 30 Ide Konten, Cerita Musim 1, Panduan Video Claude Code | ✅ Disalin 19 Des 2026 |
| `06-dokumen-dan-skill-claude/skill/` | Salinan skill lama `mejaguru-konten` dan `style-mejaguru` (2D, Bu Laras). Arsip: aturan yang berlaku ada di `CLAUDE.md` | 📦 Arsip |
| `07-otomasi-cloud/` | Otomasi GitHub Actions + bot Telegram: storyboard → setuju → render → unggah. Panduan: `PANDUAN-SETUP-GRATIS.md` | ✅ Jalan · ⏸️ TikTok nonaktif (keputusan pemilik) · ✅ YouTube + IG/FB lewat Buffer |
| `08-kampanye-jam-pertama/` | Kampanye "Dari Kurikulum ke Jam Pelajaran Pertama": Shorts, Reels, video panjang, subtitle, thumbnail, teks unggahan (`TEKS-UNGGAHAN.md`), dokumen audit | ✅ Sudah tayang YouTube (31 Des 2026) |
| `09-strategi-pertumbuhan-2027/` | Sistem pertumbuhan **YouTube Januari 2027** (audit live, strategi 4 pilar & 6 eksperimen, kalender, bank 30 ide, naskah M1, dashboard, skrip `yt-dlp` & QA otomatis) | ✅ Aktif (1 Jan 2027) |

## Fokus Utama Januari 2027
1. **Grow YouTube Subscribers (`@dari.mejaguru`)** — mendongkrak *Tetap menonton* Shorts dari 51,4% → ≥70% dan *Halaman channel* dari 0,1% → ≥2% lewat komedi guru/murid, serial *Misi 16 Murid Kelas 3B*, dan dual-voice Guru Baru + Pak Hadi.
2. **Ritme produksi sehat:** 5 YouTube Shorts unggulan/minggu (Sen–Jum), auto-render Video Panjang AI dijeda sementara (hanya produksi video panjang/kompilasi terkurasi).
3. **Evaluasi rutin setiap Minggu:** jalankan `node 09-strategi-pertumbuhan-2027/scripts/tarik-metrik-youtube.mjs` dan perbarui laporan mingguan.

## Cara menjalankan bagian kode
Buka terminal di `02-mesin-video-pak-arif`, ketik `npm run studio`. Kalau error, ketik `npm install` dulu. Untuk render: `npm run render`. Untuk video Short: `npm run buat-video -- <nomor>`.

## Prompt untuk Antigravity
Salin dan tempel:

```
Baca AGENTS.md dan ANTRIAN-KERJA.md di D:\Internet. Ambil SATU tugas paling atas untuk proyek 02_MEJA-GURU, jelaskan dulu rencanamu dalam 3-5 poin sederhana, dan tunggu aku bilang "oke" sebelum mengubah file.
```
