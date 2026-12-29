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
import {pilihJadwalTayang, simpanYangMenunggu} from './lib/antrean.mjs';
import {kirimPesanTelegram, kirimVideoTelegram, kirimFotoTelegram, escHTML} from './lib/telegram.mjs';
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

async function unggahAssetKeRelease(release, filePath, contentType, headers) {
  const namaFile = path.basename(filePath);
  for (const a of release.assets || []) {
    if (a.name === namaFile) {
      await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/releases/assets/${a.id}`, {
        method: 'DELETE',
        headers,
      });
    }
  }
  const uploadBase = release.upload_url.replace(/\{.*$/, '');
  const buf = fs.readFileSync(filePath);
  const up = await fetch(`${uploadBase}?name=${encodeURIComponent(namaFile)}`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': contentType,
      'Content-Length': String(buf.length),
    },
    body: buf,
  });
  if (!up.ok) {
    console.warn(`⚠️ Gagal unggah ${namaFile} ke GitHub Release:`, await up.text());
    return null;
  }
  const asset = await up.json();
  return asset.browser_download_url;
}

async function unggahKeGitHubRelease(fileVideo, fileCover, tagNama) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY; // format: owner/repo
  if (!token || !repo) return {downloadUrl: null, coverUrl: null, releaseTag: null};

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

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
        body: 'File render + thumbnail/cover sementara untuk otomasi upload Meja Guru.',
        draft: false,
        prerelease: true,
      }),
    });
    if (!buat.ok) {
      console.warn('⚠️ Gagal membuat GitHub Release:', await buat.text());
      return {downloadUrl: null, coverUrl: null, releaseTag: null};
    }
    release = await buat.json();
  }

  const downloadUrl = await unggahAssetKeRelease(release, fileVideo, 'video/mp4', headers);
  const coverUrl = fileCover && fs.existsSync(fileCover)
    ? await unggahAssetKeRelease(release, fileCover, 'image/jpeg', headers)
    : null;

  return {downloadUrl, coverUrl, releaseTag: tagNama};
}

function pecahJudulHook(judulAsli = '') {
  // Bersihkan akhiran "| Meja Guru #shorts" dan emoji supaya rapi di thumbnail besar
  const bersih = judulAsli
    .replace(/\|.*$/g, '')
    .replace(/#\w+/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/^Video \d+\s*·\s*[^·]+·\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
  const kata = bersih.split(' ').filter(Boolean);
  if (kata.length <= 2) return {barisAtas: 'CERITA KELAS 3B', barisSorot: bersih || 'MEJA GURU'};
  const tengah = Math.ceil(kata.length / 2);
  return {
    barisAtas: kata.slice(0, tengah).join(' ').slice(0, 26),
    barisSorot: kata.slice(tengah).join(' ').slice(0, 26),
  };
}

function pilihEkspresiCover(teks = '') {
  const s = teks.toLowerCase();
  if (/lupa|bingung|salah|rebutan|jeblok|masalah|\?/.test(s)) return 'bingung';
  if (/cara|solusi|tips|kurikulum|langkah|kartu|strategi/.test(s)) return 'ide';
  if (/praktik|berhasil|seru|siap|senang/.test(s)) return 'senang';
  return 'ide';
}

function renderCoverOtomatis(jenis, target, judulHook, label) {
  const komposisi = jenis === 'short' ? 'CoverShort' : 'ThumbnailYT';
  const {barisAtas, barisSorot} = pecahJudulHook(judulHook);
  const propsCover = {
    barisAtas,
    barisSorot,
    label: label.toUpperCase().slice(0, 34),
    ekspresi: pilihEkspresiCover(judulHook),
  };
  const outDir = path.join(MESIN, 'out');
  fs.mkdirSync(outDir, {recursive: true});
  const fileProps = path.join(outDir, `props-cover-${jenis}-${target}.json`);
  const fileCover = path.join(outDir, `cover-${jenis}-${target}.jpg`);
  fs.writeFileSync(fileProps, JSON.stringify(propsCover, null, 2));

  console.log(`🖼️ Merender ${komposisi} otomatis (${barisAtas} / ${barisSorot})...`);
  const r = spawnSync(
    'npx',
    ['remotion', 'still', 'src/index.ts', komposisi, `"${fileCover}"`, `--props="${fileProps}"`, '--image-format=jpeg'],
    {
      cwd: MESIN,
      stdio: 'inherit',
      shell: true,
      env: {...process.env, CI: process.env.CI || 'true'},
    },
  );
  if (r.status !== 0 || !fs.existsSync(fileCover)) {
    console.warn('⚠️ Render cover/thumbnail gagal, lanjut tanpa cover.');
    return null;
  }
  return fileCover;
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
      stdio: ['inherit', 'inherit', 'pipe'],
      encoding: 'utf8',
      maxBuffer: 50 * 1024 * 1024,
      env: {...process.env, CI: process.env.CI || 'true'},
    });
    if (r.stderr) process.stderr.write(r.stderr);
    if (r.status !== 0) {
      // Sertakan penyebab aslinya supaya terbaca di Telegram, tidak hanya "kode 1"
      const alasan = (r.stderr || '')
        .replace(/\x1b\[[0-9;]*m/g, '')
        .split('\n')
        .filter((b) => /⛔|Error/.test(b))
        .slice(0, 2)
        .join(' ')
        .trim()
        .slice(0, 300);
      throw new Error(`Render buat-youtube "${target}" gagal (kode ${r.status}). ${alasan}`);
    }
    fileVideo = path.join(ROOT, '03-episode-dan-naskah', 'youtube-dari-kebijakan-ke-kelas', target, 'video', `${target}.mp4`);
    const fileAdegan = path.join(ROOT, '03-episode-dan-naskah', 'youtube-dari-kebijakan-ke-kelas', target, 'adegan.json');
    const dataAdegan = fs.existsSync(fileAdegan) ? JSON.parse(fs.readFileSync(fileAdegan, 'utf8')) : {judul: target};
    judul = dataAdegan.judul || target;
    caption = buatCaptionPanjang(judul, dataAdegan.catatan);
  }

  if (!fs.existsSync(fileVideo)) {
    throw new Error(`File video hasil render tidak ditemukan: ${fileVideo}`);
  }

  // Render otomatis Thumbnail YouTube (16:9) atau Cover Hook Short (9:16 4:5-safe)
  const labelCover = jenis === 'short' ? `CERITA KELAS 3B · SHORT #${target}` : 'PANDUAN GURU BARU · KELAS 3B';
  const judulHook = caption?.ytJudul || judul;
  const fileCover = renderCoverOtomatis(jenis, target, judulHook, labelCover);

  const tagNama = `render-${jenis}-${String(target).replace(/[^a-zA-Z0-9._-]/g, '-')}`;
  const {downloadUrl, coverUrl, releaseTag} = await unggahKeGitHubRelease(fileVideo, fileCover, tagNama);
  const jadwal = pilihJadwalTayang(antrean, {jenis, target});
  const ukuranMB = (fs.statSync(fileVideo).size / (1024 * 1024)).toFixed(1);

  // Data video lain (mis. hasil upload-nya) tidak boleh terbawa ke video ini
  const lama = antrean.pekerjaanAktif[jenis];
  simpanYangMenunggu(antrean, lama, {jenis, target});
  antrean.pekerjaanAktif[jenis] = {
    ...(String(lama?.target) === String(target) ? lama : {}),
    jenis,
    target: String(target),
    judul,
    status: 'MENUNGGU_SETUJU_UPLOAD',
    tanggalTargetWIB: jadwal.tanggalWIB,
    jadwalLabel: jadwal.labelWIB,
    fileRelatif: path.relative(ROOT, fileVideo).replace(/\\/g, '/'),
    videoUrl: downloadUrl,
    coverUrl,
    releaseTag,
    ukuranMB: Number(ukuranMB),
    platform: antrean.jadwal[jenis].platform,
    caption,
    diperbaruiPada: new Date().toISOString(),
  };
  fs.writeFileSync(FILE_ANTREAN, JSON.stringify(antrean, null, 2) + '\n', 'utf8');

  const pesanSiap = [
    `✅ <b>VIDEO + ${jenis === 'short' ? 'COVER HOOK' : 'THUMBNAIL'} SELESAI DIRENDER!</b>`,
    `🎬 <b>${escHTML(judul)}</b>`,
    `📦 Ukuran: ${ukuranMB} MB`,
    `📅 Jadwal tayang: <b>${escHTML(jadwal.labelWIB)}</b>`,
    downloadUrl ? `🔗 Video MP4: ${escHTML(downloadUrl)}` : '',
    coverUrl ? `🖼️ ${jenis === 'short' ? 'Cover Hook' : 'Thumbnail'}: ${escHTML(coverUrl)}` : '',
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
    if (fileCover && fs.existsSync(fileCover)) {
      await kirimFotoTelegram(
        fileCover,
        `🖼️ <b>Pratinjau ${jenis === 'short' ? 'Cover Hook (4:5-safe)' : 'Thumbnail YouTube (16:9)'}</b> · ${escHTML(caption.ytJudul)}`,
      );
    }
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
