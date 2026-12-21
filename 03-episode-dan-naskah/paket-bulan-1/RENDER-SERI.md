# Cara agen me-render satu seri

Pemilik cukup menulis: **"Render seri 3"** (atau seri 4-10). Agen mengikuti langkah ini.

| Seri | Nomor video |
|---|---|
| 3 | 1, 2, 3 |
| 4 | 4, 5, 6 |
| 5 | 7, 8, 9 |
| 6 | 10, 11, 12 |
| 7 | 13, 14, 15 |
| 8 | 16, 17, 18 |
| 9 | 19, 20, 21 |
| 10 | 22, 23, 24 |

Langkah (di folder `02_MEJA-GURU/02-mesin-video-pak-arif`):
1. Baca `AGENTS.md` dan `02-mesin-video-pak-arif/CLAUDE.md`.
2. Untuk tiap nomor: jalankan `npm run buat-video -- <nomor> --cek`. Tunjukkan judul, naskah suara, dan catatan "perlu dicek" secara singkat, lalu tunggu pemilik bilang "oke".
3. Setelah oke: jalankan `npm run buat-video -- <nomor> --ya` (sekitar 2 menit per video).
4. Lapor lokasi MP4 (`paket-bulan-1/video/MG-XX.mp4`), lalu lanjut ke nomor berikutnya.

Aturan:
- Jatah suara Gemini gratis: **10 permintaan per hari** (1 video pendek = 1 permintaan). Video yang audionya sudah ada di `paket-bulan-1/audio/` tidak memakai jatah.
- Jangan unggah atau posting apa pun.
- Jangan membuka, menampilkan, atau mengubah kunci API di `.env`.
- Kalau suara Achird ditolak atau muncul error, berhenti dan beri tahu pemilik. Jangan ganti suara.
