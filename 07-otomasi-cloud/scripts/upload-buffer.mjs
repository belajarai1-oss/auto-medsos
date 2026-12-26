// Menayangkan video ke Instagram & Facebook lewat Buffer (https://developers.buffer.com).
// Dipakai otomatis kalau secret BUFFER_API_KEY terisi. Kalau kosong, otomasi memakai API Meta langsung.
//
// Buffer menyimpan jadwalnya sendiri, jadi video tetap tayang pukul 17.00 WIB walaupun cron GitHub terlambat.
// Repo & log GitHub Actions ini publik: jangan mencetak nama akun lain atau isi kunci API.
import fs from 'node:fs';
import path from 'node:path';

const API = 'https://api.buffer.com';
const API_UNGGAH = 'https://uploads.buffer.com/uploads';
const BATAS_SEKALI_KIRIM = 100 * 1024 * 1024;
export const NAMA_LAYANAN = {instagram: 'Instagram', facebook: 'Facebook'};

const jeda = (ms) => new Promise((r) => setTimeout(r, ms));
const kunci = () => (process.env.BUFFER_API_KEY || '').trim();
const rapikan = (s) => String(s || '').trim().replace(/^@/, '').toLowerCase();

export const bufferAktif = () => Boolean(kunci());

async function graphql(query, variables = {}) {
  const res = await fetch(API, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Authorization: `Bearer ${kunci()}`},
    body: JSON.stringify({query, variables}),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    throw new Error('Buffer menolak kunci API. Buat kunci baru, lalu perbarui secret BUFFER_API_KEY.');
  }
  if (res.status === 429) throw new Error('Jatah permintaan Buffer sedang habis. Coba lagi beberapa jam lagi.');
  if (!res.ok || data.errors?.length) {
    throw new Error(`Buffer: ${data.errors?.[0]?.message || `HTTP ${res.status}`}`);
  }
  return data.data;
}

/**
 * Cari channel Meja Guru berdasarkan nama di antrean-jadwal.json, supaya tidak salah kirim ke akun lain.
 * @param {{instagram?: string[], facebook?: string[]}} akun
 */
export async function cariChannelBuffer(akun) {
  const {account} = await graphql('query { account { organizations { id } } }');
  const hasil = {};
  for (const org of account?.organizations || []) {
    const {channels} = await graphql(
      `query Channel($organizationId: OrganizationId!) {
        channels(input: {organizationId: $organizationId}) {
          id name displayName service type externalLink isDisconnected isLocked
        }
      }`,
      {organizationId: org.id},
    );
    for (const ch of channels || []) {
      if (!NAMA_LAYANAN[ch.service]) continue;
      const dicari = (akun?.[ch.service] || []).map(rapikan).filter(Boolean);
      const dimiliki = [ch.name, ch.displayName, ...String(ch.externalLink || '').split(/[/?#]/)].map(rapikan);
      if (dicari.some((n) => dimiliki.includes(n))) hasil[ch.service] ||= {...ch, organizationId: org.id};
    }
  }
  return hasil;
}

export function masalahChannel(platform, ch) {
  const nama = NAMA_LAYANAN[platform];
  if (!ch) return `${nama} Meja Guru belum terhubung di Buffer.`;
  if (ch.isDisconnected) return `Sambungan ${nama} di Buffer terputus. Hubungkan ulang di Buffer.`;
  if (ch.isLocked) return `${nama} terkunci di Buffer (biasanya karena batas paket).`;
  if (platform === 'instagram' && ch.type === 'profile') {
    return 'Instagram masih akun pribadi. Ubah ke Kreator atau Bisnis, lalu hubungkan ulang di Buffer.';
  }
  return '';
}

export async function unggahVideoKeBuffer(fileVideo, organizationId) {
  const isi = fs.readFileSync(fileVideo);
  if (isi.length > BATAS_SEKALI_KIRIM) throw new Error('Video lebih dari 100 MB, terlalu besar untuk dikirim lewat Buffer.');
  const b64 = (s) => Buffer.from(s).toString('base64');
  const res = await fetch(API_UNGGAH, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kunci()}`,
      'Tus-Resumable': '1.0.0',
      'Content-Type': 'application/offset+octet-stream',
      'Upload-Length': String(isi.length),
      'Upload-Metadata': `filename ${b64(path.basename(fileVideo))},organizationId ${b64(organizationId)}`,
    },
    body: isi,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 403) throw new Error('Kunci API Buffer belum punya izin mengunggah (assets:write).');
  if (!res.ok || !data.id || data.status !== 'ready') {
    throw new Error(`Unggah video ke Buffer gagal: ${data.error || data.status || `HTTP ${res.status}`}`);
  }
  return data.id;
}

/**
 * Membuat post di Buffer. Dengan jadwalISO, Buffer sendiri yang menayangkan tepat waktu.
 * @param {{platform: 'instagram'|'facebook', channel: object, assetId: string, caption: string, jenis: string, jadwalISO: string|null}} o
 */
export async function buatPostBuffer({platform, channel, assetId, caption, jenis, jadwalISO = null}) {
  const input = {
    channelId: channel.id,
    text: caption.slice(0, platform === 'instagram' ? 2200 : 5000),
    schedulingType: 'automatic',
    ...(jadwalISO ? {mode: 'customScheduled', dueAt: jadwalISO} : {mode: 'shareNow'}),
    aiAssisted: true,
    // Buffer tidak menerima gambar cover terpisah, jadi cover diambil dari detik ke-1
    assets: [{video: {id: assetId, metadata: {thumbnailOffset: 1000}}}],
    metadata:
      platform === 'instagram'
        ? {instagram: {type: 'reel', shouldShareToFeed: true}}
        : {facebook: {type: jenis === 'panjang' ? 'post' : 'reel'}},
  };
  const nama = NAMA_LAYANAN[platform];
  let createPost;
  try {
    ({createPost} = await graphql(
      `mutation Tayang($input: CreatePostInput!) {
        createPost(input: $input) {
          ... on PostActionSuccess { post { id status } }
          ... on MutationError { message }
        }
      }`,
      {input},
    ));
  } catch (err) {
    const galat = new Error(`${err.message} (Cek dulu di Buffer apakah videonya sudah masuk sebelum mencoba lagi.)`);
    galat.mungkinMasuk = true;
    throw galat;
  }
  if (!createPost?.post?.id) throw new Error(`Buffer menolak ${nama}: ${createPost?.message || 'tanpa keterangan'}`);
  return {
    status: jadwalISO ? 'TERJADWAL_17WIB' : 'DIPROSES',
    via: 'buffer',
    id: createPost.post.id,
    pesan: jadwalISO ? 'Terjadwal di Buffer, tayang sendiri tepat waktu' : 'Sedang ditayangkan oleh Buffer',
  };
}

/**
 * Cek kabar post yang sudah ada di Buffer (tidak pernah membuat post baru). Mengubah isi `hasil` di tempat.
 * @param {number[]} jedaMs lama menunggu sebelum tiap pengecekan
 */
export async function perbaruiStatusBuffer(hasil, jedaMs = [0, 60_000, 120_000]) {
  const menunggu = () =>
    Object.keys(hasil).filter((p) => hasil[p]?.via === 'buffer' && ['TERJADWAL_17WIB', 'DIPROSES'].includes(hasil[p].status));
  for (const ms of jedaMs) {
    const daftar = menunggu();
    if (!daftar.length) return;
    await jeda(Number(process.env.JEDA_BUFFER_MS ?? ms));
    try {
      const data = await graphql(
        `query Post(${daftar.map((_, i) => `$p${i}: PostId!`).join(', ')}) {
          ${daftar.map((_, i) => `p${i}: post(input: {id: $p${i}}) { status externalLink error { message } }`).join('\n')}
        }`,
        Object.fromEntries(daftar.map((p, i) => [`p${i}`, hasil[p].id])),
      );
      daftar.forEach((p, i) => {
        const post = data[`p${i}`];
        if (post?.status === 'sent') {
          hasil[p] = {...hasil[p], status: 'BERHASIL', url: post.externalLink || null, pesan: 'Tayang lewat Buffer'};
        } else if (post?.status === 'error') {
          hasil[p] = {...hasil[p], status: 'GAGAL', pesan: `Buffer gagal menayangkan: ${post.error?.message || 'tanpa keterangan'}`};
        }
      });
    } catch (err) {
      // Gangguan saat mengecek bukan berarti gagal tayang
      console.warn(`⚠️ Belum bisa mengecek Buffer: ${err.message}`);
    }
  }
  for (const p of menunggu()) {
    hasil[p] = {...hasil[p], status: 'DIPROSES', pesan: 'Sudah di Buffer, belum ada kabar tayang. Cek di aplikasi Buffer, jangan unggah manual dulu.'};
  }
}
