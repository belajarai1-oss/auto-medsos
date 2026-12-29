// Tahap 3 & 4 Otomasi: Mengunggah video yang sudah disetujui ke 4 platform
// (YouTube, Facebook, Instagram, TikTok) dengan jadwal 17:00 WIB.
//
// Pemakaian:
//   node 07-otomasi-cloud/scripts/upload-semua.mjs --jenis=short --target=2 --mode=jadwal
//   node 07-otomasi-cloud/scripts/upload-semua.mjs --jenis=short --target=2 --mode=sekarang
//   node 07-otomasi-cloud/scripts/upload-semua.mjs --khusus-tayang-17wib
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {sekarangWIB} from './lib/waktu.mjs';
import {kirimPesanTelegram, escHTML} from './lib/telegram.mjs';
import {cariMenungguTayang, hapusDariMenunggu, pilihJadwalTayang, titipkan} from './lib/antrean.mjs';
import {ambilCaptionShort, buatCaptionPanjang} from './lib/caption.mjs';
import {uploadYouTube} from './upload-youtube.mjs';
import {uploadFacebook} from './upload-facebook.mjs';
import {uploadInstagram} from './upload-instagram.mjs';
import {uploadTikTok} from './upload-tiktok.mjs';
import {
  bufferAktif,
  buatPostBuffer,
  cariChannelBuffer,
  masalahChannel,
  perbaruiStatusBuffer,
  unggahVideoKeBuffer,
} from './upload-buffer.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILE_ANTREAN = path.join(ROOT, '07-otomasi-cloud', 'antrean-jadwal.json');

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

const modeCron17 = args.includes('--khusus-tayang-17wib');
const jenisArg = ambilArg('jenis', '');
const targetArg = ambilArg('target', '');
const modeArg = ambilArg('mode', 'jadwal');

const antrean = JSON.parse(fs.readFileSync(FILE_ANTREAN, 'utf8'));

async function pulihkanDariGitHubRelease(jenis, target) {
  const repo = process.env.GITHUB_REPOSITORY || 'belajarai1-oss/auto-medsos';
  const tagNama = `render-${jenis}-${String(target).replace(/[^a-zA-Z0-9._-]/g, '-')}`;
  const headers = {'User-Agent': 'MejaGuruBot/1.0', Accept: 'application/vnd.github+json'};
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${encodeURIComponent(tagNama)}`, {headers});
  if (!res.ok) return null;
  const rel = await res.json().catch(() => null);
  const assets = rel?.assets || [];
  const mp4 = assets.find((a) => /\.mp4$/i.test(a.name));
  const cover = assets.find((a) => /\.(jpe?g|png)$/i.test(a.name));
  if (!mp4) return null;

  let judul = `${jenis === 'short' ? `Meja Guru Short #${target}` : target}`;
  let caption;
  if (jenis === 'short') {
    caption = ambilCaptionShort(ROOT, Number(target), judul);
    judul = caption.ytJudul || judul;
  } else {
    const fileAdegan = path.join(ROOT, '03-episode-dan-naskah', 'youtube-dari-kebijakan-ke-kelas', target, 'adegan.json');
    const dataAdegan = fs.existsSync(fileAdegan) ? JSON.parse(fs.readFileSync(fileAdegan, 'utf8')) : {judul: target};
    judul = dataAdegan.judul || target;
    caption = buatCaptionPanjang(judul, dataAdegan.catatan);
  }
  return {
    jenis,
    target: String(target),
    judul,
    status: 'MENUNGGU_SETUJU_UPLOAD',
    videoUrl: mp4.browser_download_url,
    coverUrl: cover?.browser_download_url || null,
    releaseTag: tagNama,
    platform: antrean.jadwal[jenis]?.platform || ['youtube'],
    caption,
  };
}

async function pastikanFileVideoLokal(kerja) {
  if (kerja.fileRelatif) {
    const lokal = path.join(ROOT, kerja.fileRelatif);
    if (fs.existsSync(lokal)) return lokal;
  }
  if (!kerja.videoUrl) {
    throw new Error('File video lokal tidak ditemukan dan videoUrl kosong.');
  }
  const folderTmp = path.join(ROOT, '07-otomasi-cloud', '.tmp');
  fs.mkdirSync(folderTmp, {recursive: true});
  const tujuan = path.join(folderTmp, `${kerja.jenis}-${kerja.target}.mp4`);
  console.log(`⬇️ Mengunduh video dari ${kerja.videoUrl}...`);
  const headers = {};
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(kerja.videoUrl, {headers, redirect: 'follow'});
  if (!res.ok) throw new Error(`Gagal unduh MP4 sementara (${res.status})`);
  const arr = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(tujuan, arr);
  return tujuan;
}

async function unduhCoverJikaAda(kerja) {
  if (!kerja.coverUrl) return null;
  const folderTmp = path.join(ROOT, '07-otomasi-cloud', '.tmp');
  fs.mkdirSync(folderTmp, {recursive: true});
  const tujuan = path.join(folderTmp, `cover-${kerja.jenis}-${kerja.target}.jpg`);
  try {
    const headers = {};
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(kerja.coverUrl, {headers, redirect: 'follow'});
    if (!res.ok) return null;
    fs.writeFileSync(tujuan, Buffer.from(await res.arrayBuffer()));
    return tujuan;
  } catch {
    return null;
  }
}

/** Platform yang sudah pernah berhasil untuk video ini, supaya tombol lama tidak membuat tayangan dobel. */
function hasilYangSudahTayang(jenis, target) {
  const lama = antrean.riwayat.find((r) => r.jenis === jenis && String(r.target) === String(target))?.hasil || {};
  return Object.fromEntries(Object.entries(lama).filter(([, h]) => ['BERHASIL', 'DIPROSES'].includes(h?.status)));
}

async function prosesSatuPekerjaan(jenis, mode, kerjaMenunggu = null) {
  const aktif = antrean.pekerjaanAktif?.[jenis];
  const targetDipakai = kerjaMenunggu?.target || targetArg || aktif?.target || '';
  const targetLain = Boolean(aktif && targetDipakai && String(aktif.target) !== String(targetDipakai));
  let kerja = kerjaMenunggu || cariMenungguTayang(antrean, jenis, targetDipakai) || aktif;

  // Jika user klik ulang tombol Upload (mis. setelah perbaiki secret) atau state belum tersimpan,
  // pulihkan otomatis video & cover dari GitHub Release yang sudah jadi (tanpa perlu render ulang!)
  if ((!kerja || !kerja.videoUrl || (targetArg && String(kerja.target) !== String(targetArg))) && targetDipakai) {
    const pulih = await pulihkanDariGitHubRelease(jenis, targetDipakai);
    if (pulih) {
      console.log(`♻️ Memulihkan video & cover dari GitHub Release (${pulih.releaseTag})...`);
      kerja = {
        ...(kerja && String(kerja.target) === String(targetDipakai) ? kerja : {}),
        ...pulih,
        hasilUpload: hasilYangSudahTayang(jenis, targetDipakai),
      };
      // Jangan menimpa video lain yang sedang disiapkan
      if (targetLain) titipkan(antrean, kerja);
      else antrean.pekerjaanAktif[jenis] = kerja;
    }
  }

  if (!kerja) {
    const msg = `⚠️ Tidak menemukan video siap upload untuk ${jenis} (${targetDipakai || '-'}).`;
    console.log(msg);
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      await kirimPesanTelegram(msg);
    }
    return;
  }

  const jadwal = pilihJadwalTayang(antrean, kerja);
  const fileVideo = await pastikanFileVideoLokal(kerja);
  const fileCover = await unduhCoverJikaAda(kerja);
  const platforms = kerja.platform || antrean.jadwal[jenis].platform;
  const hasil = kerja.hasilUpload || {};
  const belumDiatur = [];

  // Instagram & Facebook lewat Buffer bila tersedia. Post yang sudah ada di Buffer hanya dicek, tidak dibuat lagi.
  const sudahDiBuffer = (p) => hasil[p]?.via === 'buffer' && ['TERJADWAL_17WIB', 'DIPROSES'].includes(hasil[p].status);
  const perluBuffer = platforms.filter(
    (p) => (p === 'instagram' || p === 'facebook') && hasil[p]?.status !== 'BERHASIL' && !sudahDiBuffer(p),
  );
  let channelBuffer = {};
  let galatBuffer = null;
  let assetBuffer = null;
  if (bufferAktif() && perluBuffer.length) {
    try {
      channelBuffer = await cariChannelBuffer(antrean.akunBuffer);
    } catch (err) {
      galatBuffer = err;
    }
  }

  for (const p of platforms) {
    // Jika sudah berhasil di tahap sebelumnya, lewati
    if (hasil[p]?.status === 'BERHASIL' || sudahDiBuffer(p)) continue;
    // Kiriman yang mungkin sudah masuk Buffer tidak diulang otomatis, hanya kalau pemilik mengetuk tombolnya lagi
    if (modeCron17 && hasil[p]?.mungkinMasuk) continue;

    if (perluBuffer.includes(p) && (galatBuffer || channelBuffer[p])) {
      try {
        // Buffer bermasalah: laporkan, jangan pindah jalur diam-diam supaya tidak berisiko tayang dobel
        if (galatBuffer) throw galatBuffer;
        const channel = channelBuffer[p];
        const masalah = masalahChannel(p, channel);
        if (masalah) throw new Error(masalah);
        assetBuffer ||= await unggahVideoKeBuffer(fileVideo, channel.organizationId);
        hasil[p] = await buatPostBuffer({
          platform: p,
          channel,
          assetId: assetBuffer,
          caption: (p === 'facebook' && kerja.caption?.fb) || kerja.caption?.ig || kerja.judul,
          jenis,
          jadwalISO: mode === 'jadwal' ? jadwal.isoUTC : null,
        });
      } catch (err) {
        hasil[p] = {status: 'GAGAL', pesan: err.message, ...(err.mungkinMasuk ? {mungkinMasuk: true} : {})};
      }
      continue;
    }

    // Untuk mode 'jadwal' sebelum jam 17:00 WIB:
    // YouTube & Facebook mendukung jadwal native; IG & TikTok ditandai antre jam 17:00 WIB!
    if (mode === 'jadwal' && (p === 'instagram' || p === 'tiktok')) {
      hasil[p] = {
        status: 'TERJADWAL_17WIB',
        pesan: `Akan dipublish otomatis oleh cron cloud tepat pukul ${antrean.jamTayangWIB || '17:00'} WIB (${jadwal.tanggalWIB})`,
      };
      continue;
    }

    try {
      if (p === 'youtube') {
        hasil.youtube = await uploadYouTube({
          fileVideo,
          fileCover: jenis === 'panjang' ? fileCover : null,
          judul: kerja.caption?.ytJudul || kerja.judul,
          deskripsi: kerja.caption?.ytDeskripsi || kerja.judul,
          mode,
          jadwalISO: mode === 'jadwal' ? jadwal.isoUTC : null,
        });
      } else if (p === 'facebook') {
        hasil.facebook = await uploadFacebook({
          fileVideo,
          judul: kerja.caption?.ytJudul || kerja.judul,
          deskripsi: kerja.caption?.fb || kerja.caption?.ig || kerja.judul,
          jenis,
          mode,
          unixJadwal: mode === 'jadwal' ? jadwal.unixSeconds : null,
        });
      } else if (p === 'instagram') {
        hasil.instagram = await uploadInstagram({
          videoUrl: kerja.videoUrl,
          coverUrl: kerja.coverUrl || null,
          caption: kerja.caption?.ig || kerja.judul,
        });
      } else if (p === 'tiktok') {
        hasil.tiktok = await uploadTikTok({
          fileVideo,
          caption: kerja.caption?.tiktok || kerja.judul,
        });
      }

      if (hasil[p]?.status === 'BELUM_DIATUR') belumDiatur.push(p);
    } catch (err) {
      hasil[p] = {status: 'GAGAL', pesan: err.message};
    }
  }

  if (mode !== 'jadwal') await perbaruiStatusBuffer(hasil);

  kerja.hasilUpload = hasil;
  const masihAdaAntre17 = Object.values(hasil).some((h) => h?.status === 'TERJADWAL_17WIB');
  kerja.status = masihAdaAntre17 ? 'TERJADWAL_17WIB' : 'SELESAI';
  if (mode === 'jadwal') {
    kerja.tanggalTargetWIB = jadwal.tanggalWIB;
    kerja.jadwalLabel = jadwal.labelWIB;
  }
  kerja.diperbaruiPada = new Date().toISOString();

  // Majukan nomor antrean bila baru pertama kali diproses upload
  if (!kerja.antreanSudahDimajukan) {
    if (jenis === 'short') {
      const n = Number(kerja.target);
      if (n >= antrean.jadwal.short.nomorBerikutnya) {
        antrean.jadwal.short.nomorBerikutnya = n + 1;
      }
    } else if (jenis === 'panjang') {
      antrean.jadwal.panjang.episodeBerikutnyaIndex =
        (antrean.jadwal.panjang.episodeBerikutnyaIndex || 0) + 1;
    }
    kerja.antreanSudahDimajukan = true;
  }

  if (kerja.status === 'SELESAI') {
    antrean.riwayat = antrean.riwayat.filter((r) => r.jenis !== kerja.jenis || String(r.target) !== String(kerja.target));
    antrean.riwayat.unshift({
      jenis: kerja.jenis,
      target: kerja.target,
      judul: kerja.judul,
      selesaiPada: kerja.diperbaruiPada,
      tanggalTayangWIB: mode === 'jadwal' ? jadwal.tanggalWIB : sekarangWIB().tanggalISO,
      hasil,
    });
    antrean.riwayat = antrean.riwayat.slice(0, 60);
    hapusDariMenunggu(antrean, kerja);
    if (antrean.pekerjaanAktif[jenis] === kerja) antrean.pekerjaanAktif[jenis] = null;
  }

  fs.writeFileSync(FILE_ANTREAN, JSON.stringify(antrean, null, 2) + '\n', 'utf8');

  // Kirim laporan rapi ke Telegram HP
  const ikon = {BERHASIL: '✅', TERJADWAL_17WIB: '🕔', DIPROSES: '⏳', BELUM_DIATUR: '⚙️', GAGAL: '❌'};
  const barisHasil = platforms.map((p) => {
    const h = hasil[p] || {status: 'GAGAL', pesan: '-'};
    const link = h.url ? ` → ${h.url}` : '';
    return `${ikon[h.status] || '•'} <b>${p.toUpperCase()}</b>: ${escHTML(h.pesan || h.status)}${escHTML(link)}`;
  });

  const pesanLaporan = [
    modeCron17
      ? `🕔 <b>LAPORAN TAYANG 17:00 WIB (${jenis.toUpperCase()})</b>`
      : `🚀 <b>LAPORAN UPLOAD (${jenis.toUpperCase()})</b>`,
    `🎬 <b>${escHTML(kerja.judul)}</b>`,
    ...(mode === 'jadwal' ? [`📅 Jadwal tayang: <b>${escHTML(jadwal.labelWIB)}</b>`] : []),
    '',
    ...barisHasil,
  ].join('\n');

  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    await kirimPesanTelegram(pesanLaporan);

    // Jika ada platform yang token API-nya belum diisi, kirim paket caption + cover siap salin ke HP!
    if (belumDiatur.length > 0) {
      const pesanManual = [
        `📋 <b>PAKET SIAP SALIN (untuk platform yang API-nya belum dihubungkan: ${belumDiatur.join(', ')})</b>`,
        kerja.videoUrl ? `⬇️ Video MP4: ${escHTML(kerja.videoUrl)}` : '',
        kerja.coverUrl ? `🖼️ Cover Hook: ${escHTML(kerja.coverUrl)}` : '',
        '',
        `<b>Caption IG / FB:</b>\n<code>${escHTML(kerja.caption?.ig || '')}</code>`,
        ...(platforms.includes('tiktok')
          ? ['', `<b>Caption TikTok:</b>\n<code>${escHTML(kerja.caption?.tiktok || '')}</code>`]
          : []),
      ]
        .filter(Boolean)
        .join('\n');
      await kirimPesanTelegram(pesanManual);
    }
  }
  console.log(pesanLaporan.replace(/<[^>]+>/g, ''));
}

// ---------- Eksekusi utama ----------
try {
  if (modeCron17) {
    const wib = sekarangWIB();
    console.log(`🕔 Cron 17:00 WIB aktif (${wib.tanggalISO})`);
    // Cron GitHub bisa telat berjam-jam sampai lewat tengah malam: video hari ini tetap menunggu jam tayangnya
    const [jamTayang, menitTayang = 0] = (antrean.jamTayangWIB || '17:00').split(':').map(Number);
    const sudahJamTayang = wib.jam * 60 + wib.menit >= jamTayang * 60 + menitTayang;
    const sudahWaktunya = (k) =>
      k?.status === 'TERJADWAL_17WIB' &&
      (k.tanggalTargetWIB < wib.tanggalISO || (k.tanggalTargetWIB === wib.tanggalISO && sudahJamTayang));
    for (const kerja of [...(antrean.menungguTayang || []), antrean.pekerjaanAktif?.short, antrean.pekerjaanAktif?.panjang].filter(sudahWaktunya)) {
      await prosesSatuPekerjaan(kerja.jenis, 'sekarang', kerja);
    }
  } else {
    if (!jenisArg) {
      console.error('⛔ Sertakan --jenis=short atau --jenis=panjang (atau --khusus-tayang-17wib).');
      process.exit(1);
    }
    await prosesSatuPekerjaan(jenisArg, modeArg);
  }
} catch (err) {
  console.error('⛔ Error upload-semua:', err);
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    await kirimPesanTelegram(
      `❌ <b>Upload GAGAL (${escHTML(jenisArg || 'cron17')})</b>\nPenyebab: <code>${escHTML(err.message)}</code>`,
    ).catch(() => {});
  }
  process.exit(1);
}
