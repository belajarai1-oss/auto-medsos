---
name: video-mejaguru
description: Produces Meja Guru episodes (Instagram dari.mejaguru) as 3D low poly chibi videos with Remotion and three.js, starring an unnamed new teacher and Kelas 3B. Use when writing a Meja Guru script or VO, planning a daily Short or a 3-part series, building or editing a scene, composition, character, classroom set, subtitle or camera move in this project, or rendering a Meja Guru video, still or profile picture.
---

# Video Meja Guru

Panduan membuat video Meja Guru di proyek ini, dari topik sampai MP4.
Berlaku untuk Claude Code maupun Antigravity.

## Sebelum mulai

1. Baca `CLAUDE.md` di akar proyek (di Antigravity isinya juga ada di
   `.agents/rules/pegangan-karakter.md`). Itu pegangan karakter dan
   **selalu menang** kalau ada yang bertentangan dengan skill ini.
2. Tokoh, kelas, dan gaya SUDAH ADA. Pakai komponen yang ada, jangan
   membuat ulang. Tugasnya menguatkan dan menjaga konsistensi.
3. Tokoh utama adalah guru baru **tanpa nama**: "Pak Arif" hanya nama
   komponen di kode, tidak pernah disebut di suara atau teks layar.
   Bu Laras tidak tampil; adegan kantor memakai Pak Hadi.

## Alur satu episode

1. **Topik.** Short harian 45-55 detik (115-135 kata). Bila dibuat seri,
   satu seri = 3 episode:
   Eps 1 masalah (CTA komen), Eps 2 solusi + rujukan riset (CTA simpan),
   Eps 3 praktik dengan media (CTA simpan), lalu gabungan 3-5 menit untuk
   YouTube (CTA follow). Rincian: `references/naskah.md`.
2. **Naskah VO.** Bahasa lisan, "aku", kalimat pendek, bercerita.
   Sapaan tetap di detik ke-5, satu CTA di akhir. Tunjukkan naskah ke
   pengguna dan tunggu persetujuan sebelum lanjut.
3. **Suara VO:** **Achird** (Gemini TTS), disimpan di
   `public/vo/<nama>.wav`. Jangan mengganti suara.
4. **Data waktu VO** di `src/data/vo-<nama>.json`: waktu tiap kata dan
   bukaan mulut per frame. Formatnya ada di `references/kode.md`.
5. **Komposisi** di `src/video/<Nama>.tsx`. Ikuti pola
   `src/video/Perkenalan.tsx`: aksi ditempel ke kata yang diucapkan lewat
   `saat('kata')`, jadwal ekspresi, kamera per adegan, subtitle karaoke,
   transisi, audio.
6. **Daftarkan** di `src/Root.tsx` dengan ukuran dari `VIDEO`
   (1080 x 1920, 30 fps).
7. **Cek**: `npm run cek`, lihat di Studio, render beberapa gambar diam
   di detik-detik penting dan periksa sendiri sebelum render penuh.
8. **Render** MP4 ke folder `out/`.

## Perintah

```
npm install                       # sekali, setelah proyek dipindah
npm run studio                    # pratinjau di http://localhost:3000
npm run cek                       # cek kesalahan kode (TypeScript)
npx remotion still src/index.ts <ID> out/<ID>.png --frame=<N>
npx remotion render src/index.ts <ID> out/<ID>.mp4
npm run sinkron-agen              # salin skill & aturan ke Claude dan Antigravity
```

Untuk memeriksa detail, render diam dengan `--scale=2`.

## Aturan kode yang tidak boleh dilanggar

- Pak Arif selalu dari `src/karakter/PakArif.tsx` (`<PakArif ekspresi="..." />`).
  Jangan mengubah pakaian, warna, atau bentuk wajahnya per video.
- Setiap adegan 3D wajib memasang `<CahayaStandar />`.
- Warna hanya dari `src/warna.ts`. Merah Koreksi khusus tanda salah.
- Huruf hanya `FREDOKA` dan `NUNITO` dari `src/huruf.ts`. Jangan memuat
  Google Fonts langsung di file lain (render bisa macet).
- Kamera three.js bawaan menatap titik (0,0,0). Selalu arahkan dengan
  `KameraGerak` atau `KameraTatap`, dan pakai sudut tetap `SUDUT` A-D dari
  `src/latar/sudut.ts`.
- Material tokoh memakai `toneMapped={false}` supaya warna tetap sesuai
  palet. Ikuti itu untuk benda baru yang warnanya harus tepat.
- Gerakan dihitung dari `useCurrentFrame()`. Jangan memakai waktu
  sungguhan, `Math.random()`, atau animasi CSS: hasil render jadi tidak
  sama dengan pratinjau.

Daftar komponen, sudut kamera, dan format data: `references/kode.md`.
Rincian tokoh dan ekspresi: `references/karakter.md`.

## Tokoh dan murid baru

- Murid baru boleh diberi sifat dari usulan teman semeja di komentar,
  tapi ciri tetap murid yang sudah ada tidak berubah.
- Setiap prompt pembuatan karakter (gambar maupun model) selalu menyertakan
  kalimat: "buatkan versiku sendiri, jangan dijiplak".
- Gaya low poly chibi bersudut. BUKAN voxel/kotak.

## Larangan isi

Tidak pernah: politik, gaji/honorer, kritik lembaga, ejekan pada murid,
wajah/nama asli/nama sekolah/data murid asli pemilik akun.
