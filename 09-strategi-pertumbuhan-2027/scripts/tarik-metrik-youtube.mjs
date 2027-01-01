// Skrip gratis (Rp0, 0 dependency tambahan, pakai yt-dlp lokal) untuk menarik metrik
// publik aktual seluruh video & Shorts kanal YouTube Meja Guru (@dari.mejaguru)
// lalu memperbarui 05-DASHBOARD-PERTUMBUHAN.csv dan 05-SNAPSHOT-TERBARU.json.
//
// Cara pakai:
//   node 09-strategi-pertumbuhan-2027/scripts/tarik-metrik-youtube.mjs
//   node 09-strategi-pertumbuhan-2027/scripts/tarik-metrik-youtube.mjs --batas=15
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHANNEL_HANDLE = '@dari.mejaguru';
const CHANNEL_URL = `https://www.youtube.com/${CHANNEL_HANDLE}`;
const FILE_CSV = path.join(DIR, '05-DASHBOARD-PERTUMBUHAN.csv');
const FILE_SNAPSHOT = path.join(DIR, '05-SNAPSHOT-TERBARU.json');

const args = process.argv.slice(2);
const batasArg = args.find((a) => a.startsWith('--batas='));
const BATAS_DETAIL = batasArg ? Number(batasArg.slice('--batas='.length)) : 30;

function jalankanYtDlp(ytArgs) {
  const res = spawnSync('yt-dlp', ytArgs, {encoding: 'utf8', maxBuffer: 20 * 1024 * 1024});
  if (res.error) {
    throw new Error(`Gagal menjalankan yt-dlp (${res.error.message}). Pastikan yt-dlp terpasang di PATH.`);
  }
  return res.stdout || '';
}

function ambilDaftar(tab, jenis) {
  const out = jalankanYtDlp(['--flat-playlist', '--dump-json', '--no-warnings', `${CHANNEL_URL}/${tab}`]);
  const hasil = [];
  for (const baris of out.split(/\r?\n/)) {
    const t = baris.trim();
    if (!t.startsWith('{')) continue;
    try {
      const d = JSON.parse(t);
      if (d.id) {
        hasil.push({
          jenis,
          id: d.id,
          judul: d.title || '',
          viewsFlat: d.view_count ?? null,
          durasiFlat: d.duration ?? null,
        });
      }
    } catch {
      // abaikan baris non-JSON
    }
  }
  return hasil;
}

function ambilDetailVideo(id) {
  const out = jalankanYtDlp(['--dump-json', '--no-warnings', `https://www.youtube.com/watch?v=${id}`]);
  const t = out.trim();
  if (!t.startsWith('{')) return null;
  return JSON.parse(t);
}

function escCsv(v) {
  const s = v === null || v === undefined ? '' : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function formatTanggal(yyyymmdd) {
  if (!yyyymmdd || yyyymmdd.length !== 8) return '';
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
}

async function main() {
  const waktuAmbil = new Date().toISOString();
  console.log(`📊 Menarik daftar video & Shorts dari ${CHANNEL_URL}...`);

  const daftarLong = ambilDaftar('videos', 'YT_LONG');
  const daftarShorts = ambilDaftar('shorts', 'YT_SHORT');
  const gabungan = [...daftarShorts, ...daftarLong];
  console.log(`   Ditemukan ${daftarShorts.length} Shorts dan ${daftarLong.length} Video Panjang.`);

  const sebelumnya = fs.existsSync(FILE_SNAPSHOT)
    ? JSON.parse(fs.readFileSync(FILE_SNAPSHOT, 'utf8'))
    : null;

  const targetDetail = gabungan.slice(0, BATAS_DETAIL);
  const dataLengkap = [];
  let subscriberTerbaru = null;

  for (let i = 0; i < targetDetail.length; i++) {
    const item = targetDetail[i];
    process.stdout.write(`   [${i + 1}/${targetDetail.length}] Cek ${item.id} (${item.jenis})...\r`);
    const det = ambilDetailVideo(item.id);
    const views = det?.view_count ?? item.viewsFlat ?? 0;
    const likes = det?.like_count ?? 0;
    const comments = det?.comment_count ?? 0;
    const durasi = det?.duration ?? item.durasiFlat ?? 0;
    if (det?.channel_follower_count != null) subscriberTerbaru = det.channel_follower_count;

    const likeRate = views > 0 ? ((likes / views) * 100).toFixed(2) : '0.00';
    dataLengkap.push({
      tanggalAmbil: waktuAmbil.slice(0, 10),
      platform: item.jenis,
      id: item.id,
      tanggalTayang: formatTanggal(det?.upload_date),
      durasiDetik: durasi,
      views,
      likes,
      komentar: comments,
      likeRatePersen: likeRate,
      url: item.jenis === 'YT_SHORT' ? `https://www.youtube.com/shorts/${item.id}` : `https://youtu.be/${item.id}`,
      judul: det?.title || item.judul,
      // Kolom manual dari YouTube Studio / TikTok Studio (diisi pemilik saat evaluasi mingguan)
      stayedToWatchPersen: '[Cek YT Studio]',
      apvPersen: '[Cek YT Studio]',
      subGained: '[Cek YT Studio]',
      kodeEksperimen: '',
    });
  }
  console.log('\n✅ Pengambilan detail selesai.');

  // Urutkan terbaru dulu
  dataLengkap.sort((a, b) => (b.tanggalTayang || '').localeCompare(a.tanggalTayang || ''));

  const totalViews = dataLengkap.reduce((s, r) => s + Number(r.views || 0), 0);
  const totalLikes = dataLengkap.reduce((s, r) => s + Number(r.likes || 0), 0);
  const totalKomen = dataLengkap.reduce((s, r) => s + Number(r.komentar || 0), 0);
  const shortsOnly = dataLengkap.filter((r) => r.platform === 'YT_SHORT');
  const rataLikeShorts =
    shortsOnly.length && shortsOnly.some((r) => r.views > 0)
      ? (
          (shortsOnly.reduce((s, r) => s + r.likes, 0) /
            Math.max(1, shortsOnly.reduce((s, r) => s + r.views, 0))) *
          100
        ).toFixed(2)
      : '0.00';

  // Tulis CSV
  const header = [
    'tanggal_ambil',
    'platform',
    'video_id',
    'tanggal_tayang',
    'durasi_detik',
    'views',
    'likes',
    'komentar',
    'like_rate_persen',
    'stayed_to_watch_persen',
    'apv_persen',
    'sub_gained',
    'kode_eksperimen',
    'judul',
    'url',
  ];
  const barisCsv = [
    header.join(','),
    ...dataLengkap.map((r) =>
      [
        r.tanggalAmbil,
        r.platform,
        r.id,
        r.tanggalTayang,
        r.durasiDetik,
        r.views,
        r.likes,
        r.komentar,
        r.likeRatePersen,
        r.stayedToWatchPersen,
        r.apvPersen,
        r.subGained,
        r.kodeEksperimen,
        r.judul,
        r.url,
      ]
        .map(escCsv)
        .join(','),
    ),
  ].join('\n') + '\n';

  fs.writeFileSync(FILE_CSV, barisCsv, 'utf8');

  const snapshot = {
    diperbaruiPada: waktuAmbil,
    kanal: CHANNEL_HANDLE,
    subscribers: subscriberTerbaru,
    totalVideoTerambil: dataLengkap.length,
    totalViewsTerambil: totalViews,
    totalLikesTerambil: totalLikes,
    totalKomentarTerambil: totalKomen,
    rataLikeRateShortsPersen: Number(rataLikeShorts),
    item: dataLengkap,
  };
  fs.writeFileSync(FILE_SNAPSHOT, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');

  console.log('\n================ RINGKASAN YOUTUBE MEJA GURU ================');
  console.log(`Kanal        : ${CHANNEL_HANDLE}`);
  console.log(
    `Subscribers  : ${subscriberTerbaru ?? 'N/A'}` +
      (sebelumnya?.subscribers != null && subscriberTerbaru != null
        ? ` (${subscriberTerbaru - sebelumnya.subscribers >= 0 ? '+' : ''}${subscriberTerbaru - sebelumnya.subscribers} sejak ${sebelumnya.diperbaruiPada.slice(0, 10)})`
        : ''),
  );
  console.log(`Total Video  : ${dataLengkap.length} (${shortsOnly.length} Shorts, ${dataLengkap.length - shortsOnly.length} Long)`);
  console.log(`Total Views  : ${totalViews.toLocaleString('id-ID')}`);
  console.log(`Total Likes  : ${totalLikes} | Total Komentar: ${totalKomen}`);
  console.log(`Like% Shorts : ${rataLikeShorts}% (Target sehat break-out: >= 3.00%)`);
  console.log(`File CSV     : ${FILE_CSV}`);
  console.log('=============================================================\n');
}

main().catch((err) => {
  console.error('⛔ Gagal menarik metrik YouTube:', err.message);
  process.exit(1);
});
