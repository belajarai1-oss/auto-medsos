# Peta kode proyek

Remotion 4 + React 19 + three.js lewat `@remotion/three` dan
`@react-three/fiber`. Pintu masuk: `src/index.ts` → `src/Root.tsx`.

## Folder

```
src/
  Root.tsx              daftar komposisi (ID yang muncul di Studio)
  warna.ts              WARNA (palet) + VIDEO (1080 x 1920, 30 fps)
  huruf.ts              FREDOKA, NUNITO (satu-satunya tempat memuat huruf)
  KameraGerak.tsx       kamera bergerak: posisi, tatap, fov + campur()
  KameraTatap.tsx       kamera diam yang menatap satu titik
  karakter/
    PakArif.tsx         model Pak Arif + 6 ekspresi
    CahayaStandar.tsx   tata cahaya wajib di setiap adegan 3D
  latar/
    Kelas3B.tsx         ruang Kelas 3B, TITIK_GURU, TITIK_MEJA_GURU, NAMA_MURID
    sudut.ts            SUDUT kamera tetap A-D
  video/
    Perkenalan.tsx      contoh episode lengkap: ikuti polanya
    Subtitle.tsx        subtitle karaoke di atas kertas bergaris
    elemen.tsx          elemen layar 2D dan transisi (lihat di bawah)
  data/vo-*.json        waktu kata + bukaan mulut dari VO
  PakArifModel.tsx      lembar cek depan/samping
  PakArifEkspresi.tsx   lembar cek 6 ekspresi
public/
  vo/*.wav              rekaman VO (Achird; video perkenalan lama memakai Brio)
  sfx/*.wav             kertas, pop, stempel, whoosh-short
```

## Sudut kamera tetap (`src/latar/sudut.ts`)

| Sudut | Isi |
| --- | --- |
| A | lebar, dari belakang kelas |
| B | dekat Pak Arif |
| C | meja guru |
| D | deretan bangku |

Pakai sudut ini sebagai titik awal, geser sedikit per adegan (lihat
`kameraPada` di `Perkenalan.tsx`), jangan membuat sudut baru tanpa alasan.

## Kerangka adegan 3D

```tsx
<ThreeCanvas width={width} height={height} camera={{position: SUDUT.A.posisi, fov: SUDUT.A.fov}}>
  <KameraGerak posisi={kam.posisi} tatap={kam.tatap} fov={kam.fov} />
  <CahayaStandar />
  <Kelas3B />
  <group position={TITIK_GURU} rotation={[0, kam.putar, 0]}>
    <PakArif ekspresi={ekspresi} />
  </group>
</ThreeCanvas>
```

Lapisan 2D (judul, kartu, subtitle, transisi) ditaruh setelah
`ThreeCanvas` di dalam `AbsoluteFill` yang sama. Audio pakai `<Audio>` dan
`staticFile('vo/...')` / `staticFile('sfx/...')`.

## Elemen layar siap pakai (`src/video/elemen.tsx`)

Semua menerima `t` (detik) dan jendela waktu `dari`/`sampai` atau `pada`.

- Judul dan label: `JudulHook`, `LabelHari`, `ChipAjakan`, `KartuPenutup`
- Isi kelas dan murid: `BarisIsiKelas`, `BarisMurid`, `Ikon`
- Seri dan media sosial: `KartuSeri`, `ProfilIG`, `HPTemanSemeja`
- Benda cerita: `KunciSuratTugas`, `IkonPakArif`
- Transisi: `SapuanPenghapus`, `KertasJatuh`, `LewatPintu`
- Pelembut waktu: `naik(t, a, b)`, `halus(t, a, b)`

## Data VO (`src/data/vo-<nama>.json`)

```json
{
  "fps": 30,
  "durasi": 60.27,
  "mulut": [0.0, 0.19, 0.44, ...],
  "kata": [{"teks": "Hai,", "mulai": 3.829, "selesai": 4.217, "blok": 1}],
  "blok": [{"mulai": 3.829, "selesai": 11.317}]
}
```

- `mulut`: bukaan mulut 0-1 untuk setiap frame (panjang ≈ durasi × fps).
- `kata`: waktu tiap kata dalam detik, `blok` = nomor kalimat/paragraf.
- `blok`: rentang waktu tiap blok ucapan.
- Alat pembuat file ini **belum disimpan di proyek**. Kalau perlu membuat
  yang baru, tanyakan dulu ke pengguna atau buat skrip baru di `scripts/`
  (misalnya pengenal ucapan untuk waktu kata + kekerasan suara per frame
  untuk `mulut`), lalu cocokkan teks kata dengan naskah asli.

## Pola waktu (dari `Perkenalan.tsx`)

- `saat('kata', sesudahDetik)` mencari waktu mulai kata di VO. Semua aksi,
  transisi, dan ganti ekspresi ditempel ke kata, bukan ke detik tetap,
  supaya tetap pas kalau VO direkam ulang.
- Durasi komposisi = durasi VO + ±1,6 detik ekor.
- Subtitle: baris 2-4 kata, putus di tanda baca atau jeda > 0,45 detik.
  Kata penting diberi stabilo kuning lewat `penting`.

## Mendaftarkan komposisi

```tsx
<Composition
  id="Nama-Episode"
  component={NamaEpisode}
  durationInFrames={Math.round(DURASI_DETIK * VIDEO.fps)}
  fps={VIDEO.fps}
  width={VIDEO.lebar}
  height={VIDEO.tinggi}
/>
```

## Jebakan yang sudah pernah terjadi

- Kamera bawaan menatap kaki tokoh → selalu pasang `KameraGerak`/`KameraTatap`.
- Lensa putih tampak abu-abu → material perlu `toneMapped={false}`.
- Rambut/benda tipis tembus pandang dari belakang → `side={DoubleSide}`.
- Mengubah prop `camera` di `ThreeCanvas` tidak langsung terlihat di
  Studio → muat ulang halaman.
- Terlalu banyak varian huruf membuat render macet → hanya lewat `huruf.ts`.
