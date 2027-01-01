# 01 · Audit Menyeluruh Meja Guru & Riset Pertumbuhan 2027

**Tanggal Audit:** 1 Januari 2027 (18:11 WIB)  
**Sumber Utama:** Folder aktual `d:\Internet\02_MEJA-GURU` (`01`–`08`), riwayat commit `origin/main` (hingga 30–31 Des 2026), serta data publik live kanal YouTube `@dari.mejaguru` (`UCtcs-JjZV75ejcf4uti9oJQ`).

---

## BAGIAN A · AUDIT 9 ASPEK PROYEK MEJA GURU

### 1. Identitas dan Positioning
- **Identitas terbaru (`CLAUDE.md`, `README.md`, `AUDIT_MEJA_GURU.md`):**
  - Nama: **Meja Guru** | Handle: `@dari.mejaguru` | Subjudul: *"Meja Guru | Pendidikan Dasar"* | Tagline: **"Sekolah Kita, Cerita Kita"**.
  - Konsep komunitas: Follower = **teman semeja** (`"1 follow = 1 teman semeja"`). Penonton mengusulkan topik, sifat 16 murid baru, isi kelas, dan media; keputusan tetap di host guru baru.
  - Faceless 100%, tidak memakai wajah/nama asli/sekolah asli/data murid asli, tidak menyentuh politik, gaji/honorer, kritik lembaga, atau ejekan pada murid.
  - Website terbaru live sejak 31 Des 2026 di `https://dari-mejaguru.pages.dev` (versi lama di `mejaguru.pages.dev` masih online tetapi akunnya belum ditemukan).
- **Temuan Kritis (Drift Identitas):**
  1. **Deskripsi Channel YouTube live (`@dari.mejaguru/about`) MASIH USANG:** masih menulis *"ikut cerita Pak Arif"* dan masih menautkan ke website lama `https://mejaguru.pages.dev/`.
  2. **Skill global AI (`mejaguru-konten` dan `style-mejaguru`) USANG:** masih memakai handle `mejaguru.id`, gaya 2D flat vector, tokoh Bu Laras, nama Pak Arif disebut di VO, dan orientasi jualan produk sejak Ep 1.
  3. **Sisa nama "Pak Arif" di naskah & caption yang sedang antre tayang:** di `03-episode-dan-naskah/paket-bulan-1/naskah-12-video.md` dan `caption-dan-tagar.md`, Video **10, 12, 16, dan 18** masih menuliskan *"Pak Arif"* / *"Catatan Pak Arif"* di deskripsi YouTube, caption IG, dan bahkan VO Video 12! (Video 10 baru tayang 1 Jan 2027 membawa deskripsi *"Pak Arif salah langkah dengan Nara"*).
  4. **Positioning saat ini terlalu berat ke "tips pedagogi + jurnal akademik"**, padahal untuk fase *audience building* Januari 2027 (TikTok + YouTube), positioning perlu melebar sedikit ke **hiburan edukatif (edutainment) bertema kehidupan guru, murid, dan sekolah** agar mudah dinikmati, dibagikan, dan diikuti.

### 2. Karakter Utama dan Karakter Pendukung
- **Host Utama — Guru Baru (tanpa nama pribadi):**
  - Model 3D sudah matang di `02-mesin-video-pak-arif/src/karakter/PakArif.tsx` dengan **6 ekspresi** (`netral`, `ide`, `bingung`, `gugup`, `senang`, `kaget`), ciri ikonik **kacamata bulat hitam berbingkai tebal dengan lensa putih berkilat tanpa mata terlihat**, kemeja teal lengan digulung, celana coklat, pensil kuning. Suara resmi: **Achird** (Gemini TTS).
- **Tokoh Pendukung 3D yang Sudah Ada:**
  - **Pak Hadi** (`src/karakter/PakHadi.tsx`, baru dibuat 30 Des 2026): guru senior gagap teknologi, peci hitam, batik coklat, kumis abu-abu, memegang cangkir teh, 3 ekspresi (`tenang`, `heran`, `senyum`), suara **Algenib** (Gemini TTS).
  - **4 Murid Bernama Kelas 3B** (`src/karakter/Murid.tsx`, 7 ekspresi: `netral`, `senang`, `semangat`, `malu`, `tanya`, `menguap`, `sedih`):
    - **Dimas:** paling aktif, rambut berdiri, satu kaus kaki melorot.
    - **Nara:** pemalu, dua kuncir, memeluk buku, menunduk.
    - **Bima:** selalu bertanya, kacamata bulat kecil, tas kebesaran.
    - **Sasa:** cepat bosan, rambut pendek, bando kuning, menguap.
  - **16 Murid Umum (`?`)** di `Kelas3B.tsx` yang sengaja disiapkan kosong sifatnya untuk diisi usulan **teman semeja** di komentar — **aset interaksi luar biasa yang belum dimanfaatkan maksimal di Shorts terbaru!**
- **Belum Punya Model 3D (baru PNG 2D di `01-karakter-dan-aset/`):** Kepala Sekolah, Ibu Dimas.
- **Bu Laras:** Resmi tidak tampil sejak 19 Des 2026; perannya digantikan Pak Hadi.

### 3. Gaya Visual dan Animasi
- **Kekuatan Besar:** Animasi 3D **low poly chibi** buatan sendiri (bukan voxel/kotak) dengan palet warna hangat yang sangat mudah dikenali (`#1F4E45`, `#FBF5E9`, `#F2B33D`, `#8A5A3B`, `#2F6B5F`) dan tipografi konsisten (`Fredoka` + `Nunito`).
- **Kesenjangan Kualitas Antar Pipeline:**
  - Pipeline `08-kampanye-jam-pertama` (`src/kampanye/`) **jauh lebih unggul**: ada dialog 2 karakter 3D (Guru Baru + Pak Hadi), animasi properti cerita (map jatuh, tangga CP-TP-ATP, gunting kertas, jam dinding), audio -14 LUFS dengan BGM & SFX buatan sendiri, dan sinkronisasi subtitle `faster-whisper` (selisih 0,00 detik).
  - Pipeline harian otomatis (`ShortsPaket.tsx` + `buat-video.mjs`) masih lebih terbatas: **hanya 1 suara (monolog)**, belum mengintegrasikan `PakHadi.tsx`, sinkronisasi subtitle masih estimasi jumlah huruf (bukan timestamp ucapan asli), dan tempo visual kurang punchy untuk komedi.

### 4. Format Video
- **Short 9:16 (1080×1920, 30 fps):**
  - Target di `CLAUDE.md`: 45–55 detik (115–135 kata).
  - Realita di `naskah-12-video.md` (Video 2–24): baru 70–84 kata (**27–38 detik** aktual di YouTube).
  - Struktur lama terlalu kaku: mewajibkan sapaan perkenalan *"Halo, aku guru baru yang belajar..."* di detik ke-5 pada setiap episode, serta pola 3-bagian yang memisahkan *Masalah → Riset Akademik → Praktik*.
- **Video Panjang 16:9 (1920×1080, 30 fps):**
  - Sudah ada 4 video di YouTube (2 menit s.d. 8,5 menit). Video buatan teliti `08-kampanye-jam-pertama` (5:29) berkinerja **46x lebih baik** daripada video panjang hasil auto-generate AI.

### 5. Status Platform (Kondisi Aktual 1 Jan 2027 — Fokus Penuh YouTube)
- **YouTube (`@dari.mejaguru`) — FOKUS UTAMA 100%:**
  - Aktif & terhubung penuh ke otomasi GitHub Actions (`upload-youtube.mjs`).
  - **Baseline aktual 1 Jan 2027 (18:44 WIB, terverifikasi YT Studio):** **16 subscribers**, **4.486 penayangan 48 jam terakhir**, **16,3 rb penayangan 90 hari** (22 video publik: 4 Video Panjang + 18 Shorts; hitungan `yt-dlp` 16.975 views, 124 likes, 9 komentar).
  - **Playlist:** baru 1 playlist berisi 1 video (`Seri 1: Kelas Kacau di Hari Pertama`).
  - **Kelemahan profil kanal:** foto profil masih memakai **ilustrasi 2D lama dengan mata terlihat** (belum versi 3D kacamata putih berkilat yang sudah ada di `02-mesin-video-pak-arif/out/foto-profil-*.png`), judul video panjang #2 terpotong di karakter ke-100 (`"...Tanpa Alat Cangg"`), dan deskripsi About masih menyebut "Pak Arif" serta link situs lama `mejaguru.pages.dev`.
- **TikTok:**
  - **DINONAKTIFKAN SESUAI KEPUTUSAN PEMILIK (ditegaskan ulang 1 Jan 2027 — "no TikTok dulu").** Tidak masuk ruang lingkup produksi, distribusi, maupun analitik Januari 2027.
- **Instagram & Facebook (`@dari.mejaguru`):**
  - Tetap berjalan otomatis via **Buffer API** sebagai bonus distribusi pasif tanpa mengambil fokus utama dari YouTube.

### 6. Kualitas Script dan Storytelling
- **Yang sudah baik:** bahasa lisan *"aku"*, hangat, jujur, tidak menggurui, bebas ejekan ke murid, memiliki 4 *running gag* unik (kipas berderit, kaus kaki Dimas melorot, kas kelas Rp12.000, printer Pak Hadi macet).
- **Kelemahan utama penyebab retensi & interaksi rendah:**
  1. **Sapaan wajib detik ke-5 memutus momentum hook:** Penonton baru saja tertarik di detik 0–3, lalu langsung dipaksa mendengar intro template *"Halo, aku guru baru yang belajar..."* di detik ke-5.
  2. **Rasio hiburan vs ceramah timpang:** Bagian 2 setiap seri berisi pemaparan jurnal 1966–2016 (*Cepeda, Lepper, Simonsen, Fuchs, Bruner, Barrish*) — bagus untuk kredibilitas video panjang, tetapi terlalu kering untuk menarik *cold audience* TikTok/Shorts yang sedang mencari tawa & kedekatan emosi.
  3. **Payoff kurang nendang & belum ada loop/cliffhanger emosional:** Banyak video berakhir datar (*"Simpan video ini"* / *"Follow biar belajar bareng"*), tanpa punchline komedi atau rasa penasaran kuat yang membuat orang refleks *replay*, komentar, atau klik Follow.

### 7. Performa Konten yang Sudah Dipublikasikan (Data Aktual Live 1 Jan 2027)

Berikut seluruh data publik terverifikasi dari kanal YouTube `@dari.mejaguru` (diambil via `yt-dlp`, 1 Jan 2027):

#### A. Video Panjang (16:9)
| Tgl Tayang | ID | Durasi | Views | Likes | Komen | Judul |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 2027-01-01 | `008lLFdMAH0` | 8:25 | **0** | 0 | 0 | Cara Menilai Murid SD Tanpa Lembur: Tips Asesmen Formatif Kurikulum Merdeka \| Meja Guru |
| 2026-12-31 | `X8hkbitwCI0` | 6:26 | **1** | 0 | 0 | Pembelajaran Mendalam di Kelas 3: Cara Mengajarkan Perkalian dari Awal sampai Akhir Tanpa Alat Cangg *(judul terpotong!)* |
| 2026-12-31 | `yA9ajwCJczc` | 5:29 | **46–47** | 1 | 1 | **Cara Membuat Modul Ajar 1 Halaman dari CP (Contoh Matematika Kelas 3)** *(Kampanye 08 — terbaik!)* |
| 2026-12-22 | `qqs5U-nUNe0` | 1:58 | **2** | 0 | 0 | Dari Kurikulum ke Jam Pelajaran Pertama \| Meja Guru *(draf awal)* |

#### B. YouTube Shorts (9:16 — 18 Video)
| Tgl Tayang | ID | Durasi | Views | Likes | Like% | Komen | Judul |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 2027-01-01 | `ktM_9tGgp1U` | 27 dtk | 404 | 4 | 0,99% | 0 | Murid Pemalu Disuruh Baca, Hampir Menangis \| Meja Guru #shorts *(baru tayang)* |
| 2026-12-31 | `GD-B_J9ik-M` | 31 dtk | 1.267 | 7 | 0,55% | 0 | Aturan Kelas Buatan Murid + Sinyal Tepuk 👏 \| Meja Guru #shorts |
| 2026-12-31 | `Ln9HZlxOAIs` | 49 dtk | 1.000 | 7 | 0,70% | 1 | Kurikulum setebal bantal? Baca kayak naik tangga #Shorts *(Kampanye 08)* |
| 2026-12-30 | `dgRRNBK7z_M` | 33 dtk | 1.279 | 8 | 0,63% | 0 | Aturan Kelas yang Benar-benar Dipakai 📌 \| Meja Guru #shorts |
| 2026-12-29 | `t6HGdkg_d3s` | 31 dtk | 1.354 | 8 | 0,59% | 0 | 10 Aturan Kelas, Nggak Ada yang Ingat 📋 \| Meja Guru #shorts |
| 2026-12-27 | `X9xN_RbZ7Gs` | 31 dtk | 1.351 | 5 | 0,37% | 0 | Kartu Pujian Gratis Pengganti Permen 💌 \| Meja Guru #shorts |
| 2026-12-26 | `CRRzVfW-nsg` | 38 dtk | 1.284 | 9 | 0,70% | 0 | Kenapa Hadiah Bisa Bikin Murid Malas? 😮 \| Meja Guru #shorts |
| 2026-12-25 | `7_mEhdkNV9w` | 31 dtk | 1.341 | 10 | 0,75% | **2** | Cara Mengatasi Kecepatan Belajar Murid yang Berbeda di Kelas 3B! 👓 #shorts |
| 2026-12-24 | `C76JxqQQJVo` | 30 dtk | **1.461** | 2 | 0,14% | 0 | Kartu Kilat 3 Menit Tiap Pagi ⚡ \| Meja Guru #shorts |
| 2026-12-23 | `vvkPZ02HKBw` | 38 dtk | 1.317 | 10 | 0,76% | 0 | Cara Biar Perkalian Nggak Cepat Lupa 🧠 \| Meja Guru #shorts |
| 2026-12-22 | `UFLyrOLDdGk` | 47 dtk | 2 | 1 | — | 0 | Kemarin Hafal, Hari Ini Lupa Semua 😵 \| Meja Guru #shorts |
| 2026-12-12 | `67Lut6jt9x0` | 92 dtk | 1.192 | 9 | 0,76% | 0 | Kenapa Anak SD/MI Cepat Bosan? Ini Caranya \| Eps 2 #Shorts... |
| 2026-12-12 | `ObM87Gp5L-4` | 109 dtk | 5 | 0 | — | 0 | Seri 2/1: Anak Cepat Bosan ketika belajar? Coba Cara 5 Menit Ini |
| 2026-12-02 | `OS3sfYddHCE` | 109 dtk | 243 | 3 | 1,23% | 0 | seri 2 bagian 1 \| Ceramah 20 Menit #shorts... |
| 2026-12-01 | `ksfB2goKnPM` | 67 dtk | 1.164 | **15** | **1,29%** | **2** | Contoh Praktik Strategi salam di pintu Seri 1 Bagian 3 #shorts... |
| 2026-12-01 | `ioKjLITGtFI` | 73 dtk | 1.192 | **13** | **1,09%** | **3** | Coba Metode ini \| Seri 1 Eps 2#shorts... |
| 2026-12-01 | `u4dGdsHQzro` | 67 dtk | 27 | 0 | — | 0 | Hari Pertama Jadi Guru \| Eps 1 #Shorts... |
| 2026-11-30 | `j21Ci1_wLgs` | 104 dtk | 854 | 11 | 1,29% | 0 | EPS 1Perkenalan |

**Data Analitik YouTube Studio Terverifikasi (Screenshot Pemilik, 1 Jan 2027, 18:50 WIB):**
- **Tetap menonton (*Stayed-to-Watch*, 28 hari):** **51,4%** | **Melewati (*Swiped Away*):** **48,6%** → **BOTTLENECK UTAMA TERKONFIRMASI!** (Standar lolos Gelombang 2 YouTube Shorts adalah ≥70–75%).
- **Penayangan tak dilewati (*Engaged Views*, 90 hari Shorts):** **8,1 rb** (dari 16,3 rb total penayangan).
- **Suka Shorts (90 hari):** **117** (1,44% dari *engaged views*).
- **Subscriber dari Shorts (90 hari):** **+13** (81% dari total 16 subscriber kanal; mulai naik +2 s.d. +3/hari di akhir Des 2026).
- **Sumber trafik Shorts (28 hari):** Feed Shorts **97,0%**, Penelusuran YouTube **2,7%**, **Halaman channel 0,1%** *(hampir tidak ada penonton yang lanjut ke profil untuk binge-watch)*.
- **Belum tersedia:** `Average Percentage Viewed (APV %)` per video & `Returning Viewers` (tab Audiens).

#### Diagnosis Utama Data Aktual:
1. **Akar "Penjara 1.300 Views" 100% Terbukti (`51,4% Tetap Menonton`):** Hampir separuh penonton langsung *swipe* di detik 0–2! Bukti visualnya terlihat di daftar *Video Shorts Terpopuler*: frame pembuka 3 dari 5 video masih berupa guru berdiri diam di tempat yang sama atau slide teks 2D polos.
2. **Kebocoran Konversi Profil (`Halaman channel 0,1%`):** 97% penonton lewat di Feed Shorts tanpa pernah tergoda mengklik kanal, karena belum ada serial cliffhanger/interaktif yang memaksa mereka mengecek episode berikutnya atau melihat 4 Playlist resmi.
3. **Potensi Subscriber Sudah Terbukti Nyata:** Meski *Stayed-to-Watch* baru 51,4%, Shorts sudah menyumbang **+13 subscriber** (dan mulai naik 2–3 sub/hari di akhir Desember). Menaikkan *Tetap Menonton* dari **51,4% → ≥70%** dan *Halaman Channel* dari **0,1% → ≥2%** adalah tuas tercepat untuk melipatgandakan subscriber Januari 2027!

### 8. Potensi Pengembangan Serial dan Karakter
- **Potensi sangat tinggi!** Semesta **Kelas 3B + Ruang Guru (Pak Hadi)** punya struktur *sitcom animasi mini* seperti *SpongeBob / Sinchan / animasi lokal Indonesia* versi ruang guru yang sopan & hangat:
  - **16 bangku murid yang masih `?`** bisa dijadikan serial rekruitmen interaktif (*"Hari ke-X mengisi 16 murid Kelas 3B dari komentar kalian"* → mesin komentar & follower terkuat di TikTok!).
  - **Konflik abadi Kas Kelas Rp12.000** & **Printer Pak Hadi** bisa jadi *running sitcom* lintas episode.
  - **Dinamika Guru Baru (idealis, gugup, suka overthinking) vs Pak Hadi (senior santai, gagap teknologi, bijak pakai teh hangat)** adalah pasangan komedi *straight man vs comic foil* yang sangat kuat!

### 9. Sistem Produksi dan Publikasi
- **Kekuatan Luar Biasa:** Sudah punya infrastruktur **100% gratis Rp0** yang jalan di cloud saat laptop mati: GitHub Actions + Remotion + Gemini TTS + Cloudflare Worker Telegram Bot + Buffer API + YouTube Data API v3.
- **Keterbatasan Hardware Lokal:** Laptop saat ini berat untuk render Remotion lokal (`TECHNOLOGY_RESEARCH.md` mencatat minimal 4 GB RAM sisa; pemilik juga berencana upgrade laptop). Maka **render cloud via GitHub Actions** adalah aset vital yang harus dipertahankan dan dioptimalkan.
- **Masalah Sinkronisasi & Operasional Saat Ini:**
  1. Repo lokal **tertinggal 24 commit dari `origin/main`** (karena commit otomatis GitHub Actions) sementara lokal punya folder baru `08-kampanye-jam-pertama/` dan `PakHadi.tsx` yang belum masuk `origin/main`!
  2. Otomasi cloud saat ini memproduksi **1 Short setiap hari + 2 Video Panjang AI per minggu** — volume terlalu tinggi sampai kualitas naskah AI & judul Video Panjang anjlok (0–1 views, judul terpotong).
  3. Distribusi TikTok mati total.

---

## BAGIAN B · RISET ALGORITMA TIKTOK & YOUTUBE 2027

Dirangkum dari riset terbaru (2026–2027), kerangka kerja praktisi papan atas (*Jenny Hoyos, Paddy Galloway, Colin & Samir*), serta dinamika konten komedi edukasi Indonesia:

### 1. Mekanisme Algoritma Distribusi Video Pendek 2027
| Faktor | TikTok (2026–2027) | YouTube Shorts (2026–2027) | Implikasi untuk Meja Guru |
| --- | --- | --- | --- |
| **Uji Gelombang 1** | Setiap video diuji independen ke ~200–500 penonton awal; tidak peduli jumlah follower. | *Explore/Exploit*: ~70% ke non-subscriber (500–1.500 views). | **Inilah fase Meja Guru saat ini!** Fokus lolos Gerbang 1 dulu. |
| **Metrik Penentu Lolos** | **Completion Rate**, **Rewatch Rate (>15–20%)**, **Share/Send**, **Save**, dan **Komentar**. | **Stayed-to-Watch (Viewed vs Swiped >70–75%)**, **APV (>85–100% untuk <35 dtk; >70% untuk 45–55 dtk)**, & kepuasan (*likes/subs*). | Hentikan intro bertele-tele; kejar tawa/relate di 3 detik pertama & loop di akhir. |
| **Durasi Ideal** | 20–40 dtk untuk komedi cepat (mudah *loop* >100%); 45–65 dtk untuk cerita serial *cliffhanger*. | 25–40 dtk paling mudah menembus APV >90%; 45–55 dtk jika cerita punya eskalasi rapat. | Uji A/B durasi 28–35 dtk vs 45–55 dtk di Januari 2027. |
| **Mesin Konversi Follower/Sub** | **Serial Content + Playlist TikTok + Reply Comment with Video** (orang follow agar tahu kelanjutannya / idenya masuk kelas!). | **Identitas Karakter + Related Video + Playlist + Bridge CTA** (bukan sekadar video tunggal). | Jadikan "Mengisi 16 Murid Kelas 3B" & "Drama Harian Guru Baru" sebagai serial rutin. |
| **SEO & Penemuan** | Teks layar, ucapan VO, dan caption dibaca mesin pencarian TikTok. | Judul <50–60 karakter dengan kata kunci depan, 2–3 tagar spesifik (bukan spam tagar), deskripsi 2 baris pertama kaya konteks. | Hapus akhiran kaku `\| Meja Guru #shorts` yang memakan jatah judul; pakai judul natural memicu penasaran. |

### 2. Prinsip Praktisi yang Langsung Diterapkan
1. **Aturan Frame Pertama & Readability Kelas 5 SD (*Jenny Hoyos*):**
   - Frame pertama (0,0–1,5 dtk) harus langsung memicu *visual curiosity gap* atau ironi situasi, dengan teks layar super sederhana (3–6 kata, kontras tinggi).
   - **Hindari Drop-off Detik Terakhir:** 20–30% penonton kabur begitu mendengar nada "penutup" (*"Jadi kesimpulannya..."*, *"Jangan lupa follow ya..."*). Gunakan **Seamless Loop** (kalimat terakhir menyambung mulus ke kalimat detik ke-0) atau **Punchline mendadak** tepat sebelum layar berakhir!
2. **Struktur "Tetapi → Maka" (*Paddy Galloway*):**
   - Buang alur daftar (*"Dan lalu... dan lalu..."*). Setiap kalimat harus berbenturan: *"Aku kira kelas tenang... **TAPI** ternyata... **JADI** aku coba... **TAPI** malah..."*.
   - **Pattern Interrupt setiap 3–5 detik:** Ganti sudut kamera (Guru → Murid → Pak Hadi → Papan Tulis 2D → Reaksi Kacamata Kaget), SFX lokal ringan, atau gerak properti.
3. **Dari "Format Acak" ke "Acara / Show" (*Colin & Samir*):**
   - Penonton men-subscribe sebuah *acara* yang mereka kenal tokoh dan aturannya, bukan tips acak. Meja Guru sudah punya panggung acara terbaik: **Kelas 3B + Ruang Guru Pak Hadi**.
4. **Nuansa Komedi Guru/Sekolah Indonesia (2026–2027) — Terbukti di Data Pasar Nyata:**
   Hasil pengujian langsung skrip riset lokal (`scripts/riset-kompetitor-yt.mjs`, 1 Jan 2027) untuk kata kunci `"pov guru sd lucu shorts"` membuktikan besarnya permintaan pasar hiburan sekolah Indonesia:
   - **Animasi komedi sekolah:** *Ciconimation* (*"Ketika Di Anterin Emak Sekolah"*, 2m 20d) → **2,24 juta views**.
   - **Kompilasi drama guru/mengajar:** *Alwan Rukman* (*"Kompilasi Drama Guru Sekolah #01"*) → **2,05 juta views**; *KiniTawa* (kompilasi kelucuan anak belajar / pengajar bingung) → **2,19 juta views**.
   - **POV & Top-5 guru-murid:** *aresnihh* (*"POV ketemu guru di luar sekolah"*) → **4,73 juta views**; *Sirangga Dikasur* (*"Top 5 Guru Dan Murid Gen Z"*, 80 dtk) → **792 ribu views**.
   - **Pelajaran strategis langsung bagi Meja Guru:** (a) Cerita komedi pendek guru-murid jauh lebih luas jangkauannya daripada kuliah teori; (b) **Kompilasi episode pendek menjadi 1 video panjang (4–10 menit)** adalah format pemenang jutaan views untuk mengonversi penonton Shorts menjadi subscriber YouTube!
   - Format paling viral & paling banyak di-*share* ke grup WA guru / sesama mahasiswa PGSD / netizen nostalgia sekolah:
     - **POV Relatable Ruang Guru & Kelas** (misal: pura-pura tegas padahal panik, murid izin ke toilet 5x, suara mendadak habis, koreksi tulisan murid yang seperti sandi).
     - **Dialog Polos Murid yang Bikin Guru Skakmat** (Bima nanya kritis, Dimas terlalu jujur, Sasa jujur bilang ngantuk).
     - **Beda Ekspetasi Guru Baru vs Realita Pak Hadi (Guru Senior).**
   - Tetap menjaga etika: humor menertawakan **situasi & kegugupan guru baru**, tidak pernah mempermalukan murid sungguhan.

### 3. Strategi Satu Ide → Lintas Platform (Tanpa Watermark)
- **Sumber Render Tunggal Bersih:** Render MP4 1080×1920 bersih dari Remotion (0% watermark TikTok/IG/YT).
- **Adaptasi Native per Platform:**
  - **TikTok:** Caption pendek memancing komentar/tag teman + 3–4 tagar niche (`#gurubaru #kehidupanguru #ceritasekolah #mejaguru`) + gunakan fitur **Playlist Serial** & **Balas Komentar dengan Video** + audio/BGM asli (atau tambahkan trending sound volume 5–8% langsung di aplikasi TikTok).
  - **YouTube Shorts:** Judul tajam <55 karakter (tanpa spam tagar di judul), deskripsi 2 kalimat + ajakan nonton serial di Playlist / Related Video, 3 tagar spesifik (`#MejaGuru #GuruSD #KomediSekolah`), komentar disematkan berisi pertanyaan pemancing.

---

## BAGIAN C · EVALUASI TOOLS, GITHUB REPO, MCP, & SKILL (PRIORITAS GRATIS & OPEN-SOURCE)

Sesuai aturan efisiensi (jangan memasang tools yang tidak perlu atau membebani laptop):

| Kategori | Tool / Repo / Layanan | Biaya | Keamanan & Kompatibilitas | Evaluasi & Keputusan |
| --- | --- | --- | --- | --- |
| **Analytics & Riset Kompetitor YouTube** | **`yt-dlp`** *(sudah terpasang di laptop!)* + skrip lokal `tarik-metrik-youtube.mjs` & `riset-kompetitor-yt.mjs` | **Rp0** (Open-source Unlicense) | Sangat aman (lokal, read-only, tanpa API key/login). Teruji jalan mulus di Windows laptop ini. | ✅ **PAKAI SEKARANG** — sudah dibuatkan skrip otomatis di `09-strategi-pertumbuhan-2027/scripts/`. |
| **Riset Ide & Outlier YouTube** | **YouTube Studio → Tab Inspiration / Research** | **Rp0** (Resmi YouTube) | 100% aman, data langsung dari audiens kanal sendiri. | ✅ **PAKAI RUTIN** untuk memantau *Stayed-to-Watch %*, *APV*, dan pencarian audiens YouTube. |
| **Distribusi Otomatis YouTube (+ Bonus IG/FB)** | **YouTube Data API v3** *(sudah aktif)* + **Buffer Free Plan** *(IG & FB pasif)* | **Rp0** | Aman, sudah jalan otomatis di GitHub Actions. TikTok tidak digunakan sesuai keputusan pemilik. | ✅ **PERTAHANKAN** — fokuskan optimasi metadata penuh di YouTube. |
| **Render & Subtitle Lokal/Cloud** | **Remotion + Three.js + FFmpeg + `faster-whisper` + Gemini TTS + GitHub Actions** *(sudah ada)* | **Rp0** (Gratis perorangan / public repo unlimited) | Aman & sudah teruji menghasilkan video -14 LUFS & sync 0,00 dtk. | ✅ **PERTAHANKAN & OPTIMALKAN** (tidak perlu ganti mesin video). |
| **Riset Akademik Gratis** | **ERIC / Europe PMC / OpenAlex** (`07-otomasi-cloud/scripts/lib/riset.mjs`) | **Rp0** (Open API resmi) | Aman, sudah terpasang. | ✅ **PERTAHANKAN** khusus untuk pilar *Relatable Education* & Video Panjang (jangan dipaksa masuk ke semua Short komedi). |
| **GitHub Repo Riset/Analytics** | `AmeenFarooqui/youtube-scraper`, `parths301/topic-radar`, `Valdas2020/tubepulse` | Gratis (Open-source) | Aman jika di-audit kode, tetapi butuh setup Docker/Next.js/Python tambahan. | ⏸️ **TIDAK PERLU DIPASANG SEKARANG** — terlalu berat/redundan karena skrip ringan `yt-dlp` lokal kita sudah memenuhi kebutuhan 100% tanpa overhead. |
| **Self-Hosted Scheduler** | **Postiz** (`gitroomhq/postiz-app`), **Mixpost Lite** | Gratis kode (butuh VPS berbayar/Docker; Mixpost Lite tanpa TikTok) | Risiko overhead perawatan server & tetap harus urus TikTok Developer App Review sendiri. | ❌ **JANGAN PASANG SEKARANG** — Buffer Free + GitHub Actions sudah Rp0 dan jauh lebih stabil. |
| **MCP Research TikTok/Sosmed** | `tiktok-content-research-mcp`, `social-data-mcp`, `mcp-social-media`, `Upload-Post MCP` | Sebagian *freemium* / butuh kredit API scraping berbayar (Apify/RapidAPI) | Perlu hati-hati pada kredensial pihak ketiga & scraping rate limit; belum mendesak di fase awal. | ⏸️ **TUNDA** — gunakan TikTok Creative Center (gratis resmi) + `yt-dlp` lokal dulu. |
| **Marketplace Plugin Antigravity** | `Adspirer Marketing Analytics`, `Zapier` | Berbayar/Freemium (Adspirer khusus iklan/GA4, bukan organik TikTok/YT) | Tidak sesuai target organik Rp0 Januari 2027. | ❌ **TIDAK PERLU DIPASANG**. |
| **AI Skills Lokal** | `02-mesin-video-pak-arif/.agents/skills/video-mejaguru` & `CLAUDE.md` | **Rp0** | Sudah paling akurat, namun skill global `mejaguru-konten` & `style-mejaguru` usang dan perlu diselaraskan. | 🔧 **USULKAN SINKRONISASI** setelah disetujui pemilik. |
