# Meja Guru (@dari.mejaguru)

Konten untuk guru SD/MI dengan host **Pak Arif** (guru baru kelas 3B, kacamata putih berkilat). Tagline: "Sekolah Kita, Cerita Kita".
Aturan karakter dan konten ada di **`02-mesin-video-pak-arif/CLAUDE.md`**. Baca itu dulu.

## Isi folder
| Folder | Isinya | Status |
|---|---|---|
| `01-karakter-dan-aset/character-sheet/` | Gambar semua tokoh (Bima, Dimas, Nara, Sasa, kepsek, ibu Dimas) dan acuan semua tokoh | ✅ Selesai |
| `01-karakter-dan-aset/Paket-Awal-Mejaguru/` | Paket awal: `MULAI-DI-SINI.md`, `PROMPT-ASET.md`, acuan, tokoh dasar | ✅ Selesai |
| `01-karakter-dan-aset/Aset-Mejaguru-karakter/` | Aset tambahan: tokoh tampak belakang, murid, contoh adegan | ✅ Selesai |
| `02-mesin-video-pak-arif/` | **Kode** video Remotion Pak Arif + hasil video perkenalan IG/TikTok + foto profil | 🔧 Murid 3D + kelas berisi 20 murid sudah ada (`Murid-Model`, `Kelas-Penuh`), mesin video `buat-video` sudah 3D |
| `03-episode-dan-naskah/format-serial-3-bagian.md` | Format serial: 3 bagian + gabungan YouTube | ✅ |
| `03-episode-dan-naskah/ide-youtube-10-menit.md` | 10 ide video YouTube 10 menit beralur, dari kebijakan sampai cara mengajar di kelas (16:9) | ✅ Ide siap · ⬜ pilih ide pertama |
| `03-episode-dan-naskah/paket-bulan-1/` | Seri 3-10 Musim 1 (21 Des 2026 – 12 Feb 2027): naskah 24 video + `rujukan-riset.md` (tautan PDF), caption & tagar IG/TikTok/YT, cara buat & jadwalkan | ✅ Naskah siap · ✅ Perintah `buat-video` jadi (pratinjau Video 1 sudah dites) · ✅ Video 1 (MG-01.mp4) jadi dengan suara Achird · 🔧 Video 2-12 belum, riset perlu dicek |
| `03-episode-dan-naskah/episode-01/` | Episode 1 + cover | ✅ Selesai |
| `03-episode-dan-naskah/rekaman-suara/` | 4 rekaman suara (30 Nov dan 2 Des) | 🔧 Belum jadi video |
| `03-episode-dan-naskah/youtube-dari-kebijakan-ke-kelas/` | Seri YouTube 10 menit "Dari Kebijakan ke Kelas" (visual campuran 3D + buku tulis 2D) | 🔧 Video 1: naskah draf 1 disetujui, mesin `buat-youtube` jadi, tes Babak 1-2 dirender (±2 menit, render ±6 menit) |
| `03-episode-dan-naskah/youtube-kurikulum-MI/` | Video YouTube "5 salah paham kurikulum MI" + thumbnail, deskripsi, subtitle | ✅ Selesai |
| `04-aplikasi-web/` | Aplikasi web kecil Meja Guru + ZIP untuk Cloudflare | ✅ |
| `05-produk-digital/` | Paket Main Perkalian Kelas 3 (PDF) | ✅ Selesai |
| `06-dokumen-dan-skill-claude/dokumen/` | Salinan Word 6 dokumen dari Claude: Konsep Final, Konsep, Panduan Identitas, 30 Ide Konten, Cerita Musim 1, Panduan Video Claude Code | ✅ Disalin 19 Des 2026 |
| `06-dokumen-dan-skill-claude/skill/` | Salinan skill `mejaguru-konten` dan `style-mejaguru` (SKILL.md) | ✅ Disalin 19 Des 2026 |
| `07-otomasi-cloud/` | Otomasi GitHub Actions + bot Telegram: storyboard → setuju → render → unggah. Panduan: `PANDUAN-SETUP-GRATIS.md` | ✅ Jalan · ⏸️ TikTok dimatikan (26 Des 2026) · ✅ Instagram & Facebook lewat Buffer (28 Des 2026) |

## Belum dikerjakan (urut dari yang paling penting)
1. **Seri 3-10:** baca 10 rujukan riset (tautan di `paket-bulan-1/rujukan-riset.md`), jalankan `npm run buat-video -- <nomor>` untuk 24 video, cek hasilnya, lalu jadwalkan. Panduannya ada di `paket-bulan-1/cara-buat-dan-jadwalkan.md`.
1. **Putuskan gaya gambar final.** `CLAUDE.md` menyebut 3D low poly, sedangkan `format-serial-3-bagian.md` menyebut flat 2D.
2. Pilih masalah kelas untuk Seri 1, lalu tulis naskah 3 bagian.
3. Cek 4 rekaman di `rekaman-suara/` dan tentukan masuk ke bagian seri yang mana.
4. Render Bagian 1, 2, 3, lalu versi gabungan YouTube.
5. Siapkan produk digital berikutnya untuk dijual bersama seri.

## Cara menjalankan bagian kode
Buka terminal di `02-mesin-video-pak-arif`, ketik `npm run studio`. Kalau error, ketik `npm install` dulu. Untuk render: `npm run render`. Untuk video Paket Bulan 1: `npm run buat-video -- <nomor>` (panduan di `03-episode-dan-naskah/paket-bulan-1/cara-buat-dan-jadwalkan.md`).

## Prompt untuk Antigravity
Salin dan tempel:

```
Baca AGENTS.md dan ANTRIAN-KERJA.md di D:\Internet. Ambil SATU tugas paling atas untuk proyek 02_MEJA-GURU, jelaskan dulu rencanamu dalam 3-5 poin sederhana, dan tunggu aku bilang "oke" sebelum mengubah file.
```
