# 09 · Akun Referensi (temuan pemilik, 1 Jan 2027) dan Pelajaran untuk Meja Guru

Sumber: 3 screenshot profil Instagram dari pemilik. Hanya angka yang terlihat di layar yang dicatat. Penyebab pertumbuhan mereka **tidak diketahui** dari screenshot, jadi bagian "pelajaran" adalah hipotesis untuk diuji, bukan fakta.

## 1. Ringkasan Akun
| Akun | Pengikut | Postingan | Mengikuti | Posisi | Gaya visual |
| --- | ---: | ---: | ---: | --- | --- |
| `@renalgiguniman` (Renalgi Guniman) | 6.707 | 86 | 515 | Founder `@siapngajar.id`, "Ngajarin guru pakai AI", tools dan game pembelajaran | Wajah pendiri di kamera, teks kotak di layar, pin 3 postingan |
| `@ramalabz` (Rama, centang biru) | 68,5 rb | 270 | 4.263 | "AI & Education", kepala sekolah `@sekolahbebaz`, klaim 200K+ di TikTok, promosi sekolah | **Animasi 3D low poly** sekolah dan karakter, judul tebal putih-kuning, chip label berwarna |
| `@siapngajar.id` (Siap Ngajar) | 23,1 rb | 58 | 1 | "Game edukasi siap main di kelas", untuk guru SD-SMA | Animasi 2D flat, latar gelap, karakter guru dan murid bercerita, Sorotan "Gamifikasi" |

## 2. Yang Terlihat Relevan
1. **Niche terbukti punya penonton.** Konten guru/sekolah berkarakter animasi ada di kisaran 23 rb sampai 68 rb pengikut. Catatan: dua akun itu menjual produk atau jasa (tools, game, marketing sekolah), sedangkan Meja Guru Januari ini sengaja tidak menjual.
2. **Tidak ada dari ketiganya yang memakai sitkom berkarakter tetap (guru baru + Pak Hadi + murid bernama) dengan serial interaksi penonton.** `@siapngajar.id` paling dekat (cerita guru dan murid 2D, Hari pertama, Bu Sri), tetapi fokusnya game. Ruang "serial Kelas 3B" masih terbuka, ini hipotesis dari 3 profil saja.
3. **Cover dengan judul besar berlapis chip label** (ramalabz: `STOP NYEBAR BROSUR!` dengan chip `INFO SPMB` `CUKUP LINK`). Mudah dibaca di grid kecil. Bandingkan cover Meja Guru yang teks kecilnya terpotong di bagian atas grid.
4. **Pola hook imperatif atau bertentangan:** "STOP...", "JANGAN BUKA AI DULU!", "UDAH MASUK, BELUM DATANG". Singkat, 2 sampai 4 kata.
5. **Profil jelas menjanjikan satu hal** dan punya satu pintu tindakan (satu link hub). Dua akun memakai pin dan satu Sorotan.
6. **Jumlah postingan sedikit** (58 dan 86) tetapi pengikut ribuan. Mendukung ritme 5 video/minggu dengan kualitas, bukan 7 video asal jadi.

## 3. Yang Tidak Ditiru
- Tidak menyalin desain, karakter, atau kalimat mereka. Gaya Meja Guru tetap 3D low poly chibi buatan sendiri, palet dan tokoh tetap.
- Tidak memakai wajah pemilik. Akun tetap faceless sesuai aturan.
- Tidak menjual produk di Januari.

## 4. Diterapkan ke Meja Guru
| Temuan | Tindakan | Status |
| --- | --- | --- |
| Cover terpotong di grid | Taruh judul hook di area aman (tidak menutupi wajah/kacamata dan aman di grid 4:5) | ✅ Selesai di `ShortsPaket.tsx` (`top: 1020`) |
| Chip label | Tambah 1 chip kecil di atas judul: `KOMEDI GURU`, `MURID 3B`, `SERIAL KELAS 3B`, `TRIK 1 MENIT`, `GURU vs PAK HADI` sesuai pilar | ✅ Selesai di `ShortsPaket.tsx` & `buat-video.mjs` |
| Hook imperatif | Tambah varian hook di bank (bagian 5) | Selesai di dokumen ini |
| Profil satu janji | Bio IG dan About YouTube sudah disiapkan di `08-INSTAGRAM-JAN-2027.md` dan `07-CEKLIS-...` | Menunggu pemilik menerapkan |
| Sorotan | 3 Sorotan: `Kenalan 3B`, `Misi 16 Murid`, `Alat Gratis` | Usulan |

## 5. Tambahan Bank Hook (asli, gaya singkat)
- `JANGAN TERIAK DULU!` (pilar C, Mode Bisik-Bisik)
- `KAS KELAS CUMA 12 RIBU.` (serial lomba kelas)
- `UDAH GALAK, MALAH DITANYA.` (J02)
- `IKAN MINUM AIR NGGAK?` (J03)
- `PRINTER MOGOK, PAK HADI TENANG.` (J05)
- `16 BANGKU MASIH KOSONG.` (J01)

## 6. Hal yang Perlu Dicek Pemilik (tidak bisa disimpulkan dari screenshot)
- Reels mana yang membuat `@siapngajar.id` dan `@ramalabz` tumbuh, dan berapa views rata-rata mereka.
- Apakah `@siapngajar.id` dan `@renalgiguniman` satu bisnis (keduanya terhubung). Jika ya, jumlah pengikut `@renalgiguniman` 6.707 dan `@siapngajar.id` 23,1 rb berasal dari ekosistem yang sama.
- Rasio suka atau komentar per postingan. Screenshot tidak menampilkannya.
