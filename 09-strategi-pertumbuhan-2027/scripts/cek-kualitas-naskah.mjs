// Skrip QA otomatis penjaga konsistensi karakter & aturan Meja Guru 2027 (0 dependency, Rp0).
// Mendeteksi kebocoran nama lama ("Pak Arif", "Bu Laras", handle/URL lama) dan topik terlarang
// sebelum naskah atau caption dirender/diunggah.
//
// Cara pakai:
//   node 09-strategi-pertumbuhan-2027/scripts/cek-kualitas-naskah.mjs <path-file-md>
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) {
  console.error('Pemakaian: node 09-strategi-pertumbuhan-2027/scripts/cek-kualitas-naskah.mjs <file.md>');
  process.exit(1);
}

const fullPath = path.resolve(target);
if (!fs.existsSync(fullPath)) {
  console.error(`⛔ File tidak ditemukan: ${fullPath}`);
  process.exit(1);
}

const isi = fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n');
const baris = isi.split('\n');

// Daftar pola larangan keras pada konten publik (abaikan baris catatan/aturan eksplisit yang menjelaskan larangan)
const ATURAN = [
  {nama: 'Nama lama "Pak Arif"', pola: /\bpak\s+arif\b/gi},
  {nama: 'Tokoh nonaktif "Bu Laras"', pola: /\bbu\s+laras\b/gi},
  {nama: 'Handle lama "mejaguru.id"', pola: /\bmejaguru\.id\b/gi},
  {nama: 'URL lama "mejaguru.pages.dev"', pola: /(?<!dari-)mejaguru\.pages\.dev/gi},
  {nama: 'Penanda belum dicek masih tertinggal', pola: /\(perlu dicek\)|\[lengkapi setelah dicek\]|\[judul & jurnal: perlu dicek\]/gi},
  {nama: 'Topik sensitif (honorer/gaji/politik)', pola: /\b(gaji guru|guru honorer|pilpres|pemilu|partai politik)\b/gi},
];

const temuan = [];
baris.forEach((teks, idx) => {
  // Lewati baris header aturan/standar/ceklis mutu yang secara eksplisit menyebut larangan
  if (/^\s*[-*>\s]*(\[[xX ]\]\s*)?(\*\*)?(0%|tanpa|jangan|larangan|tidak pernah|standar baku|tokoh pendukung|host:)/i.test(teks)) {
    return;
  }
  for (const a of ATURAN) {
    const cocok = teks.match(a.pola);
    if (cocok) {
      temuan.push({baris: idx + 1, aturan: a.nama, cuplikan: teks.trim().slice(0, 110)});
    }
  }
  // Cek judul YouTube terlalu panjang (>70 karakter)
  const mJudul = teks.match(/^(?:Judul:\s*|[-*]\s*\*\*Judul[^:]*:\*\*\s*`?)([^`\n]+)/i);
  if (mJudul) {
    const j = mJudul[1].trim();
    if (j.length > 70) {
      temuan.push({baris: idx + 1, aturan: `Judul YT >70 kar (${j.length} kar)`, cuplikan: j});
    }
  }
});

console.log(`\n🔍 QA Karakter & Aturan Meja Guru: ${path.basename(fullPath)}`);
if (temuan.length === 0) {
  console.log('✅ LOLOS 100% — Tidak ada kebocoran nama lama, URL lama, atau pelanggaran aturan.\n');
} else {
  console.log(`⚠️ Ditemukan ${temuan.length} hal yang perlu diperbaiki sebelum render/upload:\n`);
  for (const t of temuan) {
    console.log(`  Baris ${String(t.baris).padStart(3, ' ')} | ${t.aturan}\n            → ${t.cuplikan}`);
  }
  console.log('');
  process.exitCode = 1;
}
