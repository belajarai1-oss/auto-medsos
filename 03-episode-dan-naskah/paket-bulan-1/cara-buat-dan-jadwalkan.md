# Cara Buat & Jadwalkan · Musim 1 Seri 3-10

Catatan: nama tombol di aplikasi kadang berubah. Kalau tidak ketemu, cari tombol yang mirip.
Login dan kata sandi diisi sendiri, ya.

---

## A. Buat video dengan perintah `buat-video`
Sekali saja di awal:
1. Di folder `02-mesin-video-pak-arif`, salin `.env.example` dan ganti namanya jadi `.env`.
2. Buka `.env`, lalu isi `GEMINI_API_KEY` dengan kunci dari Google AI Studio. Isi sendiri, jangan ditempel di chat.

Tiap video (contoh Video 1):
1. Buka terminal di `02-mesin-video-pak-arif`, lalu ketik:
   `npm run buat-video -- 1`
2. Layar menampilkan judul, naskah suara, daftar adegan, dan catatan "perlu dicek". Baca dulu.
3. Ketik `y` untuk lanjut, atau `n` untuk batal.
4. Program membuat suara Achird, lalu merender video (sekitar 2-3 menit).
5. Hasilnya ada di `paket-bulan-1/video/MG-01.mp4`, dan suaranya di `paket-bulan-1/audio/vo-01.wav`.

Kalau Gemini API menolak suara "Achird":
- Program berhenti dan TIDAK mengganti suara.
- Buat suara Achird manual di layar Google AI Studio, lalu simpan sebagai `paket-bulan-1/audio/vo-01.wav` (format WAV).
- Jalankan perintahnya lagi. Kalau file itu sudah ada, program memakainya dan tidak memanggil API.

Pilihan tambahan:
- `npm run buat-video -- 1 --cek` : hanya menampilkan info, tanpa membuat apa pun.
- `npm run buat-video -- 1 --pratinjau` : render tanpa suara untuk cek tampilan (hasilnya `MG-01-pratinjau.mp4`).
- `npm run buat-video -- 1 --ya` : langsung jalan tanpa ditanya (dipakai kalau sudah setuju lewat chat).

Lewat HP: suruh Claude atau Antigravity, "jalankan buat-video 1". Program tetap menampilkan info dulu, lalu menunggu kamu setuju di chat.

---

## B. Jadwalkan di Instagram (Meta Business Suite)
1. Buka Meta Business Suite → **Planner** atau **Buat Reel**.
2. Unggah MP4. Tempel caption **IG** dari `caption-dan-tagar.md`.
3. Pilih **sampul** (cover), misalnya halaman 1.
4. Pilih **Jadwalkan**, lalu isi tanggal dan jam (misalnya 19.00 WIB).
5. Klik Jadwalkan. Cek di Planner bahwa videonya sudah muncul.
6. Bisa sekalian centang **Facebook** kalau mau tayang juga di sana.

## C. Jadwalkan di TikTok (TikTok Studio, lewat komputer)
1. Buka TikTok Studio di browser → **Unggah**.
2. Pilih MP4. Tempel caption **TikTok**.
3. Pilih sampul. Atur "Siapa yang bisa menonton" ke **Semua orang**.
4. Pilih **Jadwalkan**, lalu isi tanggal dan jam.
5. Klik Jadwalkan.

> Perlu dicek: TikTok biasanya hanya bisa menjadwalkan beberapa hari ke depan (seingatku sekitar 10 hari). Jadi jadwalkan per 1-2 minggu.

## D. Jadwalkan di YouTube Shorts (YouTube Studio)
1. YouTube Studio → **Buat → Upload video** → pilih MP4.
2. Tempel **Judul** dan **Deskripsi** dari bagian **YT**.
3. Pilih "Tidak, ini tidak dibuat untuk anak-anak". Audiensnya guru, bukan anak.
4. Masukkan ke playlist **"Meja Guru Musim 1"**. Kalau belum ada, buat dulu.
5. Di langkah **Visibilitas**, pilih **Jadwalkan**, lalu isi tanggal dan jam.
6. Klik Jadwalkan. Video vertikal di bawah 3 menit otomatis jadi Shorts.

---

## E. Jadwal tayang (Seri 3-10, 24 video)
Jam tayang: **17.00 WIB** setiap hari tayang (keputusan pemilik, 19 Des 2026).

| No | Tanggal | Seri | Video | CTA |
|---|---|---|---|---|
| 1 | Sen 21 Des | 3 | Hafal Lalu Lupa 1/3 | komen |
| 2 | Rab 23 Des | 3 | Hafal Lalu Lupa 2/3 | simpan |
| 3 | Jum 25 Des ⚠️ Natal | 3 | Hafal Lalu Lupa 3/3 | follow |
| 4 | Sen 28 Des | 4 | Hadiah Bikin Rebutan 1/3 | komen |
| 5 | Rab 30 Des | 4 | Hadiah Bikin Rebutan 2/3 | simpan |
| 6 | Jum 1 Jan ⚠️ Tahun Baru | 4 | Hadiah Bikin Rebutan 3/3 | follow |
| 7 | Sen 4 Jan | 5 | Aturan Dilanggar 1/3 | komen |
| 8 | Rab 6 Jan | 5 | Aturan Dilanggar 2/3 | simpan |
| 9 | Jum 8 Jan | 5 | Aturan Dilanggar 3/3 | follow |
| 10 | Sen 11 Jan | 6 | Nara Tak Mau Baca 1/3 | komen |
| 11 | Rab 13 Jan | 6 | Nara Tak Mau Baca 2/3 | simpan |
| 12 | Jum 15 Jan | 6 | Nara Tak Mau Baca 3/3 | follow |
| 13 | Sen 18 Jan | 7 | Satu Meter Itu Seberapa? 1/3 | komen |
| 14 | Rab 20 Jan | 7 | Satu Meter Itu Seberapa? 2/3 | simpan |
| 15 | Jum 22 Jan | 7 | Satu Meter Itu Seberapa? 3/3 | follow |
| 16 | Sen 25 Jan | 8 | Berebut Berbuat Baik 1/3 | komen |
| 17 | Rab 27 Jan | 8 | Berebut Berbuat Baik 2/3 | simpan |
| 18 | Jum 29 Jan | 8 | Berebut Berbuat Baik 3/3 | follow |
| 19 | Sen 1 Feb | 9 | Nilai Dimas Jeblok 1/3 | komen |
| 20 | Rab 3 Feb | 9 | Nilai Dimas Jeblok 2/3 | simpan |
| 21 | Jum 5 Feb | 9 | Nilai Dimas Jeblok 3/3 | follow |
| 22 | Sen 8 Feb | 10 | Ibu Dimas Datang 1/3 | komen |
| 23 | Rab 10 Feb | 10 | Ibu Dimas Datang 2/3 | simpan |
| 24 | Jum 12 Feb | 10 | Ibu Dimas Datang 3/3 | follow |

## F. Sebelum klik Jadwalkan, cek dulu
- [ ] Rujukan riset video Rabu sudah dicek ke sumber aslinya
- [ ] Suara Achird, sapaan di detik ke-5, dan satu CTA di akhir
- [ ] Tidak ada wajah asli, nama sekolah, atau data murid asli
- [ ] Teks terbaca di HP (tidak tertutup tombol aplikasi di kanan dan bawah)
