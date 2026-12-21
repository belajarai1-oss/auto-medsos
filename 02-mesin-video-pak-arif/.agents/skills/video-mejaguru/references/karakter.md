# Tokoh Meja Guru di kode

Sumber kebenaran ciri tokoh adalah `CLAUDE.md`. File ini hanya menjelaskan
cara memakainya di kode.

## Pak Arif · `src/karakter/PakArif.tsx`

```tsx
<PakArif
  ekspresi="netral"     // netral | ide | bingung | gugup | senang | kaget
  tanganKanan="dada"    // "dada" (default): pensil kuning setinggi dada · "turun"
  idle                  // napas pelan + kilatan lensa berdenyut (default aktif)
  bayangan              // bayangan bulat di lantai (default aktif)
  bicara={vo.mulut[frame] ?? 0}  // bukaan mulut 0-1 dari data VO (default 0 = diam)
/>
```

- Titik (0,0,0) = lantai di antara kedua kaki, menghadap +z.
  Tinggi total `TINGGI_PAK_ARIF` (±2,41 satuan), kepala ±1/3 tinggi.
- Daftar ekspresi untuk dipakai berulang: `DAFTAR_EKSPRESI`.
- Emosi hanya lewat lensa, alis, dan mulut. **Mata tidak pernah terlihat.**
- Saat `bicara` di atas 0,06, mulut ekspresi diganti oval terbuka yang
  tingginya mengikuti suara (lebarnya tetap mengikuti ekspresi). Di sela
  kata, mulut kembali ke bentuk ekspresinya.

| Ekspresi | Lensa | Alis / mulut |
| --- | --- | --- |
| netral | satu kilatan miring kecil di pojok | datar, senyum tipis |
| ide | kilatan bintang menyapu kedua lensa | naik, senyum terbuka |
| bingung | berkabut dengan pusaran kecil | satu naik satu turun, mulut miring |
| gugup | kilatan berkedip cepat + setetes keringat | turun, mulut bergelombang |
| senang | pantulan hangat kekuningan | sedikit naik, senyum lebar |
| kaget | putih polos tanpa kilatan | naik tinggi, mulut "o" |

- Ganti ekspresi mengikuti kata di VO (lihat `JADWAL_EKSPRESI` di
  `src/video/Perkenalan.tsx`). Beri sedikit "pop" skala saat berganti.
- Lembar cek: komposisi `PakArif-Model` (depan/samping) dan
  `PakArif-Ekspresi` (6 ekspresi). Render diam keduanya setelah mengubah
  model, lalu bandingkan.

## Murid Kelas 3B

20 murid, baru 4 yang punya sifat. Ciri tetap tidak boleh berubah:

| Nama | Sifat | Ciri tetap |
| --- | --- | --- |
| Dimas | paling aktif, tidak bisa diam | rambut hitam berdiri, seragam putih, celana merah, satu kaus kaki melorot |
| Nara | pemalu | dua kuncir, seragam putih, rok merah, memeluk buku, menunduk |
| Bima | selalu bertanya | kacamata bulat kecil, tas kebesaran, tangan terangkat |
| Sasa | cepat bosan | rambut pendek, bando kuning, seragam putih, rok merah, menguap |

Nama murid di bangku: `NAMA_MURID` di `src/latar/Kelas3B.tsx`.

## Tokoh pendukung (jarang tampil)

- Pak Hadi: guru paling senior, gagap teknologi, peci hitam, batik coklat,
  kumis abu-abu, memegang teh.
- Kepala sekolah: jas gelap di atas batik, serius tapi adil.
- Bu Laras: TIDAK tampil untuk saat ini.

Kalau perlu membuat tokoh baru dalam 3D: pakai pola `PakArif.tsx`
(komponen `Bahan` bersudut, warna dari `warna.ts`, bangun dasar low poly),
buat lembar cek depan/samping, dan sertakan
"buatkan versiku sendiri, jangan dijiplak" di setiap prompt.
