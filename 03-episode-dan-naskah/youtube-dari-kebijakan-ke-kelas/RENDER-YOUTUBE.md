# Cara agen membuat satu video YouTube 10 menit

Pemilik cukup menulis: **"Buat YouTube 01, ikuti 03-episode-dan-naskah/youtube-dari-kebijakan-ke-kelas/RENDER-YOUTUBE.md"** (ganti 01 dengan nomor folder episode).

Langkah:
1. Baca `AGENTS.md`, `02-mesin-video-pak-arif/CLAUDE.md`, dan naskah terbaru di folder episode (`naskah-draf-*.md`, ambil nomor draf terbesar).
2. Lengkapi `adegan.json` di folder episode supaya semua babak di naskah ada. Satu segmen = satu paragraf suara.
   - **Gaya tetap: 2D penuh, sama dengan video "5 Salah Paham Kurikulum MI"** (keputusan pemilik 19 Des 2026). Semua segmen `"jenis": "2d"`, jangan pakai 3D.
   - Isi halaman: `judul`, `baris` (gaya: tulis / kutipan / catatan; **tebal** = stabilo), `tangga`, `ikon` (emoji besar), `label` (tempelan kuning), `ucapan` ({siapa, teks, ikon}: gelembung bicara).
   - Contoh lengkap: `01-dari-kurikulum-ke-jam-pertama/adegan.json`.
3. Jalankan `npm run buat-youtube -- <folder> --cek` di folder `02-mesin-video-pak-arif`. Tunjukkan daftar segmen, lalu tunggu pemilik bilang "oke".
4. Setelah oke: jalankan `npm run buat-youtube -- <folder> --ya`. Render sekitar 3 menit per 1 menit video.
5. Lapor lokasi MP4 (`<folder>/video/<folder>.mp4`).

Aturan:
- **Jatah suara Gemini gratis: 10 permintaan per hari. 1 segmen = 1 permintaan.** Kalau jatah habis, perintah berhenti; suara yang sudah jadi tetap tersimpan. Jalankan lagi besok, maka hanya segmen yang belum bersuara yang diminta. Untuk tes tanpa menunggu: `--sampai=N` (hanya N segmen pertama).
- Jangan unggah atau posting apa pun.
- Jangan membuka, menampilkan, atau mengubah kunci API di `.env`.
- Kalau suara Achird ditolak (bukan karena jatah), berhenti dan beri tahu pemilik. Jangan ganti suara.
