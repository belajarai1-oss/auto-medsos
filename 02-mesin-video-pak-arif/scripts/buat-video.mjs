// Perintah: npm run buat-video -- <nomor>      (contoh: npm run buat-video -- 1)
// Pilihan:  --cek  hanya tampilkan info, tanpa audio & render
//           --ya   lewati pertanyaan "lanjut?" (kalau sudah disetujui di chat)
//           --pratinjau  render tanpa suara (cek tampilan), hasil MG-XX-pratinjau.mp4
//
// Alur: baca naskah-12-video.md -> tampilkan judul, naskah suara, catatan "perlu dicek"
// -> tanya lanjut -> siapkan audio (file manual vo-XX.wav, atau Gemini TTS suara Achird)
// -> salin PNG yang dipakai ke public/paket-bulan-1/ -> render Remotion -> video/MG-XX.mp4
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const MESIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROYEK = path.resolve(MESIN, '..');
const PAKET = path.join(PROYEK, '03-episode-dan-naskah', 'paket-bulan-1');
const ASET = path.join(PROYEK, '01-karakter-dan-aset');
const FOLDER_GAMBAR = {
  A: path.join(ASET, 'Paket-Awal-Mejaguru', 'tokoh'),
  B: path.join(ASET, 'Aset-Mejaguru-karakter', 'Aset-Mejaguru', 'tokoh'),
  C: path.join(ASET, 'Aset-Mejaguru-karakter', 'Aset-Mejaguru', 'contoh-adegan'),
  S: path.join(ASET, 'character-sheet'),
};
const LOGO = path.join(ASET, 'character-sheet', 'profil-B-logo-meja.png');
const PUBLIK = path.join(MESIN, 'public', 'paket-bulan-1');

const berhenti = (pesan) => {
  console.error(`\n⛔ ${pesan}\n`);
  process.exit(1);
};

// ---------- 1. Baca argumen & .env ----------
const args = process.argv.slice(2);
const nomor = Number(args.find((a) => /^\d+$/.test(a)));
if (!nomor || nomor < 1) berhenti('Tulis nomor video (angka >= 1). Contoh: npm run buat-video -- 1');
const XX = String(nomor).padStart(2, '0');
if (fs.existsSync(path.join(MESIN, '.env'))) process.loadEnvFile(path.join(MESIN, '.env'));

// ---------- 2. Baca naskah ----------
const naskah = fs.readFileSync(path.join(PAKET, 'naskah-12-video.md'), 'utf8').replace(/\r\n/g, '\n');
const baris = naskah.split('\n');
let seri = '';
let mulaiBagian = -1;
let urutanDiSeri = 0;
for (let i = 0; i < baris.length; i++) {
  const m = baris[i].match(/^# (?:MINGGU \d+|JANUARI 2027|OTOMATIS) · Seri "([^"]+)"/);
  if (m) {
    seri = m[1];
    urutanDiSeri = 0;
  }
  if (/^## Video \d+ ·/.test(baris[i])) urutanDiSeri++;
  if (baris[i].startsWith(`## Video ${nomor} ·`)) {
    mulaiBagian = i;
    break;
  }
}
if (mulaiBagian < 0) berhenti(`Video ${nomor} tidak ditemukan di naskah-12-video.md`);
let akhirBagian = baris.findIndex((b, i) => i > mulaiBagian && /^(## |# |---)/.test(b));
if (akhirBagian < 0) akhirBagian = baris.length;
const bagian = baris.slice(mulaiBagian, akhirBagian);
const judul = bagian[0].replace(/^## /, '');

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
if (iNaskah < 0 || !teksSuara) berhenti('Naskah suara tidak ditemukan.');
const catatan = bagian.filter((b) => b.startsWith('> ') || b.startsWith('⚠️')).map((b) => b.replace(/^> /, ''));

// tabel adegan: | 0-5 | gambar | teks | [opsional: papan tulis] | [opsional: sfx] |
const NAMA_3D_LANGSUNG = new Set([
  'arif_netral',
  'arif_bingung',
  'arif_capek',
  'arif_gugup',
  'arif_ide',
  'arif_senang',
  'arif_kaget',
  'hadi_netral',
  'hadi_heran',
  'hadi_senyum',
  'duet',
  'dimas',
  'nara',
  'bima',
  'sasa',
  'murid_0',
  'murid_1',
  'murid_2',
  'murid_3',
  'kelas-dari-mata-guru',
  'kelas-dari-belakang',
]);
const SFX_VALID = new Set(['whoosh', 'pop', 'ding', 'gagal', 'derit', 'gedebuk', 'kertas']);
const adegan = [];
for (const b of bagian) {
  const m = b.match(/^\|\s*(\d+)-(\d+)\s*\|([^|]+)\|([^|]+)(?:\|([^|]+))?(?:\|([^|]+))?\|\s*$/);
  if (!m) continue;
  const sel = m[3].trim();
  const teks = m[4]
    .trim()
    .replace(/\s*·?\s*\*\(perlu dicek\)\*/g, '')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1$2');
  const papanRaw = m[5]?.trim() || '';
  const papanTulis = papanRaw && papanRaw !== '—' && papanRaw !== '-'
    ? papanRaw
        .split(' / ')
        .map((s) => s.trim())
        .filter(Boolean)
    : null;
  const sfxRaw = (m[6] || '').trim().toLowerCase().replace(/`/g, '').split(/\s+/)[0];
  const sfxMasuk = SFX_VALID.has(sfxRaw) ? sfxRaw : undefined;
  const gambar = [];
  for (const g of sel.matchAll(/\[(A|B|C|S)\]\s*([\w-]+)/g)) {
    const namaKode = g[2];
    const file = path.join(FOLDER_GAMBAR[g[1]], `${namaKode}.png`);
    if (fs.existsSync(file)) {
      gambar.push(file);
    } else if (NAMA_3D_LANGSUNG.has(namaKode)) {
      // Aset 3D bawaan (mis. arif_kaget, arif_gugup, hadi_senyum, duet) tidak perlu PNG 2D
      gambar.push(`${namaKode}.png`);
    } else {
      berhenti(`Gambar tidak ada: ${file}`);
    }
  }
  const kartu = /kotak teks/.test(sel) ? teks.replace(/\*\*/g, '').split(' · ').map((s) => s.trim()) : null;
  adegan.push({dari: Number(m[1]), sampai: Number(m[2]), teks, gambar, kartu, papanTulis, sel, sfxMasuk});
}
if (!adegan.length) berhenti('Tabel adegan tidak ditemukan.');

// ---------- 3. Tampilkan untuk disetujui ----------
console.log('\n================ PERSETUJUAN ================');
console.log(`🎬 ${judul}`);
console.log(`📚 Seri: ${seri} · Bagian ${urutanDiSeri}/3`);
console.log(`\n🎙️ Naskah suara:\n${teksSuara}`);
console.log(`\n🖼️ Adegan:`);
for (const a of adegan) {
  const isi = a.kartu ? `kartu: ${a.kartu.join(' | ')}` : a.gambar.map((g) => path.basename(g)).join(' + ');
  console.log(`  ${a.dari}-${a.sampai} dtk · ${a.teks.replace(/\*\*/g, '')}  [${isi}]`);
}
if (catatan.length) console.log(`\n⚠️ Catatan:\n  ${catatan.join('\n  ')}`);
console.log('=============================================\n');
if (args.includes('--cek')) process.exit(0);

if (!args.includes('--ya')) {
  const rl = readline.createInterface({input: process.stdin, output: process.stdout});
  const jawab = (await rl.question('Lanjut buat audio & render? (y/n): ')).trim().toLowerCase();
  rl.close();
  if (jawab !== 'y' && jawab !== 'ya') berhenti('Dibatalkan. Tidak ada yang dibuat.');
}

// ---------- 4. Audio ----------
const pratinjau = args.includes('--pratinjau') || args.includes('--props-saja');
const propsSaja = args.includes('--props-saja');
const folderAudio = path.join(PAKET, 'audio');
fs.mkdirSync(folderAudio, {recursive: true});
const fileAudio = path.join(folderAudio, `vo-${XX}.wav`);

// Catatan naskah yang dipakai saat suara dibuat AI. Kalau naskahnya sudah ditulis ulang, suaranya dibuat
// ulang juga. Suara rekaman manual (tanpa catatan, atau WAV-nya diganti sendiri) selalu dipakai apa adanya.
const fileCatatanAudio = path.join(folderAudio, `vo-${XX}.json`);
const sidik = (isi) => crypto.createHash('sha256').update(isi).digest('hex');
const suaraUsang = () => {
  if (!fs.existsSync(fileAudio) || !fs.existsSync(fileCatatanAudio)) return false;
  const catatanAudio = JSON.parse(fs.readFileSync(fileCatatanAudio, 'utf8'));
  return catatanAudio.wav === sidik(fs.readFileSync(fileAudio)) && catatanAudio.naskah !== teksSuara;
};

const bungkusWav = (pcm, rate) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};

if (pratinjau) {
  console.log('👀 Mode pratinjau: tanpa suara.');
} else if (fs.existsSync(fileAudio) && !suaraUsang()) {
  console.log(`🎙️ Pakai audio yang sudah ada: ${fileAudio}`);
} else {
  const kunci = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
  const suara = process.env.SUARA || 'Achird';
  const suaraHadi = process.env.SUARA_HADI || 'Algenib';
  const adalahDialogDuaSuara = /^\[?(?:Pak\s+Hadi|Hadi)\]?\s*:/im.test(teksSuara);
  const teksTts = adalahDialogDuaSuara
    ? teksSuara
        .split('\n')
        .map((b) =>
          b
            .replace(/^\[?(?:Guru(?:\s+Baru)?)\]?\s*:/i, 'Guru:')
            .replace(/^\[?(?:Pak\s+Hadi|Hadi)\]?\s*:/i, 'Hadi:')
            .trim(),
        )
        .filter(Boolean)
        .join('\n')
    : teksSuara;
  const speechConfig = adalahDialogDuaSuara
    ? {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: [
            {speaker: 'Guru', voiceConfig: {prebuiltVoiceConfig: {voiceName: suara}}},
            {speaker: 'Hadi', voiceConfig: {prebuiltVoiceConfig: {voiceName: suaraHadi}}},
          ],
        },
      }
    : {voiceConfig: {prebuiltVoiceConfig: {voiceName: suara}}};
  if (!kunci) {
    berhenti(
      `GEMINI_API_KEY belum diisi di .env, dan file audio manual belum ada.\n` +
        `   Pilih salah satu:\n` +
        `   - isi GEMINI_API_KEY di ${path.join(MESIN, '.env')}, atau\n` +
        `   - buat suara Achird di Google AI Studio, simpan sebagai ${fileAudio}`,
    );
  }
  console.log(
    adalahDialogDuaSuara
      ? `🎙️ Minta dialog 2 suara ("${suara}" + "${suaraHadi}") ke Gemini API (${model})...`
      : `🎙️ Minta suara "${suara}" ke Gemini API (${model})...`,
  );
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'x-goog-api-key': kunci},
    body: JSON.stringify({
      contents: [{parts: [{text: teksTts}]}],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig,
      },
    }),
  });
  const data = await res.json().catch(() => ({}));
  const bagianAudio = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!res.ok || !bagianAudio) {
    berhenti(
      `Gemini API menolak (kode ${res.status}): ${data?.error?.message || 'tidak ada audio'}\n` +
        `   Suara TIDAK diganti. Buat suara Achird manual di Google AI Studio,\n` +
        `   simpan sebagai ${fileAudio}, lalu jalankan perintah ini lagi.`,
    );
  }
  const rate = Number(bagianAudio.mimeType?.match(/rate=(\d+)/)?.[1] || 24000);
  const wavBaru = bungkusWav(Buffer.from(bagianAudio.data, 'base64'), rate);
  fs.writeFileSync(fileAudio, wavBaru);
  fs.writeFileSync(fileCatatanAudio, JSON.stringify({naskah: teksSuara, wav: sidik(wavBaru)}, null, 2) + '\n');
  console.log(`✅ Audio tersimpan: ${fileAudio}`);
}

// durasi dari header WAV
let durasiAudio = 0;
if (!pratinjau) {
const wav = fs.readFileSync(fileAudio);
if (wav.toString('ascii', 0, 4) !== 'RIFF') berhenti(`File audio bukan WAV: ${fileAudio}`);
let byteRate = 0;
let dataLen = 0;
for (let p = 12; p + 8 <= wav.length; ) {
  const id = wav.toString('ascii', p, p + 4);
  const len = wav.readUInt32LE(p + 4);
  if (id === 'fmt ') byteRate = wav.readUInt32LE(p + 16);
  if (id === 'data') {
    dataLen = Math.min(len, wav.length - p - 8);
    break;
  }
  p += 8 + len + (len % 2);
}
if (!byteRate || !dataLen) berhenti('Header WAV tidak terbaca.');
durasiAudio = dataLen / byteRate;
console.log(`⏱️ Durasi suara: ${durasiAudio.toFixed(1)} detik`);
if (durasiAudio < 24 || durasiAudio > 62) console.log('⚠️ Durasi di luar 25-60 detik. Cek panjang naskah suara.');
}

// ---------- 5. Salin aset ke public/ (disalin, bukan dipindah) ----------
fs.mkdirSync(PUBLIK, {recursive: true});
const salin = (file, nama = path.basename(file)) => {
  const tujuan = path.join(PUBLIK, nama);
  fs.copyFileSync(file, tujuan);
  return `paket-bulan-1/${nama}`;
};
const audioPublik = pratinjau ? null : salin(fileAudio);
const logoPublik = fs.existsSync(LOGO) ? salin(LOGO, 'logo.png') : null;

// skala waktu tabel ke panjang suara (+0,8 dtk jeda akhir)
const rencana = adegan[adegan.length - 1].sampai;
const total = pratinjau ? rencana : durasiAudio + 0.8;
const skala = total / rencana;

// subtitle 2-3 kata; waktunya diperkirakan dari panjang huruf + jeda tanda baca
const kataSorot = new Set(
  adegan
    .flatMap((a) => [...a.teks.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]))
    .join(' ')
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}-]/gu, ''))
    .filter((w) => w.length > 3),
);
const teksSubtitlePolos = teksSuara
  .split('\n')
  .map((b) => b.replace(/^\[?(?:Guru(?:\s+Baru)?|Pak\s+Hadi|Hadi)\]?\s*:\s*/i, '').trim())
  .filter(Boolean)
  .join(' ');
const kataSuara = teksSubtitlePolos.split(/\s+/).filter(Boolean);
const potongan = [];
let kini = [];
for (const k of kataSuara) {
  kini.push(k);
  if (kini.length >= 3 || /[.,?!…]["”]?$/.test(k)) {
    potongan.push(kini);
    kini = [];
  }
}
if (kini.length) potongan.push(kini);
const bobot = (p) => {
  const akhir = p[p.length - 1];
  return p.join(' ').length + (/[.?!…]["”]?$/.test(akhir) ? 6 : /,$/.test(akhir) ? 3 : 0);
};
const waktuBicara = (pratinjau ? total : durasiAudio) - 0.15;
const totalBobot = potongan.reduce((s, p) => s + bobot(p), 0);
let jam = 0.1;
const subtitle = potongan.map((p) => {
  const lama = (bobot(p) / totalBobot) * waktuBicara;
  const isi = {
    mulai: jam,
    akhir: jam + lama,
    kata: p.map((w) => {
      const bersih = w.replace(/[^\p{L}\p{N}-]/gu, '').toLowerCase();
      return {teks: w.replace(/[,.]$/, ''), sorot: kataSorot.has(bersih) || /\d/.test(w)};
    }),
  };
  jam += lama;
  return isi;
});

// ---------- Naskah -> adegan 3D + Sisipan Visual 2D (Upgrade v3: Pak Hadi + Hook Kuat) ----------
const EKSPRESI_ARIF = {
  netral: 'netral',
  bingung: 'bingung',
  capek: 'gugup',
  gugup: 'gugup',
  ide: 'ide',
  senang: 'senang',
  kaget: 'kaget',
};
const EKSPRESI_HADI = {netral: 'tenang', tenang: 'tenang', heran: 'heran', senyum: 'senyum'};
const MURID_BERNAMA = ['dimas', 'nara', 'bima', 'sasa'];
const namaFile = (g) => path.basename(g, '.png');
const petaAdegan = (a, indeks, totalAdegan) => {
  const nama = a.gambar.map(namaFile);
  const murid = nama.filter((n) => MURID_BERNAMA.includes(n));
  const arif = nama.find((n) => n.startsWith('arif_'));
  const hadi = nama.find((n) => n.startsWith('hadi_'));
  const adalahDuet = nama.includes('duet') || Boolean(arif && hadi);
  const ekspresiArif = arif ? EKSPRESI_ARIF[arif.replace('arif_', '')] ?? 'netral' : 'netral';
  const ekspresiHadi = hadi ? EKSPRESI_HADI[hadi.replace('hadi_', '')] ?? 'tenang' : 'tenang';
  const tampilHadi = Boolean(hadi || adalahDuet);
  const pembicara = hadi && !arif ? 'hadi' : 'guru';
  const adalahAkhir = indeks === totalAdegan - 1;
  const selLower = (a.sel || '').toLowerCase();
  const teksPolos = a.teks.replace(/\*\*/g, '').trim();

  // Deteksi otomatis kapan adegan memakai Visual 2D Penuh (memecah monoton & 100% terbaca di HP!)
  let tampilan2d = null;
  if (selLower.includes('papan')) {
    const barisPapan = a.papanTulis?.length ? a.papanTulis : [teksPolos];
    tampilan2d = {
      jenis: 'papan',
      judul: barisPapan.length > 1 ? barisPapan[0].replace(/\*\*/g, '') : (seri || 'KELAS 3B').toUpperCase(),
      baris: barisPapan.length > 1 ? barisPapan.slice(1) : barisPapan,
      catatan: teksPolos.length <= 42 ? teksPolos : undefined,
    };
  } else if (
    selLower.includes('banding') ||
    (a.papanTulis && a.papanTulis.length >= 2 && /kemarin|sebelum|salah|lama/i.test(a.papanTulis[0]))
  ) {
    const [atas, bawah] = a.papanTulis || teksPolos.split('·');
    tampilan2d = {
      jenis: 'banding',
      judul: teksPolos.length <= 36 ? a.teks : `**${seri || 'PERBANDINGAN'}**`,
      atasJudul: 'SEBELUMNYA ✓',
      atasIsi: (atas || '').replace(/^kemarin\s*:?\s*/i, '').trim() || 'Semua terlihat lancar',
      bawahJudul: 'TERNYATA... ✕',
      bawahIsi: (bawah || '').replace(/^(pagi ini|hari ini|ternyata)\s*:?\s*/i, '').trim() || teksPolos,
    };
  } else if (a.kartu || /kartu riset/i.test(teksPolos)) {
    const item = a.kartu ?? teksPolos.replace(/^KARTU RISET\s*:?\s*/i, '').split(' · ').map((s) => s.trim()).filter(Boolean);
    tampilan2d = {
      jenis: 'poin',
      judul: /kartu riset/i.test(teksPolos) ? 'KARTU RISET 📚' : (seri || 'POIN KUNCI').toUpperCase(),
      baris: item,
    };
  }

  let fokus;
  if (adalahDuet) {
    fokus = [{jenis: 'duet'}];
  } else if (hadi) {
    fokus = [{jenis: 'hadi'}];
  } else if (murid.length) {
    fokus = murid.slice(0, 2).map((n) => ({jenis: 'murid', nama: n}));
  } else if (nama.includes('kelas-dari-belakang')) {
    fokus = [{jenis: 'belakang'}];
  } else if (nama.includes('kelas-dari-mata-guru') || nama.includes('kelas-dari-mata-guru-tanpa-jendela')) {
    fokus = [{jenis: 'kelas'}];
  } else if (adalahAkhir || indeks === 0) {
    fokus = [{jenis: 'arifDekat'}];
  } else {
    fokus = [{jenis: 'arif'}];
  }

  // Atur ekspresi/gerak murid 3D agar kelas hidup
  const aturMurid = {};
  if (murid.includes('bima')) aturMurid.bima = {tanganKanan: 'angkat', ekspresi: 'tanya'};
  if (murid.includes('sasa')) aturMurid.sasa = {ekspresi: 'menguap'};
  if (murid.includes('dimas')) aturMurid.dimas = {pose: 'berdiri', ekspresi: 'semangat'};
  if (murid.includes('nara')) aturMurid.nara = {ekspresi: 'malu'};

  // Untuk adegan 3D vertikal, jaga teks papan tulis maksimal 2 baris super pendek (<=14 karakter) agar tidak terpotong!
  const papanPendek = a.papanTulis
    ? a.papanTulis.slice(0, 2).map((s) => (s.replace(/\*\*/g, '').length <= 16 ? s : s.slice(0, 16)))
    : undefined;

  return {
    mulai: a.dari * skala,
    durasi: (a.sampai - a.dari) * skala,
    judul: tampilan2d ? '' : a.teks,
    fokus,
    ekspresiArif: tampilan2d ? 'ide' : ekspresiArif,
    tampilHadi,
    ekspresiHadi,
    pembicara,
    hookBanner: indeks === 0,
    ...(indeks === 0 ? {chip: chipVideo} : {}),
    aturMurid,
    kartu: null,
    papanTulis: papanPendek,
    tampilan2d,
    ...(a.sfxMasuk ? {sfxMasuk: a.sfxMasuk} : {}),
  };
};

const adalahBatchBulanan = /^# (?:JANUARI \d{4}|OTOMATIS) ·/.test(
  baris.slice(0, mulaiBagian).reverse().find((b) => b.startsWith('# ')) || '',
);
// Chip label pilar di atas banner hook (aman di grid IG 4:5)
const pilihChip = (j) => {
  if (/Misi 16|Murid #/i.test(j)) return 'SERIAL KELAS 3B';
  if (/Hadi|Printer/i.test(j)) return 'GURU vs PAK HADI';
  if (/Bisik|Trik|Cara|Tips/i.test(j)) return 'TRIK 1 MENIT';
  if (/Murid|Bima|Dimas|Sasa|Nara|Toilet|Ikan/i.test(j)) return 'MURID 3B';
  return 'KOMEDI GURU';
};
const chipVideo = pilihChip(judul);

const props = {
  label:
    !adalahBatchBulanan && urutanDiSeri <= 3 && seri
      ? `Seri ${seri} · ${urutanDiSeri}/3`
      : 'Cerita Kelas 3B · 2027',
  logo: logoPublik,
  audio: audioPublik,
  sfx: fs.existsSync(path.join(MESIN, 'public', 'sfx', 'whoosh-short.wav')),
  bgm: fs.existsSync(path.join(MESIN, 'public', 'sfx', 'bgm-santai.wav')),
  durasi: total,
  adegan: adegan.map((a, i) => petaAdegan(a, i, adegan.length)),
  subtitle,
};

// ---------- 6. Render ----------
const folderVideo = path.join(PAKET, 'video');
fs.mkdirSync(folderVideo, {recursive: true});
const fileVideo = path.join(folderVideo, `MG-${XX}${pratinjau ? '-pratinjau' : ''}.mp4`);
fs.mkdirSync(path.join(MESIN, 'out'), {recursive: true});
const fileProps = path.join(MESIN, 'out', `props-MG-${XX}.json`);
fs.writeFileSync(fileProps, JSON.stringify(props, null, 2));
if (propsSaja) {
  console.log(`\n✅ Props siap untuk still/pratinjau: ${fileProps}\n`);
  process.exit(0);
}

console.log('\n🎞️ Render dimulai (bisa beberapa menit)...');
const r = spawnSync('npx', ['remotion', 'render', 'src/index.ts', 'ShortsPaket', `"${fileVideo}"`, `--props="${fileProps}"`], {
  cwd: MESIN,
  stdio: 'inherit',
  shell: true,
});
if (r.status !== 0) berhenti('Render gagal. Lihat pesan di atas.');
console.log(`\n✅ Selesai: ${fileVideo}\n`);
