// Skrip riset tren & outlier kompetitor YouTube (100% gratis, 0 API key, berbasis yt-dlp lokal).
// Membantu menemukan ide hook & judul bertema komedi guru, sekolah, dan murid yang sedang ramai.
//
// Cara pakai:
//   node 09-strategi-pertumbuhan-2027/scripts/riset-kompetitor-yt.mjs "pov guru sd lucu shorts"
//   node 09-strategi-pertumbuhan-2027/scripts/riset-kompetitor-yt.mjs "animasi komedi sekolah" --jumlah=15
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const query = args.find((a) => !a.startsWith('--')) || 'komedi kehidupan guru sekolah shorts';
const jumlahArg = args.find((a) => a.startsWith('--jumlah='));
const JUMLAH = jumlahArg ? Math.min(30, Math.max(5, Number(jumlahArg.slice('--jumlah='.length)))) : 12;

console.log(`🔎 Meriset ${JUMLAH} video YouTube untuk kata kunci: "${query}"...`);
const res = spawnSync(
  'yt-dlp',
  ['--flat-playlist', '--dump-json', '--no-warnings', `ytsearch${JUMLAH}:${query}`],
  {encoding: 'utf8', maxBuffer: 20 * 1024 * 1024},
);

if (res.error) {
  console.error(`⛔ Gagal menjalankan yt-dlp: ${res.error.message}`);
  process.exit(1);
}

const hasil = [];
for (const baris of (res.stdout || '').split(/\r?\n/)) {
  const t = baris.trim();
  if (!t.startsWith('{')) continue;
  try {
    const d = JSON.parse(t);
    hasil.push({
      views: d.view_count ?? 0,
      durasi: d.duration ?? 0,
      channel: d.channel || d.uploader || '-',
      judul: d.title || '-',
      url: d.url || `https://youtu.be/${d.id}`,
    });
  } catch {
    // abaikan
  }
}

hasil.sort((a, b) => (b.views || 0) - (a.views || 0));

console.log(`\n=== TOP ${hasil.length} HASIL RISET ("${query}") ===\n`);
for (const [idx, r] of hasil.entries()) {
  console.log(
    `${String(idx + 1).padStart(2, ' ')}. [${String(r.views).padStart(9, ' ')} views | ${String(r.durasi || '?').padStart(3, ' ')}s] ${r.judul}\n    Kanal: ${r.channel} · ${r.url}`,
  );
}

const outPath = path.join(DIR, 'hasil-riset-kompetitor-terakhir.json');
fs.writeFileSync(
  outPath,
  JSON.stringify({diperbaruiPada: new Date().toISOString(), query, total: hasil.length, hasil}, null, 2) + '\n',
  'utf8',
);
console.log(`\n💾 Disimpan ke: ${outPath}`);
