# Paket Awal Projek mejaguru.id

> **Arsip (28 Des 2026).** Paket ini dari masa gaya 2D dengan Bu Laras. Warna dan huruf di `brand.json` masih sama, tetapi akun, gaya, tokoh, dan suara mengikuti `02-mesin-video-pak-arif/CLAUDE.md`.

## Isi paket

| File / folder | Untuk apa |
| --- | --- |
| tokoh/ | 8 PNG transparan siap pakai: Pak Arif (netral, senang, bingung, capek, ide) dan Bu Laras (netral, senyum, bertanya) |
| acuan/ | Gambar acuan: character sheet Pak Arif, Bu Laras, dan denah Kelas 3B dengan 4 sudut kamera |
| brand.json | Token warna, huruf, ukuran, durasi, tokoh, suara, tagar. Dibaca mesin video setiap render |
| PROMPT-ASET.md | Prompt untuk membuat tokoh lain (Pak Hadi, murid, dll.) dan semua latar Kelas 3B di Gemini |
| reels-motion-core.zip | Mesin video (Remotion). Hanya untuk produksi kontenmu sendiri, jangan dijual atau dibagikan |

## Langkah memulai

1. Buat Project baru di Claude bernama **mejaguru.id**.
2. Pastikan skill **mejaguru-konten** dan **style-mejaguru** sudah disimpan (aktif di akunmu).
3. Unggah ke Project: `brand.json`, `reels-motion-core.zip`, semua file di `tokoh/`, dan `acuan/acuan-kelas-3b.png`.
4. Buat aset yang belum ada dengan `PROMPT-ASET.md`: minimal `latar_A_m1.png`, `latar_B_m1.png`, `latar_kantor.png`, `latar_C.png` untuk Modul 1. Unggah juga ke Project.
5. Isi instruksi Project dengan:

```
Ini projek akun mejaguru.id. Selalu pakai skill mejaguru-konten untuk ide, tokoh, dan naskah.
Untuk video MP4 pakai mesin reels-motion-core dengan skill style-mejaguru, aset dari file Project.
Naskah selalu 5 babak Meja Guru, bukan formula fakta unik.
```

6. Mulai dengan menulis: **buat Ep 1** (naskah dan prompt), lalu **render Ep 1** (video MP4).

## Siklus mingguan

Baca dokumen asal di folder D, coba di kelas, catat 3 baris, lalu buat kontennya. Produk dibuat menjelang modulnya tayang.

## Dokumen pendukung (dibuka di Claude)

- Cerita Meja Guru: Musim 1 (dunia cerita, tokoh, 30 episode)
- 30 Ide Konten Pertama Meja Guru (bahan asal dari folder D, alur 7 modul)
- Kanvas Karakter Meja Guru (character sheet dan acuan Kelas 3B)

Catatan: Panduan Identitas versi awal masih menyebut Bu Laras sebagai host. Yang berlaku sekarang: Pak Arif host (guru baru), Bu Laras mentor, sesuai skill mejaguru-konten.
