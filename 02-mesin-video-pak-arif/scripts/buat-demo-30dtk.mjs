// Merender contoh video 30 detik (15 dtk Short 9:16 + 15 dtk Video Panjang 16:9)
// untuk melihat langsung gerakan kamera, animasi tokoh, papan tulis hidup, diagram, & BGM/SFX.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const MESIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(MESIN, 'out');
fs.mkdirSync(OUT, {recursive: true});

// ---------- 1. Props Cuplikan Short (15 detik, 9:16) ----------
const propsShort = {
  label: 'Demo Upgrade · 1/3',
  logo: 'paket-bulan-1/logo.png',
  audio: null,
  sfx: true,
  bgm: true,
  durasi: 15,
  adegan: [
    {
      mulai: 0,
      durasi: 3,
      judul: '**KEMARIN HAFAL, HARI INI LUPA?**',
      fokus: [{jenis: 'murid', nama: 'bima'}],
      ekspresiArif: 'netral',
      aturMurid: {bima: {tanganKanan: 'angkat', ekspresi: 'tanya'}},
      kartu: null,
      papanTulis: ['PERKALIAN 7', '**7 × 8 = ???**'],
      sfxMasuk: 'pop',
    },
    {
      mulai: 3,
      durasi: 3,
      judul: 'Halo, aku **guru baru** 👓',
      fokus: [{jenis: 'arif'}],
      ekspresiArif: 'netral',
      aturMurid: {},
      kartu: null,
      papanTulis: ['PERKALIAN 7', '7×6=42 · 7×7=49', '**7×8=56 ✓**'],
      sfxMasuk: 'whoosh',
    },
    {
      mulai: 6,
      durasi: 3,
      judul: 'Baru lewat satu malam...',
      fokus: [{jenis: 'papan'}, {jenis: 'arifDekat'}],
      ekspresiArif: 'bingung',
      aturMurid: {},
      kartu: null,
      papanTulis: ['TES PAGI INI', '**7 × 8 = ???**'],
      popup: {siapa: 'Bima (Kelas 3B)', teks: '"7 × 8 berapa, Pak?"'},
      sfxMasuk: 'pop',
    },
    {
      mulai: 9,
      durasi: 3,
      judul: '**SATU KELAS HENING...**',
      fokus: [{jenis: 'murid', nama: 'sasa'}, {jenis: 'belakang'}],
      ekspresiArif: 'gugup',
      aturMurid: {sasa: {ekspresi: 'menguap'}, dimas: {pose: 'berdiri'}},
      kartu: null,
      papanTulis: ['TES PAGI INI', '**7 × 8 = ???**'],
      sfxMasuk: 'whoosh',
    },
    {
      mulai: 12,
      durasi: 3,
      judul: '**PERNAH ALAMI?** Tulis di komen 👇',
      fokus: [{jenis: 'arifDekat'}],
      ekspresiArif: 'senang',
      aturMurid: {},
      kartu: null,
      papanTulis: ['MEJA GURU', '**TULIS DI KOMEN 👇**'],
      sfxMasuk: 'ding',
    },
  ],
  subtitle: [
    {mulai: 0.2, akhir: 2.8, kata: [{teks: '7 x 8', sorot: true}, {teks: 'berapa,', sorot: false}, {teks: 'Pak?', sorot: false}]},
    {mulai: 3.1, akhir: 5.8, kata: [{teks: 'Halo,', sorot: false}, {teks: 'aku', sorot: false}, {teks: 'guru baru!', sorot: true}]},
    {mulai: 6.2, akhir: 8.8, kata: [{teks: 'Kemarin', sorot: false}, {teks: 'lancar,', sorot: false}, {teks: 'sekarang LUPA!', sorot: true}]},
    {mulai: 9.2, akhir: 11.8, kata: [{teks: 'Kipas angin', sorot: false}, {teks: 'sampai', sorot: false}, {teks: 'berderit...', sorot: true}]},
    {mulai: 12.1, akhir: 14.8, kata: [{teks: 'Tulis', sorot: false}, {teks: 'caramu di', sorot: false}, {teks: 'KOMENTAR!', sorot: true}]},
  ],
};

// ---------- 2. Props Cuplikan Video Panjang (15 detik, 16:9) ----------
const propsYoutube = {
  durasi: 15,
  bgm: true,
  segmen: [
    {
      mulai: 0,
      durasi: 3,
      babak: 'Babak 1/5 · 3D Hook',
      audio: null,
      jenis: '3d',
      fokus: [{jenis: 'arif'}, {jenis: 'kelas'}],
      ekspresiArif: 'bingung',
      aturMurid: {dimas: {pose: 'berdiri'}},
      papanTulis: ['HARI PERTAMA NGAJAR', '**MULAI DARI MANA?!**'],
      subtitle: [
        {
          mulai: 0.2,
          akhir: 2.8,
          kata: [
            {teks: 'Hari pertama,', sorot: false},
            {teks: 'map kurikulum', sorot: true},
            {teks: 'setebal bantal!', sorot: false},
          ],
        },
      ],
    },
    {
      mulai: 3,
      durasi: 3,
      babak: 'Babak 1/5 · Intro',
      audio: null,
      jenis: '2d',
      label: 'Halo, aku guru baru 👓',
      host: 'netral',
      posisiHost: 'kiri',
      baris: [
        {teks: 'Wali **Kelas 3B** (20 murid)'},
        {teks: 'Belajar dari **kebijakan** sampai **praktik kelas**'},
      ],
      subtitle: [
        {
          mulai: 0.2,
          akhir: 2.8,
          kata: [
            {teks: 'Halo,', sorot: false},
            {teks: 'aku guru baru', sorot: true},
            {teks: 'wali Kelas 3B.', sorot: false},
          ],
        },
      ],
    },
    {
      mulai: 6,
      durasi: 3,
      babak: 'Babak 2/5 · Diagram Alur',
      audio: null,
      jenis: '2d',
      judul: 'Empat Langkah dari **Dokumen ke Kelas**',
      host: 'ide',
      posisiHost: 'kiri',
      alur: [
        {nomor: '1', judul: 'CP', sub: 'Pemerintah'},
        {nomor: '2', judul: 'TP', sub: 'Tujuan kecil'},
        {nomor: '3', judul: 'ATP', sub: 'Urutan ajar'},
        {nomor: '4', judul: 'Modul', sub: 'Siap kelas'},
      ],
      subtitle: [
        {
          mulai: 0.2,
          akhir: 2.8,
          kata: [
            {teks: 'Cukup ikuti', sorot: false},
            {teks: '4 langkah', sorot: true},
            {teks: 'dari CP ke Modul!', sorot: false},
          ],
        },
      ],
    },
    {
      mulai: 9,
      durasi: 3,
      babak: 'Babak 2/5 · Fase SD/MI',
      audio: null,
      jenis: '2d',
      judul: 'Pembagian **Fase SD / MI**',
      kolom: [
        {judul: 'Fase A', sub: 'Kelas 1 – 2', isi: 'Fondasi baca, tulis & hitung'},
        {judul: 'Fase B', sub: 'Kelas 3 – 4', isi: 'Target Kelas 3B sampai akhir kelas 4', sorot: true},
        {judul: 'Fase C', sub: 'Kelas 5 – 6', isi: 'Pendalaman nalar & proyek'},
      ],
      subtitle: [
        {
          mulai: 0.2,
          akhir: 2.8,
          kata: [
            {teks: 'Kelas 3 ada di', sorot: false},
            {teks: 'Fase B', sorot: true},
            {teks: 'bareng Kelas 4.', sorot: false},
          ],
        },
      ],
    },
    {
      mulai: 12,
      durasi: 3,
      babak: 'Babak 3/5 · Praktik Kelas',
      audio: null,
      jenis: '2d',
      judul: 'Biar Nggak Pusing di **Jam Pertama**',
      host: 'senang',
      posisiHost: 'kanan',
      banding: {
        kiriJudul: 'Jangan Langsung',
        kiriIsi: 'Baca **200 halaman** dokumen sekaligus',
        kananJudul: 'Cara Praktis',
        kananIsi: 'Pecah CP jadi **1 aktivitas** 35 menit',
      },
      subtitle: [
        {
          mulai: 0.2,
          akhir: 2.8,
          kata: [
            {teks: 'Pecah CP jadi', sorot: false},
            {teks: '1 aktivitas', sorot: true},
            {teks: 'siap masuk kelas!', sorot: false},
          ],
        },
      ],
    },
  ],
};

const filePropsShort = path.join(OUT, 'props-demo-short.json');
const filePropsYt = path.join(OUT, 'props-demo-yt.json');
const mp4Short = path.join(OUT, 'demo-short-15dtk.mp4');
const mp4Yt = path.join(OUT, 'demo-youtube-15dtk.mp4');
const mp4Gabung = path.join(OUT, 'demo-upgrade-30detik.mp4');

fs.writeFileSync(filePropsShort, JSON.stringify(propsShort, null, 2));
fs.writeFileSync(filePropsYt, JSON.stringify(propsYoutube, null, 2));

const jalankan = (cmd, args, cwd = MESIN) => {
  const r = spawnSync(cmd, args, {cwd, stdio: 'inherit', shell: true});
  if (r.status !== 0) process.exit(r.status || 1);
};

console.log('\n🎬 [1/3] Merender Cuplikan Short (15 detik · 9:16)...');
jalankan('npx', ['remotion', 'render', 'src/index.ts', 'ShortsPaket', `"${mp4Short}"`, `--props="${filePropsShort}"`, '--scale=0.75']);

console.log('\n📺 [2/3] Merender Cuplikan Video Panjang (15 detik · 16:9)...');
jalankan('npx', ['remotion', 'render', 'src/index.ts', 'YoutubeCampuran', `"${mp4Yt}"`, `--props="${filePropsYt}"`, '--scale=0.75']);

console.log('\n🎞️ [3/3] Menggabungkan jadi 1 video demo 30 detik (1280x720)...');
const filter = [
  // Bagian 1 (Short 9:16) diletakkan rapi di tengah kanvas 1280x720 berlatar krem Meja Guru
  '[0:v]scale=-2:720,pad=1280:720:(ow-iw)/2:0:color=#1F4E45,setsar=1,fps=30[v0]',
  // Bagian 2 (Video Panjang 16:9) penuh 1280x720
  '[1:v]scale=1280:720,setsar=1,fps=30[v1]',
  '[v0][0:a][v1][1:a]concat=n=2:v=1:a=1[v][a]',
].join(';');

jalankan('ffmpeg', [
  '-y',
  '-i', `"${mp4Short}"`,
  '-i', `"${mp4Yt}"`,
  '-filter_complex', `"${filter}"`,
  '-map', '"[v]"',
  '-map', '"[a]"',
  '-c:v', 'libx264',
  '-pix_fmt', 'yuv420p',
  '-crf', '20',
  '-c:a', 'aac',
  '-b:a', '160k',
  `"${mp4Gabung}"`,
]);

console.log(`\n✅ SELESAI! Video demo 30 detik tersimpan di:\n   ${mp4Gabung}\n`);
