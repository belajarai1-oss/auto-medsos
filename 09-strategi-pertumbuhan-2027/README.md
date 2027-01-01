# Meja Guru — Sistem Pertumbuhan YouTube Januari 2027

**Misi Bulan Ini:** **GROW SUBSCRIBERS YOUTUBE (`@dari.mejaguru`)** — organik 100%, Rp0 iklan, belum mengejar jualan produk atau monetisasi.  
**Keputusan Platform (1 Jan 2027):** **Fokus penuh YouTube** (No TikTok dulu sesuai keputusan pemilik). IG & FB yang sudah tersambung di Buffer cukup berjalan pasif tanpa menambah beban kerja.

**Baseline Aktual YouTube (1 Jan 2027, 18:44 WIB — Terverifikasi YouTube Studio & `yt-dlp`):**
- **Subscribers:** **16**
- **Penayangan 48 jam terakhir (realtime YT Studio):** **4.486 views** *(dengan lonjakan ~1.050 views/jam pada 1 jam terakhir setelah Short 1 Jan tayang)*
- **Penayangan 90 hari (YT Studio):** **16,3 rb** *(22 video publik: 18 Shorts, 4 Video Panjang; total hitungan `yt-dlp` 16.975 views, 124 likes, 9 komentar)*

## Peta Dokumen & Alat

| File | Fungsi | Kapan Dipakai |
| --- | --- | --- |
| [01-AUDIT-DAN-RISET-2027.md](./01-AUDIT-DAN-RISET-2027.md) | Audit 9 aspek proyek + data aktual 22 video YouTube + riset algoritma YouTube Shorts & Long-Form 2027 + evaluasi tools gratis | Rujukan dasar sebelum mengambil keputusan |
| [02-STRATEGI-PERTUMBUHAN-JAN-2027.md](./02-STRATEGI-PERTUMBUHAN-JAN-2027.md) | Positioning, 4 pilar konten, Bible karakter **guru baru**, strategi lolos 1.300-view ceiling YouTube Shorts, konversi subscriber, 6 eksperimen terkontrol, roadmap laptop baru | Panduan arah kreatif & eksperimen bulanan |
| [03-KALENDER-DAN-BANK-IDE-JAN-2027.md](./03-KALENDER-DAN-BANK-IDE-JAN-2027.md) | Jadwal produksi & tayang YouTube realistis 2–31 Jan 2027 + **30 ide konten siap eksekusi** (4 pilar) + alur kerja mingguan | Pegangan produksi harian/mingguan |
| [04-PAKET-NASKAH-SIAP-PRODUKSI-M1.md](./04-PAKET-NASKAH-SIAP-PRODUKSI-M1.md) | **7 naskah lengkap siap produksi** (Minggu 1–2 Jan 2027) kompatibel mesin Remotion 3D + metadata teroptimasi khusus YouTube Shorts (Judul A/B, Deskripsi, Pin Komentar, Related Video, Playlist) | Bahan langsung render & unggah setelah disetujui |
| [05-DASHBOARD-DAN-LAPORAN-MINGGUAN.md](./05-DASHBOARD-DAN-LAPORAN-MINGGUAN.md) | Baseline aktual YouTube 1 Jan 2027, template laporan mingguan (M1–M4), log eksperimen EXP-01 s.d. EXP-06 | Evaluasi rutin setiap Minggu sore |
| [05-DASHBOARD-PERTUMBUHAN.csv](./05-DASHBOARD-PERTUMBUHAN.csv) | Data metrik 22 video YouTube aktual hasil tarikan otomatis + kolom input YouTube Studio | Diperbarui mingguan via skrip otomatis |
| [06-USULAN-PERBAIKAN-SISTEM.md](./06-USULAN-PERBAIKAN-SISTEM.md) | 5 perbaikan teknis & identitas YouTube (sudah dieksekusi 1 Jan 2027) | Ceklis status perubahan sistem |
| [07-CEKLIS-YOUTUBE-STUDIO-5-MENIT.md](./07-CEKLIS-YOUTUBE-STUDIO-5-MENIT.md) | Panduan salin-tempel 5 menit untuk profil, About, 4 Playlist, & 2 Polling Community YouTube Studio | Eksekusi manual sekali di YouTube Studio |
| [08-INSTAGRAM-JAN-2027.md](./08-INSTAGRAM-JAN-2027.md) | Audit profil IG (23 pengikut, 1,8 rb tayangan/30 hari), usulan bio/foto/link, rutinitas Story & Carousel ringan | Pendamping YouTube |
| [09-ANALISIS-AKUN-REFERENSI.md](./09-ANALISIS-AKUN-REFERENSI.md) | Analisis 3 akun referensi (`@renalgiguniman`, `@ramalabz`, `@siapngajar.id`) dari screenshot pemilik, pelajaran cover/hook/profil, bank hook tambahan | Rujukan desain cover dan hook |
| [10-PAKET-PASANG-MANUAL.md](./10-PAKET-PASANG-MANUAL.md) | Paket salin-tempel 3 menit untuk update profil IG, Story Polling, dan Polling Komunitas YouTube | Eksekusi manual oleh pemilik |
| [scripts/tarik-metrik-youtube.mjs](./scripts/tarik-metrik-youtube.mjs) | Skrip Node.js gratis (tanpa API key, berbasis `yt-dlp`) untuk menarik statistik publik terbaru YouTube ke CSV | Jalankan tiap Minggu: `node 09-strategi-pertumbuhan-2027/scripts/tarik-metrik-youtube.mjs` |
| [scripts/riset-kompetitor-yt.mjs](./scripts/riset-kompetitor-yt.mjs) | Skrip Node.js gratis untuk menganalisis video *outlier* kompetitor & kata kunci niche guru/sekolah di YouTube | Jalankan tiap Minggu saat riset ide |
| [scripts/cek-kualitas-naskah.mjs](./scripts/cek-kualitas-naskah.mjs) | Skrip QA otomatis penjaga aturan karakter (deteksi nama lama, URL lama, penanda `perlu dicek`, topik terlarang) | Jalankan sebelum render/unggah tiap naskah |

## Aturan Baku yang Dijaga

1. **Host = Guru Baru (tanpa nama pribadi):** Nama "Pak Arif" hanya ada di nama file/komponen kode teknis, **tidak pernah** disebut di naskah suara, teks layar, judul, deskripsi, maupun bio kanal.
2. **Tokoh pendukung:** Pak Hadi (suara Algenib) aktif; Bu Laras tidak tampil.
3. **Konsistensi visual & suara:** 3D low poly chibi, kacamata putih berkilat (mata tak terlihat), kemeja teal, pensil kuning, palet `#1F4E45` / `#FBF5E9` / `#F2B33D` / `#8A5A3B`, suara Achird (Guru Baru) & Algenib (Pak Hadi).
4. **Tanpa perubahan sepihak:** Tidak mengubah profil kanal, tidak mengunggah konten, dan tidak memodifikasi file otomasi live tanpa persetujuan pemilik.
