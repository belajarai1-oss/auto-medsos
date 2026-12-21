// Tahap 2 Otomasi: Merender video di cloud setelah disetujui dari HP,
// mengunggah file sementara ke GitHub Release (gratis, untuk URL IG/TikTok & arsip),
// lalu mengirim pratinjau + tombol Persetujuan Upload (17:00 WIB) ke Telegram HP.
//
// Pemakaian:
//   node 07-otomasi-cloud/scripts/render-video.mjs --jenis=short --target=2
//   node 07-otomasi-cloud/scripts/render-video.mjs --jenis=panjang --target=01-dari-kurikulum-ke-jam-pertama
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {hitungJadwalTayangWIB} from './lib/waktu.mjs';
import {kirimPesanTelegram, kirimVideoTelegram, escHTML} from './lib/telegram.mjs';
import {ambilCaptionShort, buatCaptionPanjang} from './lib/caption.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const MESIN = path.join(ROOT, '02-mesin-video-pak-arif');
const FILE_ANTREAN = path.join(ROOT, '07-otomasi-cloud', 'antrean-jadwal.json');

for (const envFile of [
  path.join(ROOT, '07-otomasi-cloud', '.env'),
  path.join(MESIN, '.env'),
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

const jenis = ambilArg('jenis', 'short');
const target = ambilArg('target', '');
if (!target) {
  console.error('⛔ Argumen --target wajib diisi.');
  process.exit(1);
}

const antrean = JSON.parse(fs.readFileSync(FILE_ANTREAN, 'utf8'));

async function unggahKeGitHubRelease(fileVideo, tagNama) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY; // format: owner/repo
  if (!token || !repo) return {downloadUrl: null, releaseTag: null};

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  // Cek atau buat release sementara
  let release = null;
  const cek = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${encodeURIComponent(tagNama)}`, {headers});
  if (cek.ok) {
    release = await cek.json();
  } else {
    const buat = await fetch(`https://api.github.com/repos/${repo}/releases`, {
      method: 'POST',
      headers: {...headers, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        tag_name: tagNama,
        name: `Render Otomatis ${tagNama}`,
        body: 'File render sementara untuk otomasi upload Meja Guru (boleh dihapus setelah tayang).',
        draft: false,
        prerelease: true,
      }),
    });
    if (!buat.ok) {
      console.warn('⚠️ Gagal membuat GitHub Release:', await buat.text());
      return {downloadUrl: null, releaseTag: null};
    }
    release = await buat.json();
  }

  const namaFile = path.basename(fileVideo);
  // Hapus asset lama dengan nama yang sama jika ada
  for (const a of release.assets || []) {
    if (a.name === namaFile) {
      await fetch(`https://api.github.com/repos/${repo}/releases/assets/${a.id}`, {method: 'DELETE', headers});
    }
  }

  const uploadBase = release.upload_url.replace(/\{.*$/, '');
  const buf = fs.readFileSync(fileVideo);
  const up = await fetch(`${uploadBase}?name=${encodeURIComponent(namaFile)}`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'video/mp4',
      'Content-Length': String(buf.length),
    },
    body: buf,
  });

  if (!up.ok) {
    console.warn('⚠️ Gagal unggah asset ke GitHub Release:', await up.text());
    return {downloadUrl: null, releaseTag: tagNama};
  }
  const asset = await up.json();
  return {downloadUrl: asset.browser_download_url, releaseTag: tagNama};
}

try {
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    await kirimPesanTelegram(
      `⏳ <b>Render dimulai di cloud!</b>\nJenis: <code>${escHTML(jenis)}</code> · Target: <code>${escHTML(target)}</code>\nSilakan tutup HP/laptop, nanti aku kabari lagi kalau video sudah jadi.`,
    );
  }

  let fileVideo = '';
  let judul = '';
  let caption = null;

  if (jenis === 'short') {
    const nomor = Number(target);
    const XX = String(nomor).padStart(2, '0');
    const r = spawnSync('node', ['scripts/buat-video.mjs', String(nomor), '--ya'], {
      cwd: MESIN,
      stdio: 'inherit',
      env: {...process.env, CI: process.env.CI || 'true'},
    });
    if (r.status !== 0) throw new Error(`Render buat-video #${nomor} gagal (kode ${r.status}).`);
    fileVideo = path.join(ROOT, '03-episode-dan-naskah', 'paket-bulan-1', 'video', `MG-${XX}.mp4`);
    judul = antrean.pekerjaanAktif?.short?.judul || `Meja Guru Short #${nomor}`;
    caption = ambilCaptionShort(ROOT, nomor, judul);
  } else {
    const r = spawnSync('node', ['scripts/buat-youtube.mjs', target, '--ya'], {
      cwd: MESIN,
      stdio: 'inherit',
      env: {...process.env, CI: process.env.CI || 'true'},
    });
    if (r.status !== 0) throw new Error(`Render buat-youtube "${target}" gagal (kode ${r.status}).`);
    fileVideo = path.join(ROOT, '03-episode-dan-naskah', 'youtube-dari-kebijakan-ke-kelas', target, 'video', `${target}.mp4`);
    const fileAdegan = path.join(ROOT, '03-episode-dan-naskah', 'youtube-dari-kebijakan-ke-kelas', target, 'adegan.json');
    const dataAdegan = fs.existsSync(fileAdegan) ? JSON.parse(fs.readFileSync(fileAdegan, 'utf8')) : {judul: target};
    judul = dataAdegan.judul || target;
    caption = buatCaptionPanjang(judul, dataAdegan.catatan);
  }

  if (!fs.existsSync(fileVideo)) {
    throw new Error(`File video hasil render tidak ditemukan: ${fileVideo}`);
  }

  const tagNama = `render-${jenis}-${String(target).replace(/[^a-zA-Z0-9._-]/g, '-')}`;
  const {downloadUrl, releaseTag} = await unggahKeGitHubRelease(fileVideo, tagNama);
  const jadwal = hitungJadwalTayangWIB(antrean.jamTayangWIB || '17:00');
  const ukuranMB = (fs.statSync(fileVideo).size / (1024 * 1024)).toFixed(1);

  antrean.pekerjaanAktif[jenis] = {
    ...(antrean.pekerjaanAktif[jenis] || {}),
    jenis,
    target: String(target),
    judul,
    status: 'MENUNGGU_SETUJU_UPLOAD',
    tanggalTargetWIB: jadwal.tanggalWIB,
    jadwalLabel: jadwal.labelWIB,
    fileRelatif: path.relative(ROOT, fileVideo).replace(/\\/g, '/'),
    videoUrl: downloadUrl,
    releaseTag,
    ukuranMB: Number(ukuranMB),
    platform: antrean.jadwal[jenis].platform,
    caption,
    diperbaruiPada: new Date().toISOString(),
  };
  fs.writeFileSync(FILE_ANTREAN, JSON.stringify(antrean, null, 2) + '\n', 'utf8');

  const pesanSiap = [
    `✅ <b>VIDEO SELESAI DIRENDER! (${jenis.toUpperCase()})</b>`,
    `🎬 <b>${escHTML(judul)}</b>`,
    `📦 Ukuran: ${ukuranMB} MB`,
    `📅 Jadwal tayang: <b>${escHTML(jadwal.labelWIB)}</b>`,
    downloadUrl ? `🔗 Pratinjau MP4: ${escHTML(downloadUrl)}` : '',
    '',
    `<b>Judul YT:</b> ${escHTML(caption.ytJudul)}`,
    '',
    `Ketuk tombol di bawah untuk mengunggah ke semua platform:`,
  ]
    .filter(Boolean)
    .join('\n');

  const tombol = [
    [{text: '🚀 Setuju Upload (Jadwal 17:00 WIB)', callback_data: `upload:${jenis}:${target}:jadwal`}],
    [
      {text: '⚡ Upload Tayang Sekarang', callback_data: `upload:${jenis}:${target}:sekarang`},
      {text: '🗑️ Batalkan', callback_data: `batal:${jenis}:${target}`},
    ],
  ];

  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    await kirimVideoTelegram(fileVideo, pesanSiap, {tombol});
  }
  console.log(`✅ Render selesai & pratinjau terkirim ke Telegram HP: ${fileVideo}`);
} catch (err) {
  console.error('⛔ Error render:', err);
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    await kirimPesanTelegram(
      `❌ <b>Render GAGAL (${escHTML(jenis)} · ${escHTML(target)})</b>\nPenyebab: <code>${escHTML(err.message)}</code>`,
    ).catch(() => {});
  }
  process.exit(1);
}
