---
trigger: always_on
---

<!-- SALINAN OTOMATIS dari CLAUDE.md. Jangan edit di sini: edit CLAUDE.md lalu jalankan npm run sinkron-agen -->

# Meja Guru · Pegangan Karakter

Baca file ini sebelum mengerjakan apa pun di folder ini. Karakter SUDAH ADA. Jangan membuat ulang dari nol; tugasnya menguatkan dan menjaga konsistensi.

## Konsep akun
- Akun: Meja Guru (Instagram dari.mejaguru · "Meja Guru | Pendidikan Dasar"). Faceless: tidak ada wajah, nama asli, nama sekolah, atau data murid asli pemilik akun.
- Audiens: guru SD/MI, terutama guru baru.
- Tagline: "Sekolah Kita, Cerita Kita".
- Follower = **teman semeja**: mereka membantu guru baru ini belajar mengajar dengan merekomendasikan metode/media yang cocok untuk muridnya. "1 follow = 1 teman semeja".
- Netizen hanya mengusulkan topik (metode yang dipraktikkan, isi meja guru, dekor kelas/kantor, kegiatan kelas, sifat murid baru). Keputusan tetap di host guru baru. Bukan konsep "diatur netizen".
- Video perkenalan: Kelas 3B masih hampa (hanya meja guru dan papan tulis), host minta teman semeja membantu mengisinya. Komentar terbaik dipraktikkan di video berikutnya, pengusul diberi kredit.
- Ritme (diperbarui Jan 2027 — Fokus Pertumbuhan YouTube): **5 YouTube Shorts unggulan/minggu (Sen–Jum pukul 17:00 WIB)**, durasi padat **28–42 detik** (72–105 kata VO) + 1–2 Video Panjang/Kompilasi terkurasi per bulan bila didukung data Shorts (auto-panjang AI dijeda sementara). No TikTok dulu sesuai keputusan pemilik.

## Gaya visual
- Animasi 3D **low poly chibi**: kepala sekitar 1/3 tinggi badan, badan dan kaki pendek, permukaan bersudut (flat shading), warna lembut. Vertikal 9:16 (1080 x 1920).
- BUKAN voxel/kotak (sudah dipakai Simo di DibuatSimpel dan Pak Da di Waktu Anak).
- Palet: Hijau Papan #1F4E45, Krem Kertas #FBF5E9, Kuning Pensil #F2B33D, Coklat Meja #8A5A3B, Teal #2F6B5F. Merah Koreksi #E2574C hanya untuk tanda salah.
- Huruf: Fredoka (judul) dan Nunito (isi). Subtitle di atas kertas bergaris.
- Gaya buatan sendiri, bukan turunan style yang dibeli atau ditiru.

## Tokoh

### Host: Guru Baru (tanpa nama pribadi — universal untuk semua guru)
- **JANGAN sebut nama "Pak Arif" di naskah suara maupun teks layar!** (Di kode lama nama komponen tetap `PakArif.tsx` secara teknis, tapi di video tidak pernah menyebut nama pribadi.)
- Guru baru sekitar 30 tahun, wali Kelas 3B.
- **Ciri khas utama: kacamata putih berkilat.** Bingkai bulat hitam tebal, lensa putih penuh, mata tidak pernah terlihat. Emosi lewat kilatan di lensa, dibantu alis tebal di atas bingkai dan mulut:
  - Netral: satu kilatan miring kecil di pojok lensa
  - Dapat ide: kilatan bintang terang menyapu kedua lensa
  - Bingung: lensa berkabut dengan pusaran kecil
  - Gugup/malu: kilatan berkedip cepat, alis turun, setetes keringat
  - Senang/terharu: pantulan cahaya hangat kekuningan
  - Kaget: lensa putih polos tanpa kilatan, alis naik tinggi
- Rambut hitam pendek rapi, kemeja teal lengan digulung, celana coklat, sepatu hitam, selalu memegang pensil kuning.
- Sifat: baik, agak gugup, jujur kalau belum tahu. Mencoba, gagal, lalu menemukan cara. Tidak pernah sempurna dan tidak menggurui.
- **Sapaan opsional (eksperimen retensi Jan 2027):** Pada video edukasi/tutorial bisa memakai `"Halo, aku guru baru yang belajar ..."` secara ringkas; pada **Short komedi / serial cepat (28–38 detik)** sapaan verbal di detik ke-5 **dilewati** agar tidak memutus momentum hook (identitas guru baru sudah langsung dikenali lewat kacamata putih berkilat!).
- Suara: **Achird** untuk Guru Baru dan **Algenib** untuk Pak Hadi (Gemini API TTS). Jangan berganti suara.

### Murid Kelas 3B (20 murid, baru 4 yang punya sifat)
| Nama | Sifat | Ciri tetap |
| --- | --- | --- |
| Dimas | paling aktif, tidak bisa diam | rambut hitam berdiri, seragam putih, celana merah, satu kaus kaki melorot |
| Nara | pemalu | dua kuncir, seragam putih, rok merah, memeluk buku, menunduk |
| Bima | selalu bertanya | kacamata bulat kecil, tas kebesaran, tangan terangkat |
| Sasa | cepat bosan | rambut pendek, bando kuning, seragam putih, rok merah, menguap |

- 16 murid lain belum punya sifat. Sifatnya diisi dari usulan teman semeja di komentar.
- Murid tidak pernah diejek. Humor datang dari situasi dan dari Pak Arif sendiri.

### Tokoh pendukung (jarang tampil)
- Bu Laras: TIDAK tampil (ditegaskan pemilik 19 Des 2026). Adegan kantor pakai Pak Hadi.
- Pak Hadi: guru paling senior, gagap teknologi, peci hitam, batik coklat, kumis abu-abu, memegang teh.
- Kepala sekolah: jas gelap di atas batik, serius tapi adil.

## Lokasi
- Kelas 3B: mulai hampa (dinding polos, rak kosong berdebu, papan aturan hanya berisi paku). Isinya bertambah sesuai usulan teman semeja, jadi penonton melihat kemajuan.
- Kantor guru: meja Pak Arif di pojok, meja Pak Hadi penuh kertas, printer tua.

## Lelucon berulang
- Kipas angin berderit saat kelas hening.
- Kaus kaki Dimas melorot.
- Saldo kas kelas Rp12.000: setiap ide perbaikan fasilitas berbenturan dengan saldo ini.
- Printer Pak Hadi macet.

## Aturan tetap
- Pakaian, warna, dan bentuk wajah tokoh tidak pernah berubah antar video.
- Setiap naskah punya sapaan detik ke-5 dan satu CTA di akhir, diucapkan Pak Arif dan tampil sebagai teks.
- VO ditulis untuk didengar: "aku", kalimat pendek, bahasa lisan, bercerita ("Awalnya... Terus... Ternyata...").
- Tidak pernah: politik, gaji/honorer, kritik lembaga, ejekan pada murid.
- Setiap prompt pembuatan karakter selalu menyertakan: "buatkan versiku sendiri, jangan dijiplak".

## Strategi Monetisasi YouTube Partner Program (YPP-Safe & High-Retention)
- **Anti-Ditolak Monetisasi (*Inauthentic / Repetitive Content*):**
  - Setiap video WAJIB punya cerita, contoh kelas, dan variasi visual unik (dilarang template slide putih monoton berulang).
  - Selalu melewati persetujuan manusia di Telegram HP sebelum render/upload.
  - Gunakan hanya aset 3D/2D & BGM/SFX original proyek ini (0% klaim hak cipta).
- **Retensi Short (28–42 dtk, target Tetap Menonton ≥ 70%):**
  - Detik 0,0 WAJIB dibuka dengan visual ekspresif/aksi (close-up ekspresi kaget/spiral, murid beraksi, atau Pak Hadi + properti) + hook banner besar kontras tinggi + SFX (dilarang buka dengan guru berdiri diam atau slide teks polos!).
  - Ganti sudut kamera / reaksi murid / Pak Hadi / kartu 2D tiap 3–5 detik.
  - Akhiri dengan punchline tajam, *seamless loop*, cliffhanger serial, atau 1 pertanyaan pemancing komentar spesifik + *Related Video* / Playlist.
- **Retensi & Jam Tayang Video Panjang (16:9, target 4.000 jam tayang):**
  - 30 detik pertama langsung validasi judul/thumbnail & sebutkan manfaat konkret yang didapat guru.
  - Wajib *pattern interrupt* visual tiap segmen: 3D Kelas → Simulasi Benda (`map-kurikulum`, `buku-modul`, `jam-kelas`, `kartu-kilat`, `kalender-jarak`) → Diagram Alur → Perbandingan 2 Kolom. Karakter host hanya tampil ~30–40% segmen.
  - Judul memakai kata kunci yang dicari guru SD/MI (60% SEO *Evergreen* Kurikulum/Mengajar, 40% cerita relatable).
  - **Bridge CTA:** Dilarang menutup dengan "sekian terima kasih" — langsung arahkan ke masalah & video berikutnya untuk memicu *End Screen* / *Playlist binge*.

## Catatan teknis (kode)
- Pak Arif: `src/karakter/PakArif.tsx`. Pakai `<PakArif ekspresi="ide" />`. Pilihan: netral, ide, bingung, gugup, senang, kaget.
- Cahaya: selalu pasang `<CahayaStandar />` di setiap adegan 3D.
- Huruf: impor `FREDOKA` dan `NUNITO` dari `src/huruf.ts`, jangan memuat Google Fonts langsung di file lain (render bisa macet karena terlalu banyak varian huruf).
- Lembar cek: komposisi `PakArif-Model` (depan/samping) dan `PakArif-Ekspresi` (6 ekspresi).
- Murid 3D: `src/karakter/Murid.tsx`. Pakai `<Murid nama="dimas" pose="duduk" />`. Nama: dimas, nara, bima, sasa, umum (+ `varian` 0-3). Pose: berdiri, duduk (pas di kursi `Bangku`). Lembar cek: `Murid-Model`.
- Kelas berisi murid: `<Kelas3B murid aturMurid={{sasa: {ekspresi: "menguap"}}} />`. Murid memakai kalung kartu nama (nama atau "?"); papan nama di meja hanya muncul kalau `murid` mati (video lama, kelas hampa). Posisi kursi murid bernama: `posisiMurid("sasa")`. Lembar cek: `Kelas-Penuh`.
- Video YouTube 16:9: komposisi `YoutubeCampuran`. Gaya dipakai: **campuran 3D Kelas 3B (Hook & Penutup) + 2D Buku Catatan visual** (diagram `alur`, kartu `kolom`, `banding` 2 kolom, dan `simulasi` benda konkret seperti `map-kurikulum`, `kartu-kilat`, `jam-kelas`, `buku-modul`, `kalender-jarak`). **PENTING:** Karakter utama (host chibi) TIDAK selalu ditampilkan di setiap segmen video panjang — saat simulasi atau penjelasan alat peraga, fokus tampilkan visual bendanya saja. Perintah `npm run buat-youtube -- <folder-episode>` membaca `03-episode-dan-naskah/youtube-dari-kebijakan-ke-kelas/<folder>/adegan.json`. Flag: `--cek`, `--ya`, `--tanpa-render`, `--sampai=N`.
- Jatah suara Gemini gratis: 10 permintaan/hari (gemini-2.5-flash-tts). Suara yang sudah jadi disimpan dan tidak diminta ulang.
