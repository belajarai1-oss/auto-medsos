// Tahap 1 Otomasi: Menyiapkan Storyboard (dari antrean naskah atau AI Gemini gratis)
// lalu mengirim pratinjau + tombol persetujuan ke Telegram HP.
//
// Pemakaian:
//   node 07-otomasi-cloud/scripts/buat-storyboard.mjs --jenis=otomatis
//   node 07-otomasi-cloud/scripts/buat-storyboard.mjs --jenis=short [--target=2] [--ulang] [--revisi="ubah hook"] [--dry-run]
//   node 07-otomasi-cloud/scripts/buat-storyboard.mjs --jenis=panjang [--target=01-dari-kurikulum-ke-jam-pertama] [--ulang] [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {sekarangWIB} from './lib/waktu.mjs';
import {pilihJadwalTayang, simpanYangMenunggu} from './lib/antrean.mjs';
import {rapikanSegmen} from '../../02-mesin-video-pak-arif/scripts/rapikan-segmen.mjs';
import {kirimPesanTelegram, escHTML} from './lib/telegram.mjs';
import {ambilCaptionShort, buatCaptionPanjang} from './lib/caption.mjs';
import {cariRisetGratis, ambilRujukanTersimpan, simpanRisetTerverifikasi} from './lib/riset.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILE_ANTREAN = path.join(ROOT, '07-otomasi-cloud', 'antrean-jadwal.json');
const FILE_NASKAH_SHORT = path.join(ROOT, '03-episode-dan-naskah', 'paket-bulan-1', 'naskah-12-video.md');
const FILE_CAPTION_SHORT = path.join(ROOT, '03-episode-dan-naskah', 'paket-bulan-1', 'caption-dan-tagar.md');
const FOLDER_YOUTUBE = path.join(ROOT, '03-episode-dan-naskah', 'youtube-dari-kebijakan-ke-kelas');
const FILE_ATURAN = path.join(ROOT, '02-mesin-video-pak-arif', 'CLAUDE.md');
const FILE_IDE_YT = path.join(ROOT, '03-episode-dan-naskah', 'ide-youtube-10-menit.md');

// Muat .env lokal jika ada
for (const envFile of [
  path.join(ROOT, '07-otomasi-cloud', '.env'),
  path.join(ROOT, '02-mesin-video-pak-arif', '.env'),
]) {
  if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(envFile);
  }
}

const args = process.argv.slice(2);
const ambilArg = (kunci, def = '') => {
  const pref = `--${kunci}=`;
  const hit = args.find((a) => a.startsWith(pref));
  return hit ? hit.slice(pref.length) : def;
};
const jenisArg = ambilArg('jenis', 'otomatis');
const targetArg = ambilArg('target', '');
const revisiArg = ambilArg('revisi', '');
const paksaUlang = args.includes('--ulang') || Boolean(revisiArg);
const dryRun = args.includes('--dry-run');

function bacaAntrean() {
  return JSON.parse(fs.readFileSync(FILE_ANTREAN, 'utf8'));
}

function simpanAntrean(data) {
  fs.writeFileSync(FILE_ANTREAN, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function bacaShortDariMarkdown(nomor) {
  if (!fs.existsSync(FILE_NASKAH_SHORT)) return null;
  const teks = fs.readFileSync(FILE_NASKAH_SHORT, 'utf8').replace(/\r\n/g, '\n');
  const baris = teks.split('\n');
  const mulai = baris.findIndex((b) => b.startsWith(`## Video ${nomor} ·`));
  if (mulai < 0) return null;
  let akhir = baris.findIndex((b, i) => i > mulai && /^(## |# |---)/.test(b));
  if (akhir < 0) akhir = baris.length;
  const bagian = baris.slice(mulai, akhir);
  const judul = bagian[0].replace(/^## /, '').trim();
  const iNaskah = bagian.findIndex((b) => b.startsWith('**Naskah suara'));
  const barisSuara = [];
  if (iNaskah >= 0) {
    for (let i = iNaskah + 1; i < bagian.length; i++) {
      const t = bagian[i].trim();
      if (!t) {
        if (barisSuara.length) break;
        continue;
      }
      if (/^(>|⚠️|## |# |---)/.test(t)) break;
      barisSuara.push(t);
    }
  }
  const teksSuara = barisSuara.join('\n').trim();
  const adegan = bagian
    .filter((b) => /^\|\s*\d+-\d+\s*\|/.test(b))
    .map((b) => {
      const m = b.match(/^\|\s*(\d+-\d+)\s*\|([^|]+)\|([^|]+)\|/);
      return m ? `${m[1]} dtk: ${m[3].trim().replace(/\*\*/g, '')}` : null;
    })
    .filter(Boolean);
  const catatan = bagian
    .filter((b) => b.startsWith('> ') || b.startsWith('⚠️'))
    .map((b) => b.replace(/^> /, '').trim());
  return {judul, teksSuara, adegan, catatan};
}

// Google bisa menutup model lama sewaktu-waktu, jadi dicoba berurutan sampai ada yang berhasil.
const MODEL_TEKS = [
  process.env.GEMINI_TEXT_MODEL,
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-flash-latest',
].filter((m, i, a) => m && a.indexOf(m) === i);
const BATAS_PER_MODEL_MS = 90_000;
const BATAS_TOTAL_MS = 210_000; // workflow dibatasi 10 menit untuk short + panjang

// periksa(hasil) mengembalikan teks masalah bila isi JSON tidak lengkap, atau '' bila aman.
async function panggilGeminiTeks(prompt, periksa = () => '') {
  const kunci = (process.env.GEMINI_API_KEY || '').trim();
  if (!kunci) throw new Error('GEMINI_API_KEY belum diisi untuk generate storyboard AI.');
  const tenggat = Date.now() + BATAS_TOTAL_MS;
  const daftarGagal = [];

  for (const model of MODEL_TEKS) {
    const sisa = tenggat - Date.now();
    if (sisa < 5_000) {
      daftarGagal.push('waktu habis');
      break;
    }
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'x-goog-api-key': kunci},
        signal: AbortSignal.timeout(Math.min(BATAS_PER_MODEL_MS, sisa)),
        body: JSON.stringify({
          contents: [{parts: [{text: prompt}]}],
          generationConfig: {responseMimeType: 'application/json', temperature: 0.7},
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(`${res.status} ${data?.error?.message || 'error'}`);
      const teks = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
      if (!teks) throw new Error('jawaban kosong');
      const hasil = JSON.parse(teks);
      const masalah = periksa(hasil);
      if (masalah) throw new Error(masalah);
      console.log(`🤖 Storyboard dibuat dengan model ${model}.`);
      return hasil;
    } catch (err) {
      const pesan = `${model}: ${err.message.slice(0, 120)}`;
      daftarGagal.push(pesan);
      console.warn(`⚠️ Gemini ${pesan}`);
    }
  }
  throw new Error(`Semua model Gemini gagal. ${daftarGagal.join(' | ')}`);
}

function periksaShort(hasil) {
  if (!hasil?.judulRingkas || !hasil?.naskahSuara) return 'judul atau naskah suara kosong';
  if (!Array.isArray(hasil.adegan) || hasil.adegan.length < 5) return 'adegan kurang dari 5';
  return '';
}

function periksaPanjang(hasil) {
  if (!hasil?.judul) return 'judul kosong';
  if (!Array.isArray(hasil.segmen) || hasil.segmen.length < 7) return 'segmen kurang dari 7';
  return rapikanSegmen(hasil.segmen).masalah.join('; ');
}

const TOPIK_RISET_SD = [
  'retrieval practice spaced repetition elementary classroom',
  'formative assessment feedback primary school students',
  'classroom management positive behavior elementary',
  'peer tutoring reading fluency elementary school',
  'concrete pictorial abstract math elementary',
  'growth mindset praise motivation elementary students',
  'active learning engagement primary school',
  'parent teacher communication student engagement',
];

function blokPromptRiset(daftarRiset) {
  if (!daftarRiset || !daftarRiset.length) return '';
  return [
    '\nRUJUKAN RISET ASLI TERVERIFIKASI (Open Access Gratis — WAJIB pakai HANYA data ini bila menyebut riset, DILARANG mengarang nama peneliti/tahun lain!):',
    ...daftarRiset.map(
      (r, i) =>
        `${i + 1}. ${r.sitasi} — "${r.judul}" (${r.jurnal})\n   Link gratis: ${r.urlGratis}\n   Ringkasan abstrak: ${r.abstrak}`,
    ),
  ].join('\n');
}

function formatBlokRisetTelegram(daftarRiset = []) {
  if (!daftarRiset.length) return [];
  return [
    '',
    `<b>📚 Rujukan Riset Asli (Gratis Bisa Dibuka):</b>`,
    ...daftarRiset.map(
      (r) =>
        `• <b>${escHTML(r.sitasi)}</b> (${escHTML(r.jenisTautan || 'Gratis ✅')})\n  🔗 <a href="${escHTML(r.urlGratis)}">${escHTML(r.urlGratis)}</a>`,
    ),
  ];
}

// Mengganti bagian "## Video N" yang sudah ada di tempatnya (judul bagian dipertahankan) dan membuang
// salinan gandanya. Mengembalikan null bila nomor itu belum ada.
// Tanpa ini, versi baru menumpuk di akhir file sementara mesin render tetap membaca versi lama.
function gantiBagianVideo(teks, nomor, barisIsi) {
  const baris = teks.split('\n');
  const awal = `## Video ${nomor} ·`;
  const batas = (mulai) => {
    const i = baris.findIndex((b, n) => n > mulai && /^(## |# |---)/.test(b));
    return i < 0 ? baris.length : i;
  };
  const pertama = baris.findIndex((b) => b.startsWith(awal));
  if (pertama < 0) return null;
  for (;;) {
    const ganda = baris.findIndex((b, n) => n > pertama && b.startsWith(awal));
    if (ganda < 0) break;
    const akhir = batas(ganda);
    let mulai = ganda;
    while (mulai > pertama + 1 && (baris[mulai - 1] === '' || baris[mulai - 1] === '---' || baris[mulai - 1].startsWith('# OTOMATIS ·'))) mulai--;
    baris.splice(mulai, akhir - mulai, '');
  }
  const akhir = batas(pertama);
  baris.splice(pertama + 1, akhir - pertama - 1, ...barisIsi, '');
  return baris.join('\n').trimEnd() + '\n';
}

async function generateShortBaru(nomor, catatanRevisi = '') {
  const lama = bacaShortDariMarkdown(nomor);
  const aturan = fs.existsSync(FILE_ATURAN) ? fs.readFileSync(FILE_ATURAN, 'utf8') : '';

  // Cari & cek riset Open Access gratis secara otomatis sebelum menulis naskah
  const queryRiset = catatanRevisi
    ? `${catatanRevisi} primary school teaching`
    : TOPIK_RISET_SD[(nomor - 1) % TOPIK_RISET_SD.length];
  let risetTerverifikasi = [];
  // Penulisan ulang mempertahankan topik lama, jadi jangan tempelkan riset acak yang tidak nyambung.
  if (!lama || catatanRevisi) try {
    console.log(`🔎 Mencari & memverifikasi riset gratis di OpenAlex ("${queryRiset}")...`);
    risetTerverifikasi = await cariRisetGratis(queryRiset, {jumlah: 2});
    if (risetTerverifikasi.length) {
      simpanRisetTerverifikasi(ROOT, {labelVideo: `Short #${nomor}`, daftarRiset: risetTerverifikasi});
      console.log(`📚 ${risetTerverifikasi.length} rujukan gratis terverifikasi & tersimpan.`);
    }
  } catch (err) {
    console.warn(`⚠️ Pencarian riset OpenAlex dilewati sementara: ${err.message}`);
  }

  const prompt = `Kamu penulis naskah akun Meja Guru (@dari.mejaguru). Ikuti pegangan karakter berikut:
${aturan.slice(0, 3500)}
${blokPromptRiset(risetTerverifikasi)}

${lama?.teksSuara ? `Ini penulisan ulang untuk "${lama.judul}". Naskah sebelumnya:
"${lama.teksSuara}"
WAJIB pertahankan topik, masalah, tokoh, dan perannya di dalam seri (video sebelum/sesudahnya menyambung ke cerita ini). Yang ditulis ulang hanya cara bercerita dan visualnya, kecuali catatan revisi meminta lain.
` : ''}
Tugas: Buat 1 storyboard video YouTube Shorts vertikal 9:16 (Video ${nomor}, target **28-38 detik** padat tanpa jeda kosong) bergaya **Edutainment Komedi Kehidupan Guru & Murid Kelas 3B**.
${catatanRevisi ? `Catatan revisi dari pemilik: ${catatanRevisi}` : lama ? '' : 'Pilih salah satu pilar pertumbuhan: (A) Komedi kehidupan guru baru & Pak Hadi, (B) Tingkah/pertanyaan polos murid Kelas 3B (Dimas/Bima/Sasa/Nara), (C) Trik mengajar ringan 1 menit dibungkus cerita lucu, atau (D) Serial interaktif melibatkan komentar teman semeja.'}

Aturan ketat (Breakout YouTube Shorts — Target Tetap Menonton >= 70% & Konversi Subscriber):
- JANGAN PERNAH sebut nama "Pak Arif" atau "Bu Laras" di mana pun! Host adalah guru baru tanpa nama pribadi; rekan senior di ruang guru adalah Pak Hadi.
- 0-2,5 detik pertama WAJIB langsung HOOK konflik/kelakuan lucu/pertanyaan mengejutkan (dilarang buka dengan guru berdiri diam atau salam pembuka!).
- JANGAN memaksa sapaan berulang "Halo, aku guru baru yang belajar..." di detik ke-5 bila memutus alur komedi/konflik (identitas sudah langsung dikenali dari kacamata putih berkilat!).
- Naskah suara WAJIB **72-95 kata** (±28-38 detik dengan suara Achird — padat, ritme "Tetapi -> Maka", kalimat pendek 5-10 kata, bahasa lisan akrab "aku"). Boleh memakai dialog 2 suara dengan menandai baris \`[Guru]: ...\` dan \`[Pak Hadi]: ...\` bila Pak Hadi tampil!
- Buat 6 adegan berirama cepat (3-6 detik/adegan) agar TIDAK pernah statis. Pilihan kode gambar: [A] arif_netral, [A] arif_kaget, [A] arif_bingung, [A] arif_capek, [A] arif_ide, [A] arif_senang, [B] dimas, [B] nara, [B] bima, [B] sasa, [B] hadi_netral, [C] kelas-dari-mata-guru, [C] kelas-dari-belakang, "papan tulis", "banding", atau "kotak teks".
- Teks layar WAJIB singkat (maks 4-6 kata, 1 baris bersih). Kolom "papanTulis" pisahkan 2 baris dengan " / ".
- Akhiri dengan punchline tajam, seamless loop, cliffhanger, atau 1 pertanyaan pemancing komentar spesifik (jangan bilang "sekian terima kasih" atau spam CTA!).
- Judul YouTube WAJIB tajam & memicu penasaran, **maksimal 50 karakter** (JANGAN tambah akhiran kaku "| Meja Guru #shorts" di judul; taruh 3 tagar spesifik seperti #Shorts #MejaGuru #KomediSekolah di deskripsi!).
- Tanpa politik, tanpa gaji/honorer, tanpa ejekan pada murid, tanpa jualan produk.

Balas HANYA dalam JSON valid dengan skema:
{
  "seri": "Nama Seri Singkat",
  "judulRingkas": "Judul Topik",
  "ctaJenis": "komen",
  "adegan": [
    {"dari": 0, "sampai": 6, "gambar": "[B] bima", "teks": "**HOOK SINGKAT**", "papanTulis": "JUDUL / **POIN UTAMA**"},
    {"dari": 6, "sampai": 12, "gambar": "[A] arif_netral", "teks": "Halo, aku **guru baru** 👓", "papanTulis": "KELAS 3B / **TOPIK**"},
    {"dari": 12, "sampai": 21, "gambar": "[C] kelas-dari-mata-guru", "teks": "Cerita awal di kelas", "papanTulis": "AWALNYA / **LANCAR ✓**"},
    {"dari": 21, "sampai": 30, "gambar": "papan tulis [A] arif_bingung", "teks": "Masalah yang muncul", "papanTulis": "MASALAH / **KENAPA?!**"},
    {"dari": 30, "sampai": 38, "gambar": "[B] sasa", "teks": "Reaksi murid di kelas", "papanTulis": "KELAS HENING / **...**"},
    {"dari": 38, "sampai": 44, "gambar": "[A] arif_ide", "teks": "Poin kunci / refleksi", "papanTulis": "KUNCI / **PRAKTIK**"},
    {"dari": 44, "sampai": 50, "gambar": "[A] arif_senang", "teks": "**CTA AKHIR 👇**", "papanTulis": "MEJA GURU / **KOMEN 👇**"}
  ],
  "naskahSuara": "Teks lengkap 115-135 kata yang dibacakan suara Achird...",
  "captionIG": "Caption lengkap untuk IG & Facebook beserta tagar",
  "captionTikTok": "Caption pendek TikTok beserta tagar",
  "ytJudul": "Judul YouTube Shorts maks 90 karakter #shorts",
  "ytDeskripsi": "Deskripsi singkat YouTube Shorts beserta tagar"
}`;

  const hasil = await panggilGeminiTeks(prompt, periksaShort);
  const wib = sekarangWIB();
  const blokMarkdown = [
    '',
    '---',
    '',
    `# OTOMATIS · Seri "${hasil.seri || 'Catatan Kelas 3B'}"`,
    '',
    `## Video ${nomor} · ${wib.hariKode}, ${wib.tanggalISO} · ${hasil.judulRingkas} · CTA ${hasil.ctaJenis || 'komen'}`,
    'Durasi target: 50 detik',
    '',
    '| Detik | Gambar | Teks layar | Papan tulis |',
    '|---|---|---|---|',
    ...(hasil.adegan || []).map((a) => `| ${a.dari}-${a.sampai} | ${a.gambar} | ${a.teks} | ${a.papanTulis || ''} |`),
    '',
    '**Naskah suara (dibuat otomatis AI):**',
    hasil.naskahSuara,
    '',
  ].join('\n');

  // Ganti jika sudah ada nomor yang sama, atau tambahkan di akhir file
  let isiLama = fs.existsSync(FILE_NASKAH_SHORT)
    ? fs.readFileSync(FILE_NASKAH_SHORT, 'utf8').replace(/\r\n/g, '\n')
    : '# Naskah Video Meja Guru\n';
  const isiBagian = blokMarkdown.split('\n');
  isiLama =
    gantiBagianVideo(isiLama, nomor, isiBagian.slice(isiBagian.findIndex((b) => b.startsWith('## Video')) + 1)) ??
    isiLama.trimEnd() + '\n' + blokMarkdown;
  fs.writeFileSync(FILE_NASKAH_SHORT, isiLama, 'utf8');

  // Simpan juga caption ke caption-dan-tagar.md (termasuk rujukan riset gratis bila ada)
  const barisRujukanDesc = risetTerverifikasi.length
    ? `\n\nRujukan gratis:\n${risetTerverifikasi.map((r) => `- ${r.sitasi}: ${r.urlGratis}`).join('\n')}`
    : '';
  const blokCaption = [
    '',
    '---',
    '',
    `## Video ${nomor} · ${wib.hariKode}, ${wib.tanggalISO} · ${hasil.judulRingkas}`,
    '**IG**',
    '```',
    hasil.captionIG || hasil.judulRingkas,
    '```',
    '**TikTok**',
    '```',
    hasil.captionTikTok || hasil.judulRingkas,
    '```',
    '**YT**',
    '```',
    `Judul: ${hasil.ytJudul || hasil.judulRingkas}`,
    `Deskripsi: ${(hasil.ytDeskripsi || hasil.judulRingkas) + barisRujukanDesc}`,
    '```',
    '',
  ].join('\n');

  let isiCap = fs.existsSync(FILE_CAPTION_SHORT)
    ? fs.readFileSync(FILE_CAPTION_SHORT, 'utf8').replace(/\r\n/g, '\n')
    : '# Caption & Tagar\n';
  const isiBagianCap = blokCaption.split('\n');
  isiCap =
    gantiBagianVideo(isiCap, nomor, isiBagianCap.slice(isiBagianCap.findIndex((b) => b.startsWith('## Video')) + 1)) ??
    isiCap.trimEnd() + '\n' + blokCaption;
  fs.writeFileSync(FILE_CAPTION_SHORT, isiCap, 'utf8');

  const hasilBaca = bacaShortDariMarkdown(nomor);
  return {...hasilBaca, rujukan: risetTerverifikasi};
}

async function generatePanjangBaru(nomorUrut, catatanRevisi = '') {
  const aturan = fs.existsSync(FILE_ATURAN) ? fs.readFileSync(FILE_ATURAN, 'utf8') : '';
  const daftarIde = fs.existsSync(FILE_IDE_YT) ? fs.readFileSync(FILE_IDE_YT, 'utf8').slice(0, 3000) : '';

  const queryRiset = catatanRevisi
    ? `${catatanRevisi} elementary school curriculum pedagogy`
    : TOPIK_RISET_SD[(nomorUrut + 2) % TOPIK_RISET_SD.length];
  let risetTerverifikasi = [];
  try {
    console.log(`🔎 Mencari & memverifikasi riset gratis Video Panjang di OpenAlex ("${queryRiset}")...`);
    risetTerverifikasi = await cariRisetGratis(queryRiset, {jumlah: 2});
  } catch (err) {
    console.warn(`⚠️ Pencarian riset OpenAlex dilewati sementara: ${err.message}`);
  }

  const prompt = `Kamu penulis skrip YouTube 16:9 Meja Guru (@dari.mejaguru). Ikuti pegangan karakter:
${aturan.slice(0, 2800)}
${blokPromptRiset(risetTerverifikasi)}

Daftar ide episode yang tersedia:
${daftarIde}

Tugas: Buat 1 storyboard video YouTube panjang 16:9 bergaya campuran 3D Kelas 3B + 2D Infografis & Simulasi Benda dalam format adegan.json.
Target durasi WAJIB **8-10 MENIT PENUH** (agar optimal mengejar 4.000 jam tayang & iklan mid-roll YPP!), disusun tepat dalam **9 segmen** (tetap aman di kuota gratis Gemini TTS 10 permintaan/hari!).
Karena hanya 9 segmen untuk 8-10 menit, narasi "teks" di SETIAP segmen WAJIB panjang dan mendalam: **135-165 kata (±55-65 detik)** per segmen, bercerita mengalir dengan contoh nyata di Kelas 3B, dialog singkat murid (Bima/Dimas/Sasa/Nara), langkah konkret, dan analogi sederhana yang mudah dicerna guru SD/MI.
${catatanRevisi ? `Catatan revisi pemilik: ${catatanRevisi}` : `Pilih ide episode ke-${nomorUrut} yang belum dibahas.`}

Aturan WAJIB (Strategi 4.000 Jam Tayang & Lolos Monetisasi YPP):
- JANGAN PERNAH sebut nama "Pak Arif"! Gunakan sapaan "Halo, aku guru baru yang belajar...".
- Judul WAJIB ramah pencarian YouTube (SEO Evergreen yang sering dicari guru SD/MI: Kurikulum Merdeka, CP/TP/ATP, Modul Ajar, manajemen kelas, asesmen, dll.).
- Segmen 1 (Hook 3D, 30 detik pertama) WAJIB langsung memvalidasi judul & menyebutkan manfaat konkret yang didapat penonton di akhir video (Cold Open, tanpa intro bertele-tele!).
- Segmen 1 (Hook) dan Segmen terakhir (Penutup) gunakan "jenis": "3d" dengan "fokus" ("arif" / "kelas" / "arifDekat"), "ekspresiArif", dan "papanTulis" (array 2 baris tulisan kapur).
- Segmen tengah gunakan "jenis": "2d" dengan variasi visual yang BERBEDA antar segmen (pattern interrupt, anti monoton/Inauthentic Content!): "alur" (diagram 4 kotak panah), "kolom" (3 kartu berjajar), "banding" (perbandingan 2 kolom ❌ vs ✅), dan "simulasi" (benda konkret: "map-kurikulum" | "kartu-kilat" | "jam-kelas" | "buku-modul" | "kalender-jarak" | "tutup-botol"). JANGAN memakai nama benda lain, dan pakai nama kolom JSON persis seperti contoh di bawah. "tutup-botol" khusus perkalian maksimal 5 × 10 dengan label ["3 × 4"].
- PENTING: Karakter utama ("host": "netral"|"ide"|"senang") TIDAK BOLEH tampil di semua segmen! Tampilkan "host" hanya di 2-3 segmen (mis. intro & perbandingan); di segmen simulasi benda & diagram fokus tampilkan visual benda/diagramnya saja tanpa "host".
- Segmen terakhir WAJIB memakai Bridge CTA (JANGAN bilang "sekian terima kasih"! Langsung pancing ke topik/video berikutnya agar penonton klik End Screen / Playlist).
- Sertakan juga 1 "idePolling" singkat untuk Tab Community YouTube (pertanyaan + 3 pilihan jawaban untuk guru SD/MI).

Balas HANYA JSON valid:
{
  "slug": "02-judul-singkat-kebab-case",
  "judul": "Judul SEO Menarik Untuk Guru SD/MI",
  "catatan": "Ringkasan singkat episode",
  "idePolling": "Pertanyaan singkat Tab Community? (A: ... / B: ... / C: ...)",
  "segmen": [
    {
      "babak": "Babak 1/4 · Masalah di Kelas",
      "jenis": "3d",
      "fokus": [{"jenis": "arif"}, {"jenis": "kelas"}],
      "ekspresiArif": "bingung",
      "papanTulis": ["MASALAH KELAS", "**MULAI DARI MANA?**"],
      "teks": "Narasi hook 40-55 kata..."
    },
    {
      "babak": "Babak 1/4 · Intro",
      "jenis": "2d",
      "label": "Halo, aku guru baru 👓",
      "host": "netral",
      "posisiHost": "kiri",
      "baris": [{"teks": "Wali **Kelas 3B**"}, {"teks": "Topik hari ini: **...**"}],
      "teks": "Halo, aku guru baru yang belajar..."
    },
    {
      "babak": "Babak 2/4 · Diagram Alur",
      "jenis": "2d",
      "judul": "Langkah **Utama**",
      "alur": [{"nomor": "1", "judul": "Langkah 1", "sub": "Penjelasan"}, {"nomor": "2", "judul": "Langkah 2", "sub": "Penjelasan"}, {"nomor": "3", "judul": "Langkah 3", "sub": "Penjelasan"}],
      "teks": "Narasi menjelaskan alur..."
    },
    {
      "babak": "Babak 3/4 · Simulasi Kelas",
      "jenis": "2d",
      "judul": "Simulasi **Praktik di Kelas**",
      "simulasi": {"benda": "jam-kelas", "label": ["5 mnt|Pembuka", "20 mnt|Inti", "10 mnt|Refleksi"], "catatan": "Cukup 1 aktivitas fokus!"},
      "teks": "Narasi simulasi konkret..."
    },
    {
      "babak": "Babak 3/4 · Tiga Kartu",
      "jenis": "2d",
      "judul": "Tiga **Pilihan**",
      "kolom": [{"judul": "Kartu 1", "sub": "Inti singkat", "isi": "Satu kalimat pendek"}, {"judul": "Kartu 2", "sub": "Inti singkat", "isi": "Satu kalimat pendek"}, {"judul": "Kartu 3", "sub": "Inti singkat", "isi": "Satu kalimat pendek"}],
      "teks": "Narasi kartu..."
    },
    {
      "babak": "Babak 4/4 · Perbandingan",
      "jenis": "2d",
      "judul": "Dulu dan **Sekarang**",
      "banding": {"kiriJudul": "Jangan", "kiriIsi": "Cara yang keliru", "kananJudul": "Lakukan", "kananIsi": "Cara yang **lebih baik**"},
      "teks": "Narasi perbandingan..."
    }
  ]
}`;

  const hasil = await panggilGeminiTeks(prompt, periksaPanjang);
  const slugBersih =
    (hasil.slug || `episode-${String(nomorUrut).padStart(2, '0')}`)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '') || `episode-${String(nomorUrut).padStart(2, '0')}`;

  const folderEps = path.join(FOLDER_YOUTUBE, slugBersih);
  fs.mkdirSync(folderEps, {recursive: true});
  const adeganData = {
    judul: hasil.judul || `Episode ${nomorUrut} Meja Guru`,
    catatan: hasil.catatan || 'Dibuat otomatis oleh Gemini AI untuk Meja Guru.',
    ...(hasil.idePolling ? {idePolling: hasil.idePolling} : {}),
    ...(risetTerverifikasi.length ? {rujukan: risetTerverifikasi} : {}),
    segmen: rapikanSegmen(hasil.segmen).segmen.slice(0, 10),
  };
  fs.writeFileSync(path.join(folderEps, 'adegan.json'), JSON.stringify(adeganData, null, 2) + '\n', 'utf8');
  if (risetTerverifikasi.length) {
    simpanRisetTerverifikasi(ROOT, {labelVideo: `YouTube: ${adeganData.judul}`, daftarRiset: risetTerverifikasi});
    console.log(`📚 ${risetTerverifikasi.length} rujukan gratis Video Panjang tersimpan.`);
  }
  return {slug: slugBersih, data: adeganData};
}

async function prosesShort(antrean) {
  const nomor = targetArg ? Number(targetArg) : antrean.jadwal.short.nomorBerikutnya;
  let detail = bacaShortDariMarkdown(nomor);
  let sumber = 'naskah-siap';

  if (!detail || paksaUlang) {
    if (dryRun && !process.env.GEMINI_API_KEY) {
      throw new Error(`Video ${nomor} belum ada di naskah-12-video.md dan GEMINI_API_KEY kosong.`);
    }
    console.log(`🤖 Membuat storyboard Short Video ${nomor} dengan Gemini AI...`);
    detail = await generateShortBaru(nomor, revisiArg);
    sumber = 'gemini-ai';
  }

  const jadwal = pilihJadwalTayang(antrean, {jenis: 'short', target: nomor});
  const caption = ambilCaptionShort(ROOT, nomor, detail.judul);
  const daftarRujukan =
    detail.rujukan && detail.rujukan.length
      ? detail.rujukan
      : ambilRujukanTersimpan(ROOT, `${detail.judul} ${detail.teksSuara} ${(detail.catatan || []).join(' ')}`);

  antrean.pekerjaanAktif.short = {
    jenis: 'short',
    target: String(nomor),
    judul: detail.judul,
    sumber,
    status: 'MENUNGGU_SETUJU_STORYBOARD',
    tanggalTargetWIB: jadwal.tanggalWIB,
    jadwalLabel: jadwal.labelWIB,
    platform: antrean.jadwal.short.platform,
    rujukan: daftarRujukan,
    caption,
    diperbaruiPada: new Date().toISOString(),
  };

  const NAMA_PLATFORM_SHORT = {youtube: 'YouTube Shorts', tiktok: 'TikTok', instagram: 'IG Reels', facebook: 'FB Reels'};
  const teksPesan = [
    `🎬 <b>PERSETUJUAN STORYBOARD · SHORT #${nomor}</b>`,
    `📅 Target tayang: <b>${escHTML(jadwal.labelWIB)}</b>`,
    `📱 Platform: ${antrean.jadwal.short.platform.map((p) => NAMA_PLATFORM_SHORT[p] || p).join(' · ')}`,
    '',
    `<b>Judul:</b> ${escHTML(detail.judul)}`,
    '',
    `<b>🎙️ Naskah Suara (Achird):</b>`,
    `<i>${escHTML(detail.teksSuara)}</i>`,
    '',
    `<b>🖼️ Ringkasan Adegan:</b>`,
    ...detail.adegan.map((a) => `• ${escHTML(a)}`),
    ...formatBlokRisetTelegram(daftarRujukan),
    ...(detail.catatan.length ? ['', `<b>⚠️ Catatan:</b>`, ...detail.catatan.map((c) => `• ${escHTML(c)}`)] : []),
    '',
    `Ketuk tombol di bawah dari HP untuk lanjut render otomatis di cloud:`,
  ].join('\n');

  const tombol = [
    [{text: '✅ Setuju & Mulai Render', callback_data: `render:short:${nomor}`}],
    [
      {text: '🔄 Buat Ulang AI', callback_data: `ulang:short:${nomor}`},
      {text: '❌ Lewati', callback_data: `batal:short:${nomor}`},
    ],
  ];

  if (dryRun) {
    console.log('\n--- [DRY RUN TELEGRAM SHORT] ---\n' + teksPesan + '\n');
  } else {
    await kirimPesanTelegram(teksPesan, {tombol});
    console.log(`✅ Storyboard Short #${nomor} dikirim ke Telegram HP.`);
  }
}

async function prosesPanjang(antrean) {
  const daftar = antrean.jadwal.panjang.antreanEpisode || [];
  const idx = antrean.jadwal.panjang.episodeBerikutnyaIndex || 0;
  let slug = targetArg || daftar[idx] || '';
  let data = null;
  let sumber = 'episode-siap';

  if (slug && !paksaUlang) {
    const fileAdegan = path.join(FOLDER_YOUTUBE, slug, 'adegan.json');
    if (fs.existsSync(fileAdegan)) {
      data = JSON.parse(fs.readFileSync(fileAdegan, 'utf8'));
    }
  }

  if (!data) {
    const nomorAuto = antrean.jadwal.panjang.nomorOtomatisBerikutnya || daftar.length + 1;
    console.log(`🤖 Membuat storyboard Video Panjang #${nomorAuto} dengan Gemini AI...`);
    const baru = await generatePanjangBaru(nomorAuto, revisiArg);
    slug = baru.slug;
    data = baru.data;
    sumber = 'gemini-ai';
    if (!daftar.includes(slug)) {
      daftar.push(slug);
      antrean.jadwal.panjang.antreanEpisode = daftar;
    }
    antrean.jadwal.panjang.nomorOtomatisBerikutnya = nomorAuto + 1;
  }

  const jadwal = pilihJadwalTayang(antrean, {jenis: 'panjang', target: slug});
  const caption = buatCaptionPanjang(data.judul, data.catatan);

  const daftarRujukan = Array.isArray(data.rujukan) && data.rujukan.length
    ? data.rujukan
    : ambilRujukanTersimpan(ROOT, `${data.judul} ${(data.segmen || []).map((s) => s.teks).join(' ')}`);

  if (daftarRujukan.length) {
    const barisRujukan = `\n\nRujukan Riset Gratis:\n${daftarRujukan.map((r) => `- ${r.sitasi}: ${r.urlGratis}`).join('\n')}`;
    caption.ytDeskripsi = `${caption.ytDeskripsi}${barisRujukan}`;
  }

  antrean.pekerjaanAktif.panjang = {
    jenis: 'panjang',
    target: slug,
    judul: data.judul,
    sumber,
    status: 'MENUNGGU_SETUJU_STORYBOARD',
    tanggalTargetWIB: jadwal.tanggalWIB,
    jadwalLabel: jadwal.labelWIB,
    platform: antrean.jadwal.panjang.platform,
    rujukan: daftarRujukan,
    caption,
    diperbaruiPada: new Date().toISOString(),
  };

  const ringkasSegmen = (data.segmen || [])
    .slice(0, 10)
    .map((s, i) => `${i + 1}. [${s.babak || s.jenis}] ${s.teks.slice(0, 85)}…`);

  const teksPesan = [
    `📺 <b>PERSETUJUAN STORYBOARD · VIDEO PANJANG (16:9)</b>`,
    `📅 Target tayang: <b>${escHTML(jadwal.labelWIB)}</b>`,
    `📱 Platform: YouTube · Facebook Video`,
    '',
    `<b>Judul:</b> ${escHTML(data.judul)}`,
    `<b>Folder:</b> <code>${escHTML(slug)}</code> (${(data.segmen || []).length} segmen)`,
    '',
    `<b>📑 Alur Segmen:</b>`,
    ...ringkasSegmen.map((s) => escHTML(s)),
    ...formatBlokRisetTelegram(daftarRujukan),
    ...(data.idePolling ? ['', `<b>📊 Ide Polling Community YouTube:</b>`, `<i>${escHTML(data.idePolling)}</i>`] : []),
    '',
    `💡 <i>Tips YPP: cek alur & tautan riset di atas; kalau mau ubah sentuhan bahasamu balas /revisi_panjang ..., atau langsung ketuk Setuju di bawah:</i>`,
  ].join('\n');

  const tombol = [
    [{text: '✅ Setuju & Mulai Render (16:9)', callback_data: `render:panjang:${slug}`}],
    [
      {text: '🔄 Buat Ulang AI', callback_data: `ulang:panjang:${slug}`},
      {text: '❌ Lewati', callback_data: `batal:panjang:${slug}`},
    ],
  ];

  if (dryRun) {
    console.log('\n--- [DRY RUN TELEGRAM PANJANG] ---\n' + teksPesan + '\n');
  } else {
    await kirimPesanTelegram(teksPesan, {tombol});
    console.log(`✅ Storyboard Video Panjang (${slug}) dikirim ke Telegram HP.`);
  }
}

async function laporkanGagal(jenis, err) {
  console.error(`⛔ Error buat-storyboard (${jenis}):`, err);
  if (dryRun || !process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) return;
  const cobaLagi = jenis === 'short' || jenis === 'panjang' ? `\nCoba lagi: /buat_${jenis}` : '';
  await kirimPesanTelegram(
    `❌ <b>Gagal menyiapkan storyboard (${escHTML(jenis)})</b>\nPenyebab: <code>${escHTML(err.message)}</code>${cobaLagi}`,
  ).catch(() => {});
}

// ---------- Eksekusi utama ----------
try {
  const antrean = bacaAntrean();
  const wib = sekarangWIB();
  console.log(`🕒 Waktu WIB sekarang: ${wib.hariKode}, ${wib.tanggalISO} ${String(wib.jam).padStart(2, '0')}:${String(wib.menit).padStart(2, '0')}`);

  const jalankanShort =
    jenisArg === 'short' ||
    (jenisArg === 'otomatis' && antrean.jadwal.short.aktif && antrean.jadwal.short.hari.includes(wib.hariKode));

  const jalankanPanjang =
    jenisArg === 'panjang' ||
    (jenisArg === 'otomatis' && antrean.jadwal.panjang.aktif && antrean.jadwal.panjang.hari.includes(wib.hariKode));

  if (!jalankanShort && !jalankanPanjang) {
    console.log(`ℹ️ Tidak ada jadwal storyboard untuk hari ${wib.hariKode}.`);
    process.exit(0);
  }

  // Tiap jenis berdiri sendiri: kegagalan video panjang tidak boleh membatalkan short, dan sebaliknya.
  const tugas = [
    ...(jalankanShort ? [['short', prosesShort]] : []),
    ...(jalankanPanjang ? [['panjang', prosesPanjang]] : []),
  ];
  for (const [jenis, proses] of tugas) {
    const pekerjaanLama = antrean.pekerjaanAktif[jenis];
    try {
      await proses(antrean);
      simpanYangMenunggu(antrean, pekerjaanLama, antrean.pekerjaanAktif[jenis]);
    } catch (err) {
      antrean.pekerjaanAktif[jenis] = pekerjaanLama;
      process.exitCode = 1;
      await laporkanGagal(jenis, err);
    }
    if (!dryRun) {
      simpanAntrean(antrean);
      console.log(`💾 antrean-jadwal.json diperbarui (${jenis}).`);
    }
  }
} catch (err) {
  process.exitCode = 1;
  await laporkanGagal(jenisArg, err);
}
