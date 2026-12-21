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
import {sekarangWIB, hitungJadwalTayangWIB} from './lib/waktu.mjs';
import {kirimPesanTelegram, escHTML} from './lib/telegram.mjs';
import {ambilCaptionShort, buatCaptionPanjang} from './lib/caption.mjs';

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
  const teksSuara = iNaskah >= 0 ? bagian.slice(iNaskah + 1).find((b) => b.trim())?.trim() || '' : '';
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

async function panggilGeminiTeks(prompt) {
  const kunci = process.env.GEMINI_API_KEY;
  if (!kunci) throw new Error('GEMINI_API_KEY belum diisi untuk generate storyboard AI.');
  const model = process.env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'x-goog-api-key': kunci},
    body: JSON.stringify({
      contents: [{parts: [{text: prompt}]}],
      generationConfig: {responseMimeType: 'application/json', temperature: 0.7},
    }),
  });
  const data = await res.json().catch(() => ({}));
  const teks = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!res.ok || !teks) {
    throw new Error(`Gemini gagal (${res.status}): ${data?.error?.message || 'kosong'}`);
  }
  return JSON.parse(teks);
}

async function generateShortBaru(nomor, catatanRevisi = '') {
  const aturan = fs.existsSync(FILE_ATURAN) ? fs.readFileSync(FILE_ATURAN, 'utf8') : '';
  const prompt = `Kamu penulis naskah akun Meja Guru (@dari.mejaguru). Ikuti pegangan karakter berikut:
${aturan.slice(0, 3500)}

Tugas: Buat 1 storyboard video Short vertikal 9:16 (Video ${nomor}, target 45-55 detik) untuk guru SD/MI.
${catatanRevisi ? `Catatan revisi dari pemilik: ${catatanRevisi}` : 'Buat topik praktis baru untuk masalah kelas 3B (metode mengajar, manajemen kelas, atau kebiasaan belajar).'}

Aturan ketat:
- Sapaan di detik 5-9 WAJIB: "Hai, aku Pak Arif. Guru baru yang belajar..."
- Naskah suara 105-130 kata (supaya durasi suara minimal 45 detik, maksimal 55 detik), bahasa lisan akrab ("aku"), kalimat pendek, ada contoh dialog murid/situasi kelas yang hidup.
- Hanya gunakan kode gambar ini: [A] arif_netral, [A] arif_bingung, [A] arif_capek, [A] arif_ide, [A] arif_senang, [B] dimas, [B] nara, [B] bima, [B] sasa, [B] hadi_netral, [C] kelas-dari-mata-guru, [C] kelas-dari-belakang, atau "kotak teks".
- Tanpa politik, tanpa gaji/honorer, tanpa ejekan ke murid.

Balas HANYA dalam JSON valid dengan skema:
{
  "seri": "Nama Seri Singkat",
  "judulRingkas": "Judul Topik",
  "ctaJenis": "komen",
  "adegan": [
    {"dari": 0, "sampai": 5, "gambar": "[B] bima", "teks": "**HOOK SINGKAT**"},
    {"dari": 5, "sampai": 10, "gambar": "[A] arif_netral", "teks": "Hai, aku Pak Arif 👓"},
    {"dari": 10, "sampai": 22, "gambar": "[C] kelas-dari-mata-guru", "teks": "Isi adegan 3"},
    {"dari": 22, "sampai": 36, "gambar": "[A] arif_ide", "teks": "Isi adegan 4"},
    {"dari": 36, "sampai": 48, "gambar": "[A] arif_senang", "teks": "**CTA AKHIR**"}
  ],
  "naskahSuara": "Teks lengkap yang dibacakan suara Achird...",
  "captionIG": "Caption lengkap untuk IG & Facebook beserta tagar",
  "captionTikTok": "Caption pendek TikTok beserta tagar",
  "ytJudul": "Judul YouTube Shorts maks 90 karakter #shorts",
  "ytDeskripsi": "Deskripsi singkat YouTube Shorts beserta tagar"
}`;

  const hasil = await panggilGeminiTeks(prompt);
  const wib = sekarangWIB();
  const blokMarkdown = [
    '',
    '---',
    '',
    `# OTOMATIS · Seri "${hasil.seri || 'Catatan Kelas 3B'}"`,
    '',
    `## Video ${nomor} · ${wib.hariKode}, ${wib.tanggalISO} · ${hasil.judulRingkas} · CTA ${hasil.ctaJenis || 'komen'}`,
    'Durasi target: 33 detik',
    '',
    '| Detik | Gambar | Teks layar |',
    '|---|---|---|',
    ...(hasil.adegan || []).map((a) => `| ${a.dari}-${a.sampai} | ${a.gambar} | ${a.teks} |`),
    '',
    '**Naskah suara (dibuat otomatis AI):**',
    hasil.naskahSuara,
    '',
  ].join('\n');

  // Ganti jika sudah ada nomor yang sama, atau tambahkan di akhir file
  let isiLama = fs.existsSync(FILE_NASKAH_SHORT)
    ? fs.readFileSync(FILE_NASKAH_SHORT, 'utf8').replace(/\r\n/g, '\n')
    : '# Naskah Video Meja Guru\n';
  const polaLama = new RegExp(`\\n---\\n\\n# OTOMATIS ·[^\\n]*\\n\\n## Video ${nomor} ·[\\s\\S]*?(?=\\n---\\n|$)`);
  if (polaLama.test(isiLama)) {
    isiLama = isiLama.replace(polaLama, blokMarkdown);
  } else {
    isiLama = isiLama.trimEnd() + '\n' + blokMarkdown;
  }
  fs.writeFileSync(FILE_NASKAH_SHORT, isiLama, 'utf8');

  // Simpan juga caption ke caption-dan-tagar.md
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
    `Deskripsi: ${hasil.ytDeskripsi || hasil.judulRingkas}`,
    '```',
    '',
  ].join('\n');

  let isiCap = fs.existsSync(FILE_CAPTION_SHORT)
    ? fs.readFileSync(FILE_CAPTION_SHORT, 'utf8').replace(/\r\n/g, '\n')
    : '# Caption & Tagar\n';
  const polaCap = new RegExp(`\\n---\\n\\n## Video ${nomor} ·[\\s\\S]*?(?=\\n---\\n|$)`);
  if (polaCap.test(isiCap)) {
    isiCap = isiCap.replace(polaCap, blokCaption);
  } else {
    isiCap = isiCap.trimEnd() + '\n' + blokCaption;
  }
  fs.writeFileSync(FILE_CAPTION_SHORT, isiCap, 'utf8');

  return bacaShortDariMarkdown(nomor);
}

async function generatePanjangBaru(nomorUrut, catatanRevisi = '') {
  const aturan = fs.existsSync(FILE_ATURAN) ? fs.readFileSync(FILE_ATURAN, 'utf8') : '';
  const daftarIde = fs.existsSync(FILE_IDE_YT) ? fs.readFileSync(FILE_IDE_YT, 'utf8').slice(0, 3000) : '';
  const prompt = `Kamu penulis skrip YouTube 16:9 Meja Guru (@dari.mejaguru). Ikuti pegangan karakter:
${aturan.slice(0, 2800)}

Daftar ide episode yang tersedia:
${daftarIde}

Tugas: Buat 1 storyboard video YouTube panjang (gaya 2D penuh seperti "5 Salah Paham Kurikulum MI") dalam format adegan.json yang langsung bisa dirender mesin Remotion.
Buat 8-10 segmen yang utuh (Pembukaan, Masalah di Kelas 3B, Penjelasan Praktis 3 Poin, Contoh Penerapan, Penutup + CTA) agar durasi pas (~3-5 menit, ramah kuota Gemini TTS gratis 10 permintaan/hari!).
${catatanRevisi ? `Catatan revisi pemilik: ${catatanRevisi}` : `Pilih ide episode ke-${nomorUrut} yang belum dibahas.`}

Balas HANYA JSON valid:
{
  "slug": "02-judul-singkat-kebab-case",
  "judul": "Judul Menarik Untuk Guru SD/MI",
  "catatan": "Ringkasan singkat episode",
  "segmen": [
    {
      "babak": "Babak 1/4 · Masalah di Kelas",
      "jenis": "2d",
      "ikon": "🏫",
      "label": "LABEL BESAR",
      "ucapan": {"siapa": "Pak Arif", "teks": "Kutipan singkat di layar", "ikon": "👓"},
      "teks": "Narasi lengkap 35-55 kata yang akan dibacakan suara Achird."
    },
    {
      "babak": "Babak 2/4 · Langkah Praktis",
      "jenis": "2d",
      "judul": "Judul Kartu",
      "baris": [{"teks": "Poin **pertama** yang disorot"}, {"teks": "Poin **kedua**"}],
      "teks": "Narasi lengkap 40-60 kata yang menjelaskan poin tersebut."
    }
  ]
}`;

  const hasil = await panggilGeminiTeks(prompt);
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
    segmen: Array.isArray(hasil.segmen) ? hasil.segmen.slice(0, 10) : [],
  };
  fs.writeFileSync(path.join(folderEps, 'adegan.json'), JSON.stringify(adeganData, null, 2) + '\n', 'utf8');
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

  const jadwal = hitungJadwalTayangWIB(antrean.jamTayangWIB || '17:00');
  const caption = ambilCaptionShort(ROOT, nomor, detail.judul);

  antrean.pekerjaanAktif.short = {
    jenis: 'short',
    target: String(nomor),
    judul: detail.judul,
    sumber,
    status: 'MENUNGGU_SETUJU_STORYBOARD',
    tanggalTargetWIB: jadwal.tanggalWIB,
    jadwalLabel: jadwal.labelWIB,
    platform: antrean.jadwal.short.platform,
    caption,
    diperbaruiPada: new Date().toISOString(),
  };

  const teksPesan = [
    `🎬 <b>PERSETUJUAN STORYBOARD · SHORT #${nomor}</b>`,
    `📅 Target tayang: <b>${escHTML(jadwal.labelWIB)}</b>`,
    `📱 Platform: YouTube Shorts · TikTok · IG Reels · FB Reels`,
    '',
    `<b>Judul:</b> ${escHTML(detail.judul)}`,
    '',
    `<b>🎙️ Naskah Suara (Achird):</b>`,
    `<i>${escHTML(detail.teksSuara)}</i>`,
    '',
    `<b>🖼️ Ringkasan Adegan:</b>`,
    ...detail.adegan.map((a) => `• ${escHTML(a)}`),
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

  const jadwal = hitungJadwalTayangWIB(antrean.jamTayangWIB || '17:00');
  const caption = buatCaptionPanjang(data.judul, data.catatan);

  antrean.pekerjaanAktif.panjang = {
    jenis: 'panjang',
    target: slug,
    judul: data.judul,
    sumber,
    status: 'MENUNGGU_SETUJU_STORYBOARD',
    tanggalTargetWIB: jadwal.tanggalWIB,
    jadwalLabel: jadwal.labelWIB,
    platform: antrean.jadwal.panjang.platform,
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
    '',
    `Ketuk tombol di bawah dari HP untuk lanjut render otomatis di cloud:`,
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

// ---------- Eksekusi utama ----------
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

if (jalankanShort) await prosesShort(antrean);
if (jalankanPanjang) await prosesPanjang(antrean);

if (!dryRun) {
  simpanAntrean(antrean);
  console.log('💾 antrean-jadwal.json diperbarui.');
}
