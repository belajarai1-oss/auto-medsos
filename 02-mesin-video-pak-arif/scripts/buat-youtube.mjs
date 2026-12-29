// Perintah: npm run buat-youtube -- <nama-folder-episode> [--cek] [--ya]
// Contoh:   npm run buat-youtube -- 01-dari-kurikulum-ke-jam-pertama
// Alur: baca adegan.json -> tampilkan ringkasan -> minta persetujuan -> buat suara Achird per segmen
//       (disimpan, tidak dibuat ulang kalau teksnya sama) -> rakit video 16:9 -> simpan ke folder episode/video/.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {rapikanSegmen} from './rapikan-segmen.mjs';

const MESIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROYEK = path.resolve(MESIN, '..');
const SERI = path.join(PROYEK, '03-episode-dan-naskah', 'youtube-dari-kebijakan-ke-kelas');
const berhenti = (pesan) => {
  console.error(`\n⛔ ${pesan}\n`);
  process.exit(1);
};

const args = process.argv.slice(2);
const nama = args.find((a) => !a.startsWith('--'));
if (!nama) berhenti('Tulis nama folder episode. Contoh: npm run buat-youtube -- 01-dari-kurikulum-ke-jam-pertama');
const EPS = path.join(SERI, nama);
const fileAdegan = path.join(EPS, 'adegan.json');
if (!fs.existsSync(fileAdegan)) berhenti(`Tidak ada ${fileAdegan}`);
if (fs.existsSync(path.join(MESIN, '.env'))) process.loadEnvFile(path.join(MESIN, '.env'));

const data = JSON.parse(fs.readFileSync(fileAdegan, 'utf8'));
const {segmen: segmenRapi, masalah} = rapikanSegmen(data.segmen);
if (masalah.length) berhenti(`Storyboard belum bisa dibuat video: ${masalah.join('; ')}.`);
const sampai = Number(args.find((a) => a.startsWith('--sampai='))?.split('=')[1]) || segmenRapi.length;
const segmen = segmenRapi.slice(0, sampai); // --sampai=N: hanya N segmen pertama (untuk tes)
console.log(`\n🎬 ${data.judul} · ${segmen.length} segmen`);
for (const [i, s] of segmen.entries()) console.log(`  ${String(i + 1).padStart(2)}. [${s.jenis}] ${s.teks.slice(0, 70)}…`);
if (args.includes('--cek')) process.exit(0);
if (!args.includes('--ya')) {
  const rl = readline.createInterface({input: process.stdin, output: process.stdout});
  const j = await rl.question('\nLanjut buat suara dan video? (y/n) ');
  rl.close();
  if (j.trim().toLowerCase() !== 'y') berhenti('Dibatalkan.');
}

// ---------- suara per segmen ----------
const folderAudio = path.join(EPS, 'audio');
fs.mkdirSync(folderAudio, {recursive: true});
const publik = path.join(MESIN, 'public', 'youtube', nama);
fs.mkdirSync(publik, {recursive: true});
const bungkusWav = (pcm, rate) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};
const durasiWav = (file) => {
  const wav = fs.readFileSync(file);
  let byteRate = 0;
  let dataLen = 0;
  for (let p = 12; p + 8 <= wav.length; ) {
    const id = wav.toString('ascii', p, p + 4);
    const len = wav.readUInt32LE(p + 4);
    if (id === 'fmt ') byteRate = wav.readUInt32LE(p + 16);
    if (id === 'data') {
      dataLen = len;
      break;
    }
    p += 8 + len;
  }
  if (!byteRate) berhenti(`Header WAV tidak terbaca: ${file}`);
  return dataLen / byteRate;
};
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const kunci = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const suara = process.env.SUARA || 'Achird';

const buatSuara = async (teks, file) => {
  if (!kunci) berhenti('GEMINI_API_KEY belum diisi di .env.');
  for (let coba = 1; coba <= 6; coba++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'x-goog-api-key': kunci},
      body: JSON.stringify({
        contents: [{parts: [{text: teks}]}],
        generationConfig: {responseModalities: ['AUDIO'], speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: suara}}}},
      }),
    });
    const d = await res.json().catch(() => ({}));
    const a = d?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
    if (res.ok && a) {
      const rate = Number(a.mimeType?.match(/rate=(\d+)/)?.[1] || 24000);
      fs.writeFileSync(file, bungkusWav(Buffer.from(a.data, 'base64'), rate));
      return;
    }
    if (res.status === 429 || res.status >= 500) {
      console.log(`   ⏳ API sibuk/batas (kode ${res.status}), tunggu 40 detik lalu coba lagi (${coba}/6)...`);
      await tunggu(40000);
      continue;
    }
    berhenti(`Gemini API menolak (kode ${res.status}): ${d?.error?.message || 'tidak ada audio'}. Suara TIDAK diganti.`);
  }
  berhenti('Gemini API terus menolak. Coba lagi nanti; suara yang sudah jadi tetap tersimpan.');
};

const JEDA = 0.35; // jeda antar segmen (detik)
let jam = 0;
const hasil = [];
for (const [i, s] of segmen.entries()) {
  const kode = crypto.createHash('sha1').update(`${suara}|${s.teks}`).digest('hex').slice(0, 8);
  const namaWav = `seg-${String(i + 1).padStart(2, '0')}-${kode}.wav`;
  const fileWav = path.join(folderAudio, namaWav);
  if (!fs.existsSync(fileWav)) {
    console.log(`🎙️ Suara segmen ${i + 1}/${segmen.length}...`);
    await buatSuara(s.teks, fileWav);
  }
  fs.copyFileSync(fileWav, path.join(publik, namaWav));
  const lamaSuara = durasiWav(fileWav);
  const durasi = lamaSuara + JEDA;

  // subtitle: potongan sampai 6 kata, putus di tanda baca
  const sorot = new Set(
    [s.judul ?? '', ...(s.baris ?? []).map((b) => b.teks)]
      .flatMap((t) => [...t.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]))
      .join(' ')
      .toLowerCase()
      .split(/\s+/)
      .map((w) => w.replace(/[^\p{L}\p{N}-]/gu, ''))
      .filter((w) => w.length > 1),
  );
  const kata = s.teks.split(/\s+/).filter(Boolean);
  const potong = [];
  let kini = [];
  for (const k of kata) {
    kini.push(k);
    if (kini.length >= 6 || (kini.length >= 2 && /[.,?!…:]["”]?$/.test(k))) {
      potong.push(kini);
      kini = [];
    }
  }
  if (kini.length) potong.push(kini);
  const bobot = (p) => p.join(' ').length + (/[.?!…]["”]?$/.test(p[p.length - 1]) ? 6 : /[,:]$/.test(p[p.length - 1]) ? 3 : 0);
  const total = potong.reduce((a, p) => a + bobot(p), 0);
  let t = 0.05;
  const subtitle = potong.map((p) => {
    const lama = (bobot(p) / total) * (lamaSuara - 0.1);
    const isi = {
      mulai: t,
      akhir: t + lama,
      kata: p.map((w) => ({
        teks: w.replace(/[,.:]$/, ''),
        sorot: sorot.has(w.replace(/[^\p{L}\p{N}-]/gu, '').toLowerCase()) || /\d/.test(w),
      })),
    };
    t += lama;
    return isi;
  });

  const {teks, ...visual} = s;
  hasil.push({...visual, mulai: jam, durasi, audio: `youtube/${nama}/${namaWav}`, subtitle});
  jam += durasi;
}
console.log(`⏱️ Durasi total: ${Math.floor(jam / 60)} menit ${Math.round(jam % 60)} detik`);

// ---------- render ----------
const props = {durasi: jam + 0.5, segmen: hasil};
fs.mkdirSync(path.join(MESIN, 'out'), {recursive: true});
const fileProps = path.join(MESIN, 'out', `props-yt-${nama}.json`);
fs.writeFileSync(fileProps, JSON.stringify(props));
if (args.includes('--tanpa-render')) {
  console.log(`📝 Data tersimpan: ${fileProps} (render dilewati)`);
  process.exit(0);
}
const folderVideo = path.join(EPS, 'video');
fs.mkdirSync(folderVideo, {recursive: true});
const keluaran = path.join(folderVideo, `${nama}.mp4`);
const r = spawnSync('npx', ['remotion', 'render', 'src/index.ts', 'YoutubeCampuran', `"${keluaran}"`, `--props="${fileProps}"`], {
  cwd: MESIN,
  stdio: 'inherit',
  shell: true,
});
if (r.status !== 0) berhenti('Render gagal. Lihat pesan di atas.');
console.log(`\n✅ Selesai: ${keluaran}\n`);
